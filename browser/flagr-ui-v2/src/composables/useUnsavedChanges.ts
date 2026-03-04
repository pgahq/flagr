import { ref, onMounted, onUnmounted, watch, type Ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';

export interface UseUnsavedChangesOptions {
  message?: string;
  enabled?: Ref<boolean> | boolean;
}

export function useUnsavedChanges(
  hasChanges: Ref<boolean>,
  options: UseUnsavedChangesOptions = {}
) {
  const {
    message = 'You have unsaved changes. Are you sure you want to leave?',
    enabled = true,
  } = options;

  const isEnabled = ref(typeof enabled === 'boolean' ? enabled : enabled.value);

  if (typeof enabled !== 'boolean') {
    watch(enabled, (value) => {
      isEnabled.value = value;
    });
  }

  function handleBeforeUnload(event: BeforeUnloadEvent) {
    if (isEnabled.value && hasChanges.value) {
      event.preventDefault();
      event.returnValue = message;
      return message;
    }
  }

  onBeforeRouteLeave((_to, _from, next) => {
    if (isEnabled.value && hasChanges.value) {
      const confirmed = window.confirm(message);
      if (!confirmed) {
        next(false);
        return;
      }
    }
    next();
  });

  onMounted(() => {
    window.addEventListener('beforeunload', handleBeforeUnload);
  });

  onUnmounted(() => {
    window.removeEventListener('beforeunload', handleBeforeUnload);
  });

  function confirmLeave(): boolean {
    if (!isEnabled.value || !hasChanges.value) {
      return true;
    }
    return window.confirm(message);
  }

  return {
    confirmLeave,
    isEnabled,
  };
}
