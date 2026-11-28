import { toastManager } from "@/components/ui/toast";

type TodoToastMessages<Value> = {
  loading: string;
  success: string | ((value: Value) => string);
  error?: string | ((error: unknown) => string);
};

const defaultError = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

export function todoActionToast<Value>(
  promise: Promise<Value>,
  messages: TodoToastMessages<Value>,
): Promise<Value> {
  return toastManager.promise(promise, {
    loading: messages.loading,
    success: messages.success,
    error: messages.error ?? defaultError,
  });
}
