import { motion } from "framer-motion";

interface Props {
  size?: number;
  /** draw the strokes in (used by the loader) */
  draw?: boolean;
  gid?: string;
  className?: string;
}

/** NEONVERSE glyph — a hexagonal portal containing a fractured N. */
export default function Logo({ size = 40, draw = false, gid = "lg", className }: Props) {
  const init = draw ? { pathLength: 0, opacity: 0 } : false;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9d4dff" />
          <stop offset="0.55" stopColor="#24d8ff" />
          <stop offset="1" stopColor="#c6ff2b" />
        </linearGradient>
      </defs>
      <motion.path
        d="M50 5 90 27.5v45L50 95 10 72.5v-45z"
        stroke={`url(#${gid})`}
        strokeWidth="3.5"
        initial={init}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />
      <motion.path
        d="M50 19 78 35v30L50 81 22 65V35z"
        stroke="#24d8ff"
        strokeWidth="1"
        strokeDasharray="2 5"
        opacity={0.55}
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.8, delay: 0.3, ease: "easeInOut" }}
      />
      <motion.path
        d="M37 70V31l28 38V31"
        stroke="#c6ff2b"
        strokeWidth="6"
        opacity={0.55}
        transform="translate(2.2 1.6)"
        initial={init}
        animate={{ pathLength: 1, opacity: 0.55 }}
        transition={{ duration: 1.2, delay: 0.7, ease: "easeInOut" }}
      />
      <motion.path
        d="M37 70V31l28 38V31"
        stroke="#9d4dff"
        strokeWidth="6"
        opacity={0.7}
        transform="translate(-2.2 -1.6)"
        initial={init}
        animate={{ pathLength: 1, opacity: 0.7 }}
        transition={{ duration: 1.2, delay: 0.6, ease: "easeInOut" }}
      />
      <motion.path
        d="M37 70V31l28 38V31"
        stroke="#fff"
        strokeWidth="5"
        initial={init}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.5, ease: "easeInOut" }}
      />
    </svg>
  );
}
