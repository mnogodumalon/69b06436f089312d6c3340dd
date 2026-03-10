import type { Datenerfassung } from '@/types/app';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface DatenerfassungViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Datenerfassung | null;
  onEdit: (record: Datenerfassung) => void;
}

export function DatenerfassungViewDialog({ open, onClose, record, onEdit }: DatenerfassungViewDialogProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View Datenerfassung</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Edit
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Foo</Label>
            <p className="text-sm">{record.fields.foo ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bar</Label>
            <p className="text-sm">{record.fields.bar ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}