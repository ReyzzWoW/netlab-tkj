"use client";
import { AnimatePresence, m } from "framer-motion";
import { useStore } from "@/lib/store";
import { cx } from ".";

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <m.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={cx("max-w-sm rounded-md border border-line border-l-4 bg-raised px-4 py-3 text-sm shadow-lg", t.tone === "ok" ? "border-l-ok" : t.tone === "bad" ? "border-l-bad" : "border-l-accent")}>
            {t.text}
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
