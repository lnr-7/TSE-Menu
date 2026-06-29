"use client";

import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import type { DataQualityFlag } from "@/lib/validation";

interface InlineErrorProps {
  message?: string;
  className?: string;
}

export function InlineError({ message, className = "" }: InlineErrorProps) {
  if (!message) return null;
  return (
    <div className={`flex items-start gap-2 text-xs text-red-600 mt-1 ${className}`}>
      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}

interface ValidationSummaryProps {
  errors: Array<{ field: string; message: string }>;
  flags: DataQualityFlag[];
  title?: string;
}

export function ValidationSummary({ errors, flags, title = "Review Issues" }: ValidationSummaryProps) {
  if (errors.length === 0 && flags.length === 0) return null;

  const errorCount = errors.length;
  const warningCount = flags.filter((f) => f.severity === "warning").length;
  const infoCount = flags.filter((f) => f.severity === "info").length;

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-foreground">{title}</h3>
        <span className="text-xs text-muted-foreground">
          {errorCount > 0 && <span className="text-red-600 font-bold">{errorCount} error{errorCount > 1 ? "s" : ""}</span>}
          {errorCount > 0 && (warningCount > 0 || infoCount > 0) && <span className="mx-1">•</span>}
          {warningCount > 0 && <span className="text-yellow-600 font-bold">{warningCount} warning{warningCount > 1 ? "s" : ""}</span>}
          {(errorCount > 0 || warningCount > 0) && infoCount > 0 && <span className="mx-1">•</span>}
          {infoCount > 0 && <span className="text-blue-600 font-bold">{infoCount} note{infoCount > 1 ? "s" : ""}</span>}
        </span>
      </div>

      {errors.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-red-600 flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5" />
            Errors
          </div>
          <ul className="space-y-1 text-xs text-red-600">
            {errors.map((err, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-red-400">•</span>
                <span>
                  <strong>{err.field}:</strong> {err.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {flags.length > 0 && (
        <div className="space-y-2">
          {flags.map((flag, i) => {
            const iconColor = flag.severity === "warning" ? "text-yellow-600" : "text-blue-600";
            const textColor = flag.severity === "warning" ? "text-yellow-700" : "text-blue-700";
            const bgColor = flag.severity === "warning" ? "bg-yellow-50" : "bg-blue-50";
            const Icon = flag.severity === "warning" ? AlertTriangle : Info;

            return (
              <div key={i} className={`${bgColor} rounded p-2 text-xs ${textColor}`}>
                <div className="flex gap-2">
                  <Icon className={`h-3.5 w-3.5 flex-shrink-0 mt-0.5 ${iconColor}`} />
                  <div>
                    <p className="font-semibold">{flag.message}</p>
                    {flag.suggestion && <p className="mt-1 opacity-90">💡 {flag.suggestion}</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface FieldWithErrorProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FieldWithError({ label, error, required, children }: FieldWithErrorProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <InlineError message={error} />}
    </div>
  );
}
