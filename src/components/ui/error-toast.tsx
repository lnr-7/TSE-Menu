"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from "lucide-react";

export type ToastSeverity = "error" | "warning" | "info" | "success";

export interface Toast {
  id: string;
  message: string;
  severity: ToastSeverity;
  duration?: number; // ms, 0 = persistent
  details?: string[];
}

interface ToastContextType {
  show: (toast: Omit<Toast, "id">) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

let toastContext: ToastContextType | null = null;
let idCounter = 0;

export function getToastContext(): ToastContextType {
  if (!toastContext) throw new Error("ToastProvider not mounted");
  return toastContext;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = (toast: Omit<Toast, "id">) => {
    const id = `toast-${++idCounter}`;
    const duration = toast.duration ?? 4000;
    const fullToast: Toast = { ...toast, id, duration };
    setToasts((prev) => [...prev, fullToast]);

    if (duration > 0) {
      setTimeout(() => dismiss(id), duration);
    }
    return id;
  };

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const clear = () => setToasts([]);

  toastContext = { show, dismiss, clear };

  return (
    <>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-3 max-w-md">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const [isExiting, setIsExiting] = useState(false);

  const iconMap = {
    error: <AlertCircle className="h-5 w-5" />,
    warning: <AlertTriangle className="h-5 w-5" />,
    info: <Info className="h-5 w-5" />,
    success: <CheckCircle className="h-5 w-5" />,
  };

  const colorMap = {
    error: "bg-red-50 border-red-200 text-red-900",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-900",
    info: "bg-blue-50 border-blue-200 text-blue-900",
    success: "bg-emerald-50 border-emerald-200 text-emerald-900",
  };

  const iconColorMap = {
    error: "text-red-500",
    warning: "text-yellow-500",
    info: "text-blue-500",
    success: "text-emerald-500",
  };

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(onDismiss, 200);
  };

  return (
    <div
      className={`border rounded-lg p-4 shadow-lg transition-all duration-200 ${colorMap[toast.severity]} ${
        isExiting ? "opacity-0 translate-x-full" : "opacity-100 translate-x-0"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={iconColorMap[toast.severity]}>{iconMap[toast.severity]}</div>
        <div className="flex-1">
          <p className="font-semibold text-sm">{toast.message}</p>
          {toast.details && toast.details.length > 0 && (
            <ul className="text-xs mt-2 space-y-1 opacity-90">
              {toast.details.map((detail, i) => (
                <li key={i}>• {detail}</li>
              ))}
            </ul>
          )}
        </div>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function useToast() {
  return {
    success: (message: string, details?: string[]) =>
      getToastContext().show({ message, severity: "success", details, duration: 3000 }),
    error: (message: string, details?: string[]) =>
      getToastContext().show({ message, severity: "error", details, duration: 0 }),
    warning: (message: string, details?: string[]) =>
      getToastContext().show({ message, severity: "warning", details, duration: 5000 }),
    info: (message: string, details?: string[]) =>
      getToastContext().show({ message, severity: "info", details, duration: 4000 }),
    dismiss: (id: string) => getToastContext().dismiss(id),
    clear: () => getToastContext().clear(),
  };
}
