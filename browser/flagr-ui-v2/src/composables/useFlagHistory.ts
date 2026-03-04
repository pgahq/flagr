import { ref, type Ref } from 'vue';
import { api } from '@/services/api';
import type { Flag } from '@/types';
import { useToast } from '@/composables/useToast';

export interface Snapshot {
  id: number;
  updatedAt: string;
  updatedBy: string;
  flag: Flag;
}

export function useFlagHistory(flagId: Ref<number>) {
  const snapshots = ref<Snapshot[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const toast = useToast();

  async function fetchSnapshots() {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get<Snapshot[]>(`/flags/${flagId.value}/snapshots`);
      snapshots.value = response.data;
    } catch (err) {
      error.value = 'Failed to load history';
      toast.error('Failed to load flag history');
    } finally {
      loading.value = false;
    }
  }

  async function restoreSnapshot(snapshotId: number) {
    const snapshot = snapshots.value.find(s => s.id === snapshotId);
    if (!snapshot) return;
    
    loading.value = true;
    try {
      await api.put(`/flags/${flagId.value}`, {
        description: snapshot.flag.description,
        key: snapshot.flag.key,
        notes: snapshot.flag.notes,
        dataRecordsEnabled: snapshot.flag.dataRecordsEnabled,
        entityType: snapshot.flag.entityType,
      });
      
      toast.success('Flag restored to previous version');
      await fetchSnapshots();
    } catch (err) {
      toast.error('Failed to restore flag');
    } finally {
      loading.value = false;
    }
  }

  return {
    snapshots,
    loading,
    error,
    fetchSnapshots,
    restoreSnapshot,
  };
}
