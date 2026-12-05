import { AnimatePresence, motion } from "framer-motion";
import { ACCENT_HEX } from "../../lib/content";
import type { ToastItem } from "../../lib/types";

export default function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[160] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.9, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="glass flex items-center gap-3 rounded-full py-2.5 pl-4 pr-5"
            style={{ boxShadow: `0 0 30px -8px ${ACCENT_HEX[t.tone]}` }}
          >
            <span
              className="size-2 rounded-full"
              style={{ background: ACCENT_HEX[t.tone], boxShadow: `0 0 12px ${ACCENT_HEX[t.tone]}` }}
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white">{t.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
