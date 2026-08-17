"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ToastTone = "success" | "warning" | "error";

export type Toast = {
  id: number;
  tone: ToastTone;
  title: string;
  body?: string;
  link?: { href: string; label: string };
};

const LIFETIME_MS: Record<ToastTone, number | null> = {
  success: 6500,
  warning: 9000,
  error: null,
};

const EDGE: Record<ToastTone, string> = {
  success: "border-l-signal-ok",
  warning: "border-l-signal-warn",
  error: "border-l-red",
};

const MAX_VISIBLE = 3;

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (
      tone: ToastTone,
      title: string,
      body?: string,
      link?: Toast["link"],
    ) => {
      setToasts((list) => {
        const deduped = list.filter(
          (t) => !(t.title === title && t.tone === tone),
        );
        return [
          ...deduped.slice(-(MAX_VISIBLE - 1)),
          { id: nextId.current++, tone, title, body, link },
        ];
      });
    },
    [],
  );

  const clear = useCallback(() => setToasts([]), []);

  return { toasts, push, dismiss, clear };
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const lifetime = LIFETIME_MS[toast.tone];

  useEffect(() => {
    if (lifetime === null || paused) return;
    const t = setTimeout(() => onDismiss(toast.id), lifetime);
    return () => clearTimeout(t);
  }, [paused, lifetime, toast.id, onDismiss]);

  return (
    <div
      role={toast.tone === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`toast-in pointer-events-auto flex w-[min(26rem,calc(100vw-2rem))] items-start gap-3 border border-l-2 border-hairline bg-surface p-4 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] ${EDGE[toast.tone]}`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[0.875rem] leading-snug text-ink">{toast.title}</p>
        {toast.body && (
          <p className="mt-1 text-[0.8125rem] leading-[1.5] text-ink-muted">
            {toast.body}
          </p>
        )}
        {toast.link && (
          <a
            href={toast.link.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="link"
            className="link-underline mt-2 inline-block text-[0.8125rem]"
          >
            {toast.link.label}
          </a>
        )}
      </div>
      <button
        type="button"
        data-cursor="link"
        aria-label="Dismiss"
        onClick={() => onDismiss(toast.id)}
        className="-mt-1 -mr-1 shrink-0 p-1 text-[0.875rem] leading-none text-ink-muted transition-colors hover:text-ink"
      >
        ×
      </button>
    </div>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 md:inset-x-auto md:right-6 md:bottom-6 md:items-end"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
