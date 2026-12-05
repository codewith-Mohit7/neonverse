import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../utils/cn";
import Magnetic from "./Magnetic";

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "solid";
  icon?: ReactNode;
  className?: string;
  cursorLabel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  color?: string;
}

/** Glowing, magnetic call-to-action. `primary` is the hero-grade button. */
export default function NeonButton({
  children,
  onClick,
  variant = "primary",
  icon,
  className,
  cursorLabel,
  type = "button",
  disabled,
  color = "#c6ff2b",
}: Props) {
  const ic = icon ?? <ArrowUpRight className="size-5" strokeWidth={2.5} />;

  if (variant === "ghost") {
    return (
      <Magnetic strength={0.25}>
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          data-cursor={cursorLabel}
          className={cn(
            "group relative inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-white/80 backdrop-blur-md transition-all duration-500 hover:border-white/40 hover:bg-white/10 hover:text-white disabled:opacity-40",
            className,
          )}
        >
          {children}
          <span className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">
            {ic}
          </span>
        </button>
      </Magnetic>
    );
  }

  if (variant === "solid") {
    return (
      <Magnetic strength={0.25}>
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          data-cursor={cursorLabel}
          style={{ backgroundColor: color, boxShadow: `0 0 40px -6px ${color}` }}
          className={cn(
            "group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-7 py-4 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-black transition-transform duration-500 hover:scale-[1.04] disabled:opacity-40",
            className,
          )}
        >
          <span className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[20deg] bg-white/60 blur-[2px] transition-transform duration-700 ease-out group-hover:translate-x-[520%]" />
          <span className="relative">{children}</span>
          <span className="relative">{ic}</span>
        </button>
      </Magnetic>
    );
  }

  return (
    <Magnetic strength={0.3} radius={110}>
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        data-cursor={cursorLabel}
        className={cn("group relative isolate rounded-full", className)}
      >
        <span className="absolute -inset-3 -z-10 rounded-full bg-[conic-gradient(from_0deg,#9d4dff,#24d8ff,#c6ff2b,#9d4dff)] opacity-40 blur-2xl transition-opacity duration-700 group-hover:opacity-90 spin-slow" />
        <span className="neon-border glass relative flex items-center gap-5 overflow-hidden rounded-full py-2 pl-7 pr-2 md:gap-7 md:pl-9">
          <span className="relative z-10 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors duration-500 group-hover:text-black md:text-[13px]">
            {children}
          </span>
          <span className="absolute right-2 top-1/2 size-12 -translate-y-1/2 rounded-full bg-acid transition-transform duration-[900ms] ease-[var(--ease-expo)] group-hover:scale-[16] md:size-14" />
          <span className="relative z-10 grid size-12 place-items-center rounded-full text-black md:size-14">
            <span className="transition-transform duration-500 group-hover:rotate-45">{ic}</span>
          </span>
        </span>
      </button>
    </Magnetic>
  );
}
