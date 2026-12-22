import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";

interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  isPending: boolean;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  isPending,
}: ConfirmDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        data-ocid="attachments.delete_dialog"
        className="rounded-[10px] border-border bg-card shadow-panel"
      >
        <AlertDialogHeader>
          <div className="mb-1 flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-destructive/30 bg-destructive/10 text-destructive">
              <Trash2 className="size-4" strokeWidth={1.5} />
            </span>
            <p className="micro-label text-destructive">Confirm removal</p>
          </div>
          <AlertDialogTitle className="font-display text-lg font-semibold tracking-tight">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            data-ocid="attachments.delete_cancel_button"
            className="h-9 rounded-[8px] border-border text-muted-foreground hover:text-foreground"
          >
            Keep entry
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isPending}
            data-ocid="attachments.delete_confirm_button"
            className="h-9 rounded-[8px] bg-destructive font-medium text-destructive-foreground shadow-panel transition-smooth hover:bg-destructive/90 active:scale-[0.99]"
          >
            {isPending ? "Removing…" : "Delete entry"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
