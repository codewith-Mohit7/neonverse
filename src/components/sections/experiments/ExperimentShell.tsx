import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "../../../utils/cn";

interface Props {
  n: string;
  title: string;
  hint: string;
  icon: ReactNode;
  className?: string;
  delay?: number;
  right?: ReactNode;
  children: ReactNode;
}

/** Common glass frame for every experiment. */
export default function ExperimentShell({ n, title, hint, icon, className, delay = 0, right, children }: Props) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 70, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay }}
      className={cn("glass relative flex h-[440px] flex-col overflow-hidden rounded-[2rem] md:h-[470px]", className)}
    >
      <header className="relative z-20 flex items-center justify-between gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 text-acid">
            {icon}
          </span>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">EXP-{n}</div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white">{title}</h3>
          </div>
        </div>
        {right}
      </header>
      <div className="relative min-h-0 flex-1">{children}</div>
      <footer className="pointer-events-none relative z-20 px-5 pb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 md:px-6">
        {hint}
      </footer>
    </motion.article>
  );
}
