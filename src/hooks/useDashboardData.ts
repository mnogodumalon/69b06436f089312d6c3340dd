import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Datenerfassung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [datenerfassung, setDatenerfassung] = useState<Datenerfassung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [datenerfassungData] = await Promise.all([
        LivingAppsService.getDatenerfassung(),
      ]);
      setDatenerfassung(datenerfassungData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { datenerfassung, setDatenerfassung, loading, error, fetchAll };
}