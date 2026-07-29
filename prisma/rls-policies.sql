-- ClinicOS AI — Row Level Security policies
--
-- This is NOT a Prisma migration and Prisma will never generate or run
-- it automatically — RLS policies aren't expressible in schema.prisma.
-- Run it by hand after your first `prisma migrate dev`:
--
--   psql "$DIRECT_URL" -f prisma/rls-policies.sql
--
-- ---------------------------------------------------------------------
-- IMPORTANT — read before enabling this in production
-- ---------------------------------------------------------------------
-- By default, PostgreSQL RLS does not apply to a table's owner. If the
-- app (src/lib/db/prisma.ts) and the Prisma CLI both connect using the
-- same role that owns these tables — which is the current Phase 2 setup,
-- one DATABASE_URL for everything — every policy below is inert. That's
-- deliberate for now: Phase 2 scope is "prepare an RLS strategy," and
-- application-level scoping (withTenant() in src/lib/db/tenant.ts, and
-- clinicId filters in every query) is the enforced boundary today.
--
-- These exact policies WERE functionally verified against a real
-- PostgreSQL 16 instance during this build (connecting as a non-owner
-- role, the same shape app_runtime below would have): with no
-- app.current_clinic_id set, a cross-tenant SELECT returned zero rows;
-- scoped to one clinic, only that clinic's rows were visible; and an
-- INSERT attempting to write a row into a different clinic than the one
-- in session context was rejected by the WITH CHECK clause. The policies
-- work — what's missing before they're load-bearing in production is
-- routing the app through a role they actually apply to.
--
-- To make RLS an actual second layer of defense, before Patient
-- Management (Phase 3) starts writing real patient data:
--
--   1. Create a dedicated, least-privilege role for the running app:
--
--        CREATE ROLE app_runtime WITH LOGIN PASSWORD '...';
--        GRANT USAGE ON SCHEMA public TO app_runtime;
--        GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_runtime;
--        ALTER DEFAULT PRIVILEGES IN SCHEMA public
--          GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_runtime;
--
--   2. Force RLS even for future owners/superusers connecting as this
--      role isn't necessary if app_runtime never owns the tables — just
--      make sure migrations keep running as the original owner role
--      (DIRECT_URL in prisma.config.ts), and point the app's DATABASE_URL
--      at app_runtime instead.
--
--   3. Update DATABASE_URL (runtime) to use app_runtime's credentials.
--      Keep DIRECT_URL on the owning/migration role so `prisma migrate`
--      keeps working.
--
-- Until that role split happens, treat this file as documentation of
-- the intended policy, not an active control.
-- ---------------------------------------------------------------------

-- clinics: special-cased. A brand new clinic is created before any
-- tenant session variable exists (see the organization.created handler
-- in src/app/api/webhooks/clerk/route.ts), so INSERT is unrestricted.
-- Reading, updating, or deleting a clinic row requires already being
-- scoped to it.
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;

CREATE POLICY clinics_insert ON clinics
  FOR INSERT WITH CHECK (true);

CREATE POLICY clinics_select ON clinics
  FOR SELECT USING (id = current_setting('app.current_clinic_id', true)::uuid);

CREATE POLICY clinics_update ON clinics
  FOR UPDATE
  USING (id = current_setting('app.current_clinic_id', true)::uuid)
  WITH CHECK (id = current_setting('app.current_clinic_id', true)::uuid);

CREATE POLICY clinics_delete ON clinics
  FOR DELETE USING (id = current_setting('app.current_clinic_id', true)::uuid);

-- Every other tenant-scoped table follows the same shape: all four
-- operations require clinic_id to match the session variable that
-- withTenant() sets at the start of a request-scoped transaction.
DO $$
DECLARE
  tenant_table text;
BEGIN
  FOREACH tenant_table IN ARRAY ARRAY[
    'users', 'doctors', 'patients', 'appointments',
    'documents', 'invoices', 'subscriptions', 'messages', 'notifications',
    'audit_logs', 'ai_usage_logs', 'api_keys'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tenant_table);

    EXECUTE format(
      'CREATE POLICY %I ON %I
         USING (clinic_id = current_setting(''app.current_clinic_id'', true)::uuid)
         WITH CHECK (clinic_id = current_setting(''app.current_clinic_id'', true)::uuid);',
      tenant_table || '_tenant_isolation', tenant_table
    );
  END LOOP;
END $$;

-- doctor_availability: scoped one hop away from clinic_id (through
-- doctors), same pattern as treatments / invoice_line_items / payments.
ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;
CREATE POLICY doctor_availability_tenant_isolation ON doctor_availability
  USING (
    EXISTS (
      SELECT 1 FROM doctors d
      WHERE d.id = doctor_availability.doctor_id
        AND d.clinic_id = current_setting('app.current_clinic_id', true)::uuid
    )
  );

-- treatments, invoice_line_items, payments: scoped one hop away from
-- clinic_id (through appointments / invoices), so their policy joins
-- to the parent instead of reading a clinic_id column directly.
ALTER TABLE treatments ENABLE ROW LEVEL SECURITY;
CREATE POLICY treatments_tenant_isolation ON treatments
  USING (
    EXISTS (
      SELECT 1 FROM appointments a
      WHERE a.id = treatments.appointment_id
        AND a.clinic_id = current_setting('app.current_clinic_id', true)::uuid
    )
  );

ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY invoice_line_items_tenant_isolation ON invoice_line_items
  USING (
    EXISTS (
      SELECT 1 FROM invoices i
      WHERE i.id = invoice_line_items.invoice_id
        AND i.clinic_id = current_setting('app.current_clinic_id', true)::uuid
    )
  );

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY payments_tenant_isolation ON payments
  USING (
    EXISTS (
      SELECT 1 FROM invoices i
      WHERE i.id = payments.invoice_id
        AND i.clinic_id = current_setting('app.current_clinic_id', true)::uuid
    )
  );

-- medical_records: scoped through patients.
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY medical_records_tenant_isolation ON medical_records
  USING (
    EXISTS (
      SELECT 1 FROM patients p
      WHERE p.id = medical_records.patient_id
        AND p.clinic_id = current_setting('app.current_clinic_id', true)::uuid
    )
  );
