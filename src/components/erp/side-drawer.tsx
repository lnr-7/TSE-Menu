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
      className="relative inline-flex flex-col items-center justify-center gap-[5px] p-2.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-foreground/20 transition-all duration-200 cursor-pointer group"
      aria-label={label}
    >
      <span className="block w-4 h-[1.5px] bg-foreground/70 group-hover:bg-foreground transition-colors" />
      <span className="block w-4 h-[1.5px] bg-foreground/70 group-hover:bg-foreground transition-colors" />
      <span className="block w-4 h-[1.5px] bg-foreground/70 group-hover:bg-foreground transition-colors" />
      {count !== undefined && count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 rounded-full bg-brand text-white text-[9px] font-bold flex items-center justify-center shadow-sm shadow-brand/30">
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
  width = 340,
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
        className={`fixed inset-0 bg-foreground/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden
      />
      <aside
        style={{ width }}
        className={`fixed top-0 right-0 h-screen glass-heavy border-l border-border z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label={title}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <h3 className="font-heading font-bold text-lg text-foreground flex-1">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer hover:rotate-90"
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
