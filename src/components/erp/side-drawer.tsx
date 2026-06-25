"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

export function HamburgerButton({
  onClick,
  count,
  label = "Open menu",
}: {
  onClick: () => void;
  count?: number;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="relative inline-flex flex-col items-center justify-center gap-[5px] p-2 rounded-md border border-border bg-card hover:bg-muted transition-colors cursor-pointer"
      aria-label={label}
    >
      <span className="block w-4 h-[1.5px] bg-foreground" />
      <span className="block w-4 h-[1.5px] bg-foreground" />
      <span className="block w-4 h-[1.5px] bg-foreground" />
      {count !== undefined && count > 0 && (
        <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-brand text-white text-[9px] font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  );
}

export function SideDrawer({
  open,
  onClose,
  title,
  children,
  footer,
  width = 320,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-foreground/40 backdrop-blur-sm z-40 transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden
      />
      <aside
        style={{ width }}
        className={`fixed top-0 right-0 h-screen bg-card border-l border-border shadow-2xl z-50 flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label={title}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <h3 className="font-heading font-bold text-lg text-foreground flex-1">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-border">{footer}</div>}
      </aside>
    </>
  );
}
