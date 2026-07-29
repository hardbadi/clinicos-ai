import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import type { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

/**
 * Clerk custom organization roles are configured in the Clerk Dashboard
 * as `org:owner`, `org:doctor`, `org:receptionist`, `org:assistant` —
 * matching our Role enum minus PATIENT. Patients aren't clinic
 * organization members (see note at the bottom of this file), so there's
 * no `org:patient` role and this map never produces `Role.PATIENT`.
 *
 * This is the *only* place a Clerk role string becomes a `Role` enum
 * value — every other part of the app trusts `User.role` from our own
 * database, never a raw string off the wire.
 */
const CLERK_ORG_ROLE_MAP: Record<string, Role> = {
  "org:admin": "OWNER",          // <-- add this
  "org:owner": "OWNER",
  "org:doctor": "DOCTOR",
  "org:receptionist": "RECEPTIONIST",
  "org:assistant": "ASSISTANT",
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(request: NextRequest) {
  let event: Awaited<ReturnType<typeof verifyWebhook>>;

  try {
    event = await verifyWebhook(request);
    console.log("========== WEBHOOK RECEIVED ==========");
    console.log(event.type);
console.log(event.data);
console.log("======================================");
  } catch (error) {
    console.error("[webhooks/clerk] signature verification failed", error);
    return new Response("Verification failed", { status: 400 });
  }

  try {
    switch (event.type) {
      case "organization.created": {
  const org = event.data;

  console.log("========== ORGANIZATION CREATED ==========");
  console.log("Organization ID:", org.id);
  console.log("Organization Name:", org.name);

  const clinic = await prisma.clinic.upsert({
    where: { clerkOrgId: org.id },
    create: {
      clerkOrgId: org.id,
      name: org.name,
      slug: org.slug ?? slugify(org.name),
    },
    update: {
      name: org.name,
      slug: org.slug ?? slugify(org.name),
    },
  });

  console.log("Clinic saved:", clinic);
  console.log("=========================================");

  break;
}

      case "organization.updated": {
        const org = event.data;
        await prisma.clinic.updateMany({
          where: { clerkOrgId: org.id },
          data: {
            name: org.name,
            slug: org.slug ?? slugify(org.name),
          },
        });
        break;
      }

      case "organization.deleted": {
        // Deliberately not cascading a hard delete from a webhook —
        // deleting a clinic destroys patient records, invoices, and
        // audit history. Clinic deletion belongs in the Owner-facing
        // settings flow (later phase) with explicit confirmation, not
        // an automatic reaction to a Clerk event. Logged so it's visible
        // in production rather than silently ignored.
        console.warn(
          `[webhooks/clerk] organization.deleted received for ${event.data.id} — no automatic action taken, see code comment`,
        );
        break;
      }

      case "organizationMembership.created":
      case "organizationMembership.updated": {
        console.log("========== MEMBERSHIP EVENT ==========");
console.log(event.type);
console.log(event.data);
        const membership = event.data;
        const clinic = await prisma.clinic.findUnique({
          where: { clerkOrgId: membership.organization.id },
        });

        if (!clinic) {
          // Clerk doesn't guarantee webhook delivery order, so this
          // membership event can legitimately arrive before
          // organization.created has been processed. Returning a
          // non-2xx here (instead of swallowing it and returning 200)
          // makes Svix retry with backoff, giving organization.created
          // time to land first. Silently continuing past this with a
          // 200 was the actual bug: it looked like success, so Svix
          // never retried, and this user's User row would never be
          // created — the "sync-pending" screen in the dashboard would
          // then wait forever with nothing left to actually retry it.
          console.error(
            `[webhooks/clerk] organizationMembership event for org ${membership.organization.id} arrived before its Clinic row exists — returning 503 so Svix retries`,
          );
          return new Response("Clinic not yet synced for this organization — retry", {
            status: 503,
          });
        }

        const role = CLERK_ORG_ROLE_MAP[membership.role];
        if (!role) {
          console.error(
            `[webhooks/clerk] unrecognized org role "${membership.role}" for user ${membership.public_user_data?.user_id} — skipping sync`,
          );
          break;
        }

        const userId = membership.public_user_data?.user_id;
        const email = membership.public_user_data?.identifier ?? "";
        if (!userId) break;

        await prisma.user.upsert({
          where: { clerkUserId: userId },
          create: {
            clerkUserId: userId,
            clinicId: clinic.id,
            role,
            firstName: membership.public_user_data?.first_name ?? "",
            lastName: membership.public_user_data?.last_name ?? "",
            email,
            avatarUrl: membership.public_user_data?.image_url,
            isActive: true,
          },
          update: {
            role,
            firstName: membership.public_user_data?.first_name ?? "",
            lastName: membership.public_user_data?.last_name ?? "",
            avatarUrl: membership.public_user_data?.image_url,
            isActive: true,
          },
        });
        break;
      }

      case "organizationMembership.deleted": {
        const membership = event.data;
        const userId = membership.public_user_data?.user_id;
        if (!userId) break;

        // Soft delete: keep the row (and everything it's linked to —
        // appointments, audit log entries, sent messages) but stop the
        // user from authenticating into this clinic.
        await prisma.user.updateMany({
          where: { clerkUserId: userId },
          data: { isActive: false },
        });
        break;
      }

      case "user.updated": {
        const user = event.data;
        const email = user.email_addresses?.[0]?.email_address;
        await prisma.user.updateMany({
          where: { clerkUserId: user.id },
          data: {
            firstName: user.first_name ?? "",
            lastName: user.last_name ?? "",
            ...(email ? { email } : {}),
            avatarUrl: user.image_url,
          },
        });
        break;
      }

      case "user.deleted": {
        const userId = event.data.id;
        if (!userId) break;
        await prisma.user.updateMany({
          where: { clerkUserId: userId },
          data: { isActive: false },
        });
        break;
      }

      default:
        // Every event type not listed above is intentionally ignored —
        // logged at debug level so unexpected events are still visible
        // without treating them as errors.
        console.debug(`[webhooks/clerk] ignored event type: ${event.type}`);
    }
  } catch (error) {
    // Svix retries on non-2xx, so a transient DB error here should
    // surface as a failure rather than being swallowed.
    console.error(`[webhooks/clerk] handler error for ${event.type}`, error);
    return new Response("Handler error", { status: 500 });
  }

  return new Response("OK", { status: 200 });
}

// Note on Patients: this webhook only provisions staff roles (Owner,
// Doctor, Receptionist, Assistant) via Clerk Organization membership.
// Patients are not clinic org members — they'll authenticate as
// individual Clerk users scoped to their own Patient record via the
// Patient Portal, built in Phase 7. That flow needs its own
// provisioning path (almost certainly an invite-by-email from the
// clinic, not a self-serve org join), which is out of scope here.
