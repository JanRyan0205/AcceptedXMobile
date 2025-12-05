import { useState, useRef, useEffect, useCallback } from 'react';

interface UseAutoSaveOptions<T> {
  data: T;
  saveFunction: (data: T) => Promise<void>;
  delay?: number;
  enabled?: boolean;
  // Optional warm-up window (ms) after mount where incoming data changes
  // (e.g., API hydration) are treated as already saved and won't trigger
  // unsaved state or auto-save. Defaults to 1000ms.
  warmupMs?: number;
}

interface UseAutoSaveReturn {
  isAutoSaving: boolean;
  hasUnsavedChanges: boolean;
  triggerSave: () => Promise<void>;
}

/**
 * Custom hook for debounced auto-saving of form data
 * Replicates the AcceptedX website's auto-save functionality for React Native
 * @param options Configuration options
 * @returns Auto-save state and change tracking
 */
export function useAutoSave<T>({
  data,
  saveFunction,
  delay = 300,
  enabled = true,
  warmupMs = 1000,
}: UseAutoSaveOptions<T>): UseAutoSaveReturn {
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedData, setLastSavedData] = useState<T>(data);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mountedAtRef = useRef<number>(Date.now());
  const hasBaselinedOnEnableRef = useRef<boolean>(false);

  // Check if data has unsaved changes
  const hasUnsavedChanges =
    enabled && JSON.stringify(data) !== JSON.stringify(lastSavedData);

  // Debounced auto-save function
  const debouncedAutoSave = useCallback(() => {
    if (!enabled) return;

    // During warm-up, treat data changes as baseline (saved) to avoid
    // showing "Saving..." immediately on page load due to hydration.
    const withinWarmup = Date.now() - mountedAtRef.current < warmupMs;
    if (withinWarmup) {
      setLastSavedData(JSON.parse(JSON.stringify(data)));
      return;
    }

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(async () => {
      if (JSON.stringify(data) !== JSON.stringify(lastSavedData)) {
        setIsAutoSaving(true);
        try {
          await saveFunction(data);
          setLastSavedData(JSON.parse(JSON.stringify(data))); // Deep clone
        } catch (error) {
          // Silent fail for auto-save
          console.log('Auto-save error (silent):', error);
        } finally {
          setIsAutoSaving(false);
        }
      }
    }, delay);
  }, [data, enabled, delay, warmupMs, saveFunction, lastSavedData]);

  // Manual trigger function for immediate save
  const triggerSave = useCallback(async () => {
    if (!enabled) return;

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    setIsAutoSaving(true);
    try {
      await saveFunction(data);
      setLastSavedData(JSON.parse(JSON.stringify(data)));
    } catch (error) {
      console.error('Manual save error:', error);
      throw error;
    } finally {
      setIsAutoSaving(false);
    }
  }, [data, enabled, saveFunction]);

  // Trigger auto-save when data changes
  useEffect(() => {
    debouncedAutoSave();
  }, [debouncedAutoSave]);

  // When enabled toggles on for the first time, baseline current data as saved
  // so we don't immediately show unsaved state if the data was hydrated.
  useEffect(() => {
    if (enabled && !hasBaselinedOnEnableRef.current) {
      setLastSavedData(JSON.parse(JSON.stringify(data)));
      hasBaselinedOnEnableRef.current = true;
    }
    if (!enabled) {
      // If autosave is disabled, keep baseline in sync and allow re-baseline
      setLastSavedData(JSON.parse(JSON.stringify(data)));
      hasBaselinedOnEnableRef.current = false;
    }
  }, [enabled, data]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return {
    isAutoSaving,
    hasUnsavedChanges,
    triggerSave,
  };
}
