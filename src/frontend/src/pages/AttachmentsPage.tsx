import type {
  AcademicActivity,
  AcademicActivityInput,
  TrainingAttachment,
  TrainingAttachmentInput,
} from "@/backend";
import { useInstitution } from "@/components/InstitutionProvider";
import { ConfirmDeleteDialog } from "@/components/attachments/ConfirmDeleteDialog";
import { EditableTable } from "@/components/attachments/EditableTable";
import { DraftPanel, type FieldDef } from "@/components/attachments/FieldGrid";
import { SectionHeader } from "@/components/attachments/SectionHeader";
import { Button } from "@/components/ui/button";
import { TableCell } from "@/components/ui/table";
import {
  useAddAcademicActivity,
  useAddTrainingAttachment,
  useDeleteAcademicActivity,
  useDeleteTrainingAttachment,
  useListAcademicActivities,
  useListTrainingAttachments,
  useUpdateAcademicActivity,
  useUpdateTrainingAttachment,
} from "@/hooks/useQueries";
import { formatDate, formatMonthKey } from "@/lib/format";
import { Link } from "@tanstack/react-router";
import { FileText, GraduationCap, Hospital, Printer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

/* --------------------------- Field definitions --------------------------- */

const ATTACHMENT_FIELDS: FieldDef[] = [
  { key: "startMonth", label: "Start Month", type: "month" },
  { key: "finishMonth", label: "Finish Month", type: "month" },
  {
    key: "hospital",
    label: "Hospital",
    placeholder: "e.g. Black Lion Hospital",
  },
  {
    key: "speciality",
    label: "Speciality",
    placeholder: "e.g. General Surgery",
  },
  {
    key: "consultantName",
    label: "Consultant Name",
    placeholder: "e.g. Dr. A. Bekele",
  },
  {
    key: "consultantSignature",
    label: "Consultant Signature",
    placeholder: "Signed / verified",
  },
];

const ACTIVITY_FIELDS: FieldDef[] = [
  { key: "course", label: "Course", placeholder: "e.g. ATLS Provider Course" },
  { key: "date", label: "Date", type: "date" },
  { key: "place", label: "Place", placeholder: "e.g. City / venue" },
  {
    key: "courseDirector",
    label: "Course Director",
    placeholder: "e.g. Prof. T. Mekonnen",
  },
];

const EMPTY_ATTACHMENT: TrainingAttachmentInput = {
  startMonth: "",
  finishMonth: "",
  hospital: "",
  speciality: "",
  consultantName: "",
  consultantSignature: "",
  institutionId: 0n,
};

const EMPTY_ACTIVITY: AcademicActivityInput = {
  course: "",
  date: "",
  place: "",
  courseDirector: "",
  institutionId: 0n,
};

function toRecord<T extends object>(value: T): Record<string, string> {
  return Object.fromEntries(
    Object.entries(value).map(([key, val]) => [key, String(val ?? "")]),
  );
}

function isBlank(values: Record<string, string>): boolean {
  return Object.values(values).every((value) => value.trim() === "");
}

/* ------------------------- Training attachments ------------------------- */

function TrainingAttachmentsSection() {
  const { data, isLoading, isError, refetch } = useListTrainingAttachments();
  const { active } = useInstitution();
  const institutionId = active?.id ?? 0n;
  const addMutation = useAddTrainingAttachment();
  const updateMutation = useUpdateTrainingAttachment();
  const deleteMutation = useDeleteTrainingAttachment();

  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<bigint | null>(null);

  const rows: TrainingAttachment[] = data ?? [];

  const handleAdd = () => {
    setEditingId(null);
    setSaveError(null);
    setDraft(toRecord(EMPTY_ATTACHMENT));
  };

  const handleDraftChange = (key: string, value: string) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  const handleSubmitDraft = () => {
    if (!draft || isBlank(draft)) {
      setSaveError("Add at least one detail before saving.");
      return;
    }
    setSaveError(null);
    const input: TrainingAttachmentInput = {
      startMonth: draft.startMonth ?? "",
      finishMonth: draft.finishMonth ?? "",
      hospital: draft.hospital ?? "",
      speciality: draft.speciality ?? "",
      consultantName: draft.consultantName ?? "",
      consultantSignature: draft.consultantSignature ?? "",
      institutionId,
    };
    addMutation.mutate(input, {
      onSuccess: () => {
        setDraft(null);
        toast.success("Training attachment added.");
      },
      onError: () => setSaveError("Could not save this entry. Try again."),
    });
  };

  const handleEdit = (id: bigint) => {
    const row = rows.find((item) => item.id === id);
    if (!row) return;
    setDraft(null);
    setSaveError(null);
    setEditingId(id);
    setEditDraft(
      toRecord({
        startMonth: row.startMonth,
        finishMonth: row.finishMonth,
        hospital: row.hospital,
        speciality: row.speciality,
        consultantName: row.consultantName,
        consultantSignature: row.consultantSignature,
      }),
    );
  };

  const handleEditChange = (key: string, value: string) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSaveEdit = () => {
    if (editingId === null) return;
    setSaveError(null);
    const input: TrainingAttachmentInput = {
      startMonth: editDraft.startMonth ?? "",
      finishMonth: editDraft.finishMonth ?? "",
      hospital: editDraft.hospital ?? "",
      speciality: editDraft.speciality ?? "",
      consultantName: editDraft.consultantName ?? "",
      consultantSignature: editDraft.consultantSignature ?? "",
      institutionId,
    };
    updateMutation.mutate(
      { id: editingId, input },
      {
        onSuccess: () => {
          setEditingId(null);
          toast.success("Training attachment updated.");
        },
        onError: () => setSaveError("Could not save changes. Try again."),
      },
    );
  };

  const handleConfirmDelete = () => {
    if (pendingDelete === null) return;
    deleteMutation.mutate(pendingDelete, {
      onSuccess: () => {
        setPendingDelete(null);
        if (editingId === pendingDelete) setEditingId(null);
        toast.success("Training attachment removed.");
      },
      onError: () => {
        setPendingDelete(null);
        toast.error("Could not remove this entry.");
      },
    });
  };

  return (
    <section
      data-ocid="attachments.training_section"
      className="animate-fade-up"
    >
      <SectionHeader
        eyebrow="Hospital Rotations"
        title="Approved Training Attachments"
        description="Each hospital rotation with its consultant sign-off, kept for your training file."
        icon={Hospital}
        count={rows.length}
      />
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-elevated">
        {draft && (
          <DraftPanel
            ocid="attachments.training"
            title="New training attachment"
            fields={ATTACHMENT_FIELDS}
            values={draft}
            onChange={handleDraftChange}
            onSave={handleSubmitDraft}
            onCancel={() => {
              setDraft(null);
              setSaveError(null);
            }}
            isSaving={addMutation.isPending}
            error={saveError}
          />
        )}
        <EditableTable
          ocid="attachments.training"
          columns={[
            { key: "startMonth", label: "Start Month" },
            { key: "finishMonth", label: "Finish Month" },
            { key: "hospital", label: "Hospital" },
            { key: "speciality", label: "Speciality" },
            { key: "consultantName", label: "Consultant" },
            { key: "consultantSignature", label: "Signature" },
          ]}
          rows={rows}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => void refetch()}
          emptyTitle="No training attachments yet"
          emptyDescription="Add your first hospital rotation with its consultant sign-off to build your training record."
          emptyIcon={<Hospital className="size-6" />}
          addLabel="Add attachment"
          onAdd={handleAdd}
          editingId={editingId}
          onEdit={handleEdit}
          onCancel={() => {
            setEditingId(null);
            setSaveError(null);
          }}
          onSave={handleSaveEdit}
          onDelete={(id) => setPendingDelete(id)}
          isSaving={updateMutation.isPending}
          isDeleting={deleteMutation.isPending}
          saveError={saveError}
          renderCells={(row) => {
            const item = row as TrainingAttachment;
            return (
              <>
                <TableCell className="nums-tabular font-mono text-xs text-muted-foreground">
                  {formatMonthKey(item.startMonth)}
                </TableCell>
                <TableCell className="nums-tabular font-mono text-xs text-muted-foreground">
                  {formatMonthKey(item.finishMonth)}
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {item.hospital || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.speciality || "—"}
                </TableCell>
                <TableCell className="text-foreground">
                  {item.consultantName || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.consultantSignature || "—"}
                </TableCell>
              </>
            );
          }}
          renderEditor={() => (
            <DraftPanel
              ocid="attachments.training_edit"
              title="Edit training attachment"
              fields={ATTACHMENT_FIELDS}
              values={editDraft}
              onChange={handleEditChange}
              onSave={handleSaveEdit}
              onCancel={() => {
                setEditingId(null);
                setSaveError(null);
              }}
              isSaving={updateMutation.isPending}
              error={null}
            />
          )}
        />
      </div>

      <ConfirmDeleteDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this training attachment?"
        description="This removes the rotation and its consultant sign-off from your training record."
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation.isPending}
      />
    </section>
  );
}

/* -------------------------- Academic activities ------------------------- */

function AcademicActivitiesSection() {
  const { data, isLoading, isError, refetch } = useListAcademicActivities();
  const { active } = useInstitution();
  const dateFormat = active?.dateFormat;
  const addMutation = useAddAcademicActivity();
  const updateMutation = useUpdateAcademicActivity();
  const deleteMutation = useDeleteAcademicActivity();

  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<bigint | null>(null);

  const rows: AcademicActivity[] = data ?? [];

  const handleAdd = () => {
    setEditingId(null);
    setSaveError(null);
    setDraft(toRecord(EMPTY_ACTIVITY));
  };

  const handleDraftChange = (key: string, value: string) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  const handleSubmitDraft = () => {
    if (!draft || isBlank(draft)) {
      setSaveError("Add at least one detail before saving.");
      return;
    }
    setSaveError(null);
    const input: AcademicActivityInput = {
      course: draft.course ?? "",
      date: draft.date ?? "",
      place: draft.place ?? "",
      courseDirector: draft.courseDirector ?? "",
      institutionId: active?.id ?? 0n,
    };
    addMutation.mutate(input, {
      onSuccess: () => {
        setDraft(null);
        toast.success("Academic activity added.");
      },
      onError: () => setSaveError("Could not save this entry. Try again."),
    });
  };

  const handleEdit = (id: bigint) => {
    const row = rows.find((item) => item.id === id);
    if (!row) return;
    setDraft(null);
    setSaveError(null);
    setEditingId(id);
    setEditDraft(
      toRecord({
        course: row.course,
        date: row.date,
        place: row.place,
        courseDirector: row.courseDirector,
      }),
    );
  };

  const handleEditChange = (key: string, value: string) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSaveEdit = () => {
    if (editingId === null) return;
    setSaveError(null);
    const input: AcademicActivityInput = {
      course: editDraft.course ?? "",
      date: editDraft.date ?? "",
      place: editDraft.place ?? "",
      courseDirector: editDraft.courseDirector ?? "",
      institutionId: active?.id ?? 0n,
    };
    updateMutation.mutate(
      { id: editingId, input },
      {
        onSuccess: () => {
          setEditingId(null);
          toast.success("Academic activity updated.");
        },
        onError: () => setSaveError("Could not save changes. Try again."),
      },
    );
  };

  const handleConfirmDelete = () => {
    if (pendingDelete === null) return;
    deleteMutation.mutate(pendingDelete, {
      onSuccess: () => {
        setPendingDelete(null);
        if (editingId === pendingDelete) setEditingId(null);
        toast.success("Academic activity removed.");
      },
      onError: () => {
        setPendingDelete(null);
        toast.error("Could not remove this entry.");
      },
    });
  };

  return (
    <section
      data-ocid="attachments.academic_section"
      className="animate-fade-up"
    >
      <SectionHeader
        eyebrow="Continuing Education"
        title="Education & Academic Activities"
        description="Courses, workshops and academic sessions attended during your residency."
        icon={GraduationCap}
        count={rows.length}
      />
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-elevated">
        {draft && (
          <DraftPanel
            ocid="attachments.academic"
            title="New academic activity"
            fields={ACTIVITY_FIELDS}
            values={draft}
            onChange={handleDraftChange}
            onSave={handleSubmitDraft}
            onCancel={() => {
              setDraft(null);
              setSaveError(null);
            }}
            isSaving={addMutation.isPending}
            error={saveError}
          />
        )}
        <EditableTable
          ocid="attachments.academic"
          columns={[
            { key: "course", label: "Course" },
            { key: "date", label: "Date" },
            { key: "place", label: "Place" },
            { key: "courseDirector", label: "Course Director" },
          ]}
          rows={rows}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => void refetch()}
          emptyTitle="No academic activities yet"
          emptyDescription="Record the courses and academic sessions you have attended to complete your training file."
          emptyIcon={<GraduationCap className="size-6" />}
          addLabel="Add activity"
          onAdd={handleAdd}
          editingId={editingId}
          onEdit={handleEdit}
          onCancel={() => {
            setEditingId(null);
            setSaveError(null);
          }}
          onSave={handleSaveEdit}
          onDelete={(id) => setPendingDelete(id)}
          isSaving={updateMutation.isPending}
          isDeleting={deleteMutation.isPending}
          saveError={saveError}
          renderCells={(row) => {
            const item = row as AcademicActivity;
            return (
              <>
                <TableCell className="font-medium text-foreground">
                  {item.course || "—"}
                </TableCell>
                <TableCell className="nums-tabular font-mono text-xs text-muted-foreground">
                  {formatDate(item.date, dateFormat)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.place || "—"}
                </TableCell>
                <TableCell className="text-foreground">
                  {item.courseDirector || "—"}
                </TableCell>
              </>
            );
          }}
          renderEditor={() => (
            <DraftPanel
              ocid="attachments.academic_edit"
              title="Edit academic activity"
              fields={ACTIVITY_FIELDS}
              values={editDraft}
              onChange={handleEditChange}
              onSave={handleSaveEdit}
              onCancel={() => {
                setEditingId(null);
                setSaveError(null);
              }}
              isSaving={updateMutation.isPending}
              error={null}
            />
          )}
        />
      </div>

      <ConfirmDeleteDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this academic activity?"
        description="This removes the course from your education record."
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation.isPending}
      />
    </section>
  );
}

/* --------------------------------- Page --------------------------------- */

export default function AttachmentsPage() {
  return (
    <div data-ocid="attachments.page" className="space-y-10">
      <div className="animate-fade-up">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
              <FileText className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-primary">
                Training Record
              </p>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Attachments &amp; Courses
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Editable training attachments and academic activities for your
                residency file. Every change is saved to your own record.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="shrink-0">
            <Link to="/print" data-ocid="attachments.print_button">
              <Printer className="size-4" aria-hidden="true" />
              Print record
            </Link>
          </Button>
        </div>
        <div className="gold-rule" />
      </div>

      <TrainingAttachmentsSection />
      <AcademicActivitiesSection />
    </div>
  );
}
