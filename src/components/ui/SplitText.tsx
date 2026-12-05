import { type CSSProperties, type ElementType } from "react";
import { motion } from "framer-motion";
import { cn } from "../../utils/cn";

interface Props {
  text: string;
  className?: string;
  charClassName?: string;
  charStyle?: (index: number, total: number) => CSSProperties;
  delay?: number;
  stagger?: number;
  /** When provided the animation is controlled by this flag, otherwise it plays when scrolled into view. */
  play?: boolean;
  as?: ElementType;
  style?: CSSProperties;
}

const ease = [0.16, 1, 0.3, 1] as const;

/** charStyle helper: paints one continuous gradient across all letters. */
export const gradientChars =
  (stops = "#9d4dff, #24d8ff 50%, #c6ff2b") =>
  (i: number, n: number): CSSProperties => ({
    backgroundImage: `linear-gradient(100deg, ${stops})`,
    backgroundSize: `${n * 100}% 100%`,
    backgroundPosition: `${n > 1 ? (i / (n - 1)) * 100 : 0}% 0`,
    backgroundRepeat: "no-repeat",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    WebkitTextFillColor: "transparent",
  });

/** Letter-by-letter 3D reveal. */
export default function SplitText({
  text,
  className,
  charClassName,
  charStyle,
  delay = 0,
  stagger = 0.03,
  play,
  as: Tag = "span",
  style,
}: Props) {
  const words = text.split(" ");
  const total = text.replace(/ /g, "").length;
  let counter = 0;

  const motionProps =
    play === undefined
      ? { whileInView: "show", viewport: { once: true, amount: 0.4 } }
      : { animate: play ? "show" : "hide" };

  return (
    <Tag className={cn("inline-block", className)} aria-label={text} style={{ perspective: 900, ...style }}>
      <motion.span initial="hide" {...motionProps} className="inline" aria-hidden>
        {words.map((word, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap">
            {word.split("").map((ch) => {
              const i = counter++;
              return (
                <motion.span
                  key={i}
                  className={cn("inline-block will-change-transform", charClassName)}
                  style={{ transformOrigin: "50% 100%", ...(charStyle ? charStyle(i, total) : null) }}
                  variants={{
                    hide: { opacity: 0, y: "0.55em", rotateX: -85, scale: 0.9 },
                    show: {
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      scale: 1,
                      transition: { duration: 0.9, ease, delay: delay + i * stagger },
                    },
                  }}
                >
                  {ch}
                </motion.span>
              );
            })}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
