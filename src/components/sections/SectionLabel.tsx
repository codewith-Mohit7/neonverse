import { motion } from "framer-motion";
import { cn } from "../../utils/cn";

interface Props {
  index: string;
  title: string;
  className?: string;
}

/** Small mono section marker: "01 ——— EXPLORE" */
export default function SectionLabel({ index, title, className }: Props) {
  return (
    <div className={cn("flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.35em]", className)}>
      <span className="text-acid">{index}</span>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="h-px w-16 origin-left bg-gradient-to-r from-acid to-transparent md:w-24"
      />
      <span className="text-white/60">{title}</span>
    </div>
  );
}
