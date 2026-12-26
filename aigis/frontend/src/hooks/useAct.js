import { useToast } from '@/context/ToastContext';

// Runs an async action and shows a toast on success or failure. Returns the result, or undefined on failure.
export function useAct() {
  const toast = useToast();
  return async (fn, successMessage) => {
    try { const r = await fn(); if (successMessage) toast(successMessage); return r ?? true; }
    catch (e) { toast(e.message, 'bad'); }
  };
}
