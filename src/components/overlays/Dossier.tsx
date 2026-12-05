import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { ACCENT_HEX } from "../../lib/content";
import { lockScroll, unlockScroll } from "../../lib/scroll";
import type { DossierData } from "../../lib/types";
import NeonButton from "../ui/NeonButton";
import ScrambleText from "../ui/ScrambleText";

interface Props {
  data: DossierData | null;
  onClose: () => void;
  onAction: () => void;
}

export default function Dossier({ data, onClose, onAction }: Props) {
  const open = !!data;

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [open, onClose]);

  const color = data ? ACCENT_HEX[data.accent] : "#fff";

  return (
    <AnimatePresence>
      {data && (
        <motion.div
          key="dossier"
          className="fixed inset-0 z-[120] grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-void/75 backdrop-blur-md" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={data.title}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 70, scale: 0.88, rotateX: 14 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 30, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
            style={{ transformPerspective: 1200 }}
            className="glass neon-border hide-scroll relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-[2rem] p-6 md:p-10"
          >
            <div
              className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full opacity-40 blur-3xl"
              style={{ background: color }}
            />
            <div className="relative flex items-start justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.35em]" style={{ color }}>
                {data.kicker}
              </span>
              <button
                onClick={onClose}
                aria-label="Close"
                data-cursor="CLOSE"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition hover:rotate-90 hover:bg-white/15"
              >
                <X className="size-4" />
              </button>
            </div>

            <h3 className="relative mt-5 font-display text-[clamp(2rem,6vw,3.6rem)] font-black leading-[0.95] tracking-tight text-white">
              <ScrambleText text={data.title} duration={700} />
            </h3>
            {data.subtitle && (
              <p className="relative mt-2 font-mono text-xs uppercase tracking-[0.3em] text-white/50">
                {data.subtitle}
              </p>
            )}
            <p className="relative mt-6 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">{data.body}</p>

            <div className="relative mt-8 grid gap-5">
              {data.stats.map((s, i) => (
                <div key={s.label}>
                  <div className="mb-2 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
                    <span className="text-white/50">{s.label}</span>
                    <span className="text-white">{s.value}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${color}, #fff)`, boxShadow: `0 0 14px ${color}` }}
                      initial={{ width: 0 }}
                      animate={{ width: `${s.pct}%` }}
                      transition={{ duration: 1.1, delay: 0.25 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="relative mt-10 flex flex-wrap items-center gap-3">
              <NeonButton variant="solid" color={color} onClick={onAction} cursorLabel="GO">
                {data.action.label}
              </NeonButton>
              <NeonButton variant="ghost" onClick={onClose} icon={<X className="size-4" />}>
                Not yet
              </NeonButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
