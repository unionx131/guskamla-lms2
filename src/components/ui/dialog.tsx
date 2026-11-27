import { useEffect, useRef, type ReactNode } from "react";
import { LuX } from "react-icons/lu";
import { cn } from "@/lib/utils";

export function Dialog({ open, onClose, title, desc, children, footer, size = "md" }: {
  open: boolean; onClose(): void; title: ReactNode; desc?: ReactNode; children: ReactNode; footer?: ReactNode; size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("button,input,select,textarea,a[href],[tabindex]:not([tabindex='-1'])");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => ref.current?.querySelector<HTMLElement>("input,textarea,select,button:not([data-close])")?.focus(), 30);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined}
        className={cn("relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl border border-border bg-card shadow-lift animate-pop sm:rounded-2xl",
          size === "sm" ? "sm:max-w-md" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-xl")}>
        <div className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            {desc && <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>}
          </div>
          <button data-close onClick={onClose} aria-label="Tutup" className="-m-1 rounded-lg p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"><LuX className="size-5" /></button>
        </div>
        <div className="overflow-y-auto p-5 scrollbar-thin">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border p-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, desc, confirmLabel = "Hapus" }: { open: boolean; onClose(): void; onConfirm(): void; title: string; desc: string; confirmLabel?: string }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} size="sm"
      footer={<>
        <button onClick={onClose} className="h-10 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-muted cursor-pointer">Batal</button>
        <button onClick={() => { onConfirm(); onClose(); }} className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer">{confirmLabel}</button>
      </>}>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </Dialog>
  );
}
