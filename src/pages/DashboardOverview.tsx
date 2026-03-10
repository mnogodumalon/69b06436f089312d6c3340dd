import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Datenerfassung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { DatenerfassungDialog } from '@/components/dialogs/DatenerfassungDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Plus, Search, Pencil, Trash2, ClipboardList, FileText } from 'lucide-react';
import { formatDate } from '@/lib/formatters';

export default function DashboardOverview() {
  const { datenerfassung, loading, error, fetchAll } = useDashboardData();

  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<Datenerfassung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Datenerfassung | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return datenerfassung;
    return datenerfassung.filter(r =>
      (r.fields.foo ?? '').toLowerCase().includes(q) ||
      (r.fields.bar ?? '').toLowerCase().includes(q)
    );
  }, [datenerfassung, search]);

  const handleCreate = useCallback(async (fields: Datenerfassung['fields']) => {
    await LivingAppsService.createDatenerfassungEntry(fields);
    fetchAll();
  }, [fetchAll]);

  const handleUpdate = useCallback(async (fields: Datenerfassung['fields']) => {
    if (!editRecord) return;
    await LivingAppsService.updateDatenerfassungEntry(editRecord.record_id, fields);
    setEditRecord(null);
    fetchAll();
  }, [editRecord, fetchAll]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteDatenerfassungEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  }, [deleteTarget, fetchAll]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Einträge</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {datenerfassung.length} {datenerfassung.length === 1 ? 'Eintrag' : 'Einträge'} insgesamt
          </p>
        </div>
        <Button
          onClick={() => { setEditRecord(null); setDialogOpen(true); }}
          className="shrink-0 gap-2"
        >
          <Plus size={16} />
          Neu
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border bg-card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <ClipboardList size={18} className="text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Gesamt</p>
            <p className="text-2xl font-bold text-foreground">{datenerfassung.length}</p>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <FileText size={18} className="text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Mit Foo &amp; Bar</p>
            <p className="text-2xl font-bold text-foreground">
              {datenerfassung.filter(r => r.fields.foo && r.fields.bar).length}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Einträge suchen…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Card list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 rounded-2xl border bg-card">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
            <ClipboardList size={20} className="text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            {search ? 'Keine Ergebnisse gefunden.' : 'Noch keine Einträge vorhanden.'}
          </p>
          {!search && (
            <Button variant="outline" size="sm" onClick={() => { setEditRecord(null); setDialogOpen(true); }}>
              <Plus size={14} className="mr-1.5" />
              Ersten Eintrag erstellen
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(record => (
            <div
              key={record.record_id}
              className="group flex items-center gap-4 rounded-2xl border bg-card px-5 py-4 hover:bg-accent/30 transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <FileText size={16} className="text-primary" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {record.fields.foo ? (
                    <span className="font-semibold text-foreground text-sm truncate">{record.fields.foo}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Kein Foo</span>
                  )}
                  {record.fields.bar && (
                    <Badge variant="secondary" className="text-xs shrink-0">{record.fields.bar}</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatDate(record.createdat)}
                </p>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => { setEditRecord(record); setDialogOpen(true); }}
                >
                  <Pencil size={14} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(record)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialogs */}
      <DatenerfassungDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={editRecord ? handleUpdate : handleCreate}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Datenerfassung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Datenerfassung']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description="Möchten Sie diesen Eintrag wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
      <Skeleton className="h-10 rounded-lg" />
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
