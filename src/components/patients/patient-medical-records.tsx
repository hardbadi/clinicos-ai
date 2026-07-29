"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FileText, Plus, Trash2 } from "lucide-react";
import type { MedicalRecord } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  medicalRecordFormSchema,
  MEDICAL_RECORD_TYPE_LABELS,
  type MedicalRecordFormValues,
} from "@/modules/patients/schema";
import { addMedicalRecord, deleteMedicalRecord } from "@/modules/patients/actions";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

export function PatientMedicalRecords({
  patientId,
  records,
  canEdit,
}: {
  patientId: string;
  records: MedicalRecord[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const form = useForm<MedicalRecordFormValues>({
    resolver: zodResolver(medicalRecordFormSchema),
    defaultValues: { title: "", recordType: "note", content: "" },
  });

  async function onSubmit(values: MedicalRecordFormValues) {
    const result = await addMedicalRecord(patientId, values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Record added");
    form.reset({ title: "", recordType: "note", content: "" });
    setDialogOpen(false);
    router.refresh();
  }

  async function handleDelete(recordId: string) {
    setDeletingId(recordId);
    const result = await deleteMedicalRecord(patientId, recordId);
    setDeletingId(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Record deleted");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex justify-end">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="size-4" />
                Add record
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add medical record</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="recordType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(MEDICAL_RECORD_TYPE_LABELS).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea rows={5} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting ? "Saving..." : "Add record"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {records.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No medical records yet"
          description="Notes, lab results, prescriptions, and imaging entries for this patient will appear here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {records.map((record) => (
            <div key={record.id} className="border-border rounded-lg border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <p className="text-foreground text-sm font-medium">{record.title}</p>
                    <Badge variant="outline">
                      {MEDICAL_RECORD_TYPE_LABELS[
                        record.recordType as keyof typeof MEDICAL_RECORD_TYPE_LABELS
                      ] ?? record.recordType}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-xs">{formatDate(record.createdAt)}</p>
                </div>
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(record.id)}
                    disabled={deletingId === record.id}
                    aria-label="Delete record"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
              <p className="text-foreground mt-2 text-sm whitespace-pre-wrap">{record.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
