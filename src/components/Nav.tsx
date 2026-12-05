import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, VolumeX } from "lucide-react";
import { useXP } from "../context/Experience";
import { useActiveSection } from "../hooks/useActiveSection";
import { SECTIONS } from "../lib/content";
import { lockScroll, unlockScroll } from "../lib/scroll";
import Logo from "./ui/Logo";
import Magnetic from "./ui/Magnetic";
import { SOCIALS } from "./ui/SocialIcons";

const expo = [0.16, 1, 0.3, 1] as const;
const cine = [0.76, 0, 0.24, 1] as const;
const ORIGIN = "calc(100% - 52px) 38px";

export default function Nav() {
  const { goTo, soundOn, toggleSound, ready } = useXP();
  const active = useActiveSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => goTo(id), 520);
  };

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
        transition={{ duration: 1, ease: expo, delay: 0.2 }}
        className="fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-4 py-4 md:px-8 md:py-6"
      >
        <button
          onClick={() => go("hero")}
          data-cursor="HOME"
          aria-label="NEONVERSE — back to top"
          className="group flex items-center gap-3"
        >
          <Logo size={40} className="transition-transform duration-[900ms] ease-[var(--ease-expo)] group-hover:rotate-[360deg]" />
          <span className="hidden font-display text-[13px] font-black tracking-[0.32em] text-white sm:block">
            NEON<span className="text-acid">VERSE</span>
          </span>
        </button>

        <nav className="glass hidden items-center gap-0.5 rounded-full p-1.5 lg:flex" aria-label="Primary">
          {SECTIONS.slice(1).map((s) => (
            <button
              key={s.id}
              onClick={() => goTo(s.id)}
              className={`relative rounded-full px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                active === s.id ? "text-white" : "text-white/50 hover:text-white"
              }`}
            >
              {active === s.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full border border-white/15 bg-white/10"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? "Mute sound" : "Enable sound"}
            data-cursor={soundOn ? "MUTE" : "SOUND"}
            className="glass relative grid size-11 place-items-center rounded-full text-white transition hover:scale-105"
          >
            {soundOn ? (
              <span className="flex h-4 items-end gap-[3px]">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="w-[3px] origin-bottom rounded-full bg-acid"
                    style={{ height: "100%", animation: `eq ${0.7 + i * 0.13}s ease-in-out ${i * 0.1}s infinite` }}
                  />
                ))}
              </span>
            ) : (
              <VolumeX className="size-[18px] text-white/70" />
            )}
          </button>
          <Magnetic strength={0.2} radius={40}>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              data-cursor={open ? "CLOSE" : "MENU"}
              className="glass flex h-11 items-center gap-3 rounded-full pl-5 pr-4 font-mono text-[11px] uppercase tracking-[0.22em] text-white"
            >
              <span className="relative inline-block w-12 overflow-hidden text-left">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={open ? "c" : "m"}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.3, ease: expo }}
                    className="block"
                  >
                    {open ? "Close" : "Menu"}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="relative block size-4">
                <motion.span
                  className="absolute left-0 top-[5px] h-[2px] w-full rounded bg-white"
                  animate={open ? { rotate: 45, y: 2.5 } : { rotate: 0, y: 0 }}
                />
                <motion.span
                  className="absolute bottom-[5px] left-0 h-[2px] w-full rounded bg-acid"
                  animate={open ? { rotate: -45, y: -2.5 } : { rotate: 0, y: 0 }}
                />
              </span>
            </button>
          </Magnetic>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-[70] overflow-hidden bg-void"
            initial={{ clipPath: `circle(0px at ${ORIGIN})` }}
            animate={{ clipPath: `circle(150% at ${ORIGIN})` }}
            exit={{ clipPath: `circle(0px at ${ORIGIN})` }}
            transition={{ duration: 0.9, ease: cine }}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(50% 50% at 85% 15%, rgba(157,77,255,.35), transparent 70%), radial-gradient(45% 45% at 5% 95%, rgba(36,216,255,.22), transparent 70%), radial-gradient(30% 30% at 60% 100%, rgba(198,255,43,.14), transparent 70%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
                backgroundSize: "72px 72px",
                maskImage: "radial-gradient(circle at 70% 30%, #000, transparent 75%)",
                WebkitMaskImage: "radial-gradient(circle at 70% 30%, #000, transparent 75%)",
              }}
            />

            <div
              data-lenis-prevent
              className="hide-scroll relative flex h-full flex-col justify-between overflow-y-auto px-5 pb-8 pt-24 md:px-16 md:pt-28"
            >
              <ul className="mx-auto w-full max-w-5xl">
                {SECTIONS.map((s, i) => (
                  <li key={s.id} className="overflow-hidden border-b border-white/10">
                    <motion.button
                      onClick={() => go(s.id)}
                      data-cursor="GO"
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "110%" }}
                      transition={{ delay: 0.3 + i * 0.07, duration: 0.8, ease: expo }}
                      className="group flex w-full items-center gap-4 py-2 text-left md:gap-8 md:py-3"
                    >
                      <span className="w-8 font-mono text-xs text-plasma md:w-10">{s.code}</span>
                      <span
                        className={`font-display text-[clamp(1.9rem,7.4vw,5.4rem)] font-black uppercase leading-[1.05] transition-all duration-500 group-hover:translate-x-4 group-hover:text-white group-hover:[-webkit-text-stroke:0] ${
                          active === s.id ? "text-acid" : "text-outline"
                        }`}
                      >
                        {s.label}
                      </span>
                      <ArrowUpRight className="ml-auto size-6 -translate-x-3 text-acid opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 md:size-9" />
                    </motion.button>
                  </li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.8, duration: 0.7 }}
                className="mx-auto mt-8 flex w-full max-w-5xl flex-wrap items-end justify-between gap-6"
              >
                <div className="flex gap-3">
                  {SOCIALS.map(({ name, href, Icon }) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={name}
                      className="glass grid size-11 place-items-center rounded-full text-white/70 transition hover:-translate-y-1 hover:text-acid"
                    >
                      <Icon className="size-[18px]" />
                    </a>
                  ))}
                </div>
                <div className="text-right font-mono text-[10px] uppercase leading-5 tracking-[0.25em] text-white/40">
                  <div>
                    <span className="mr-2 inline-block size-1.5 animate-[blink_1.2s_infinite] rounded-full bg-acid" />
                    All systems nominal
                  </div>
                  <div>Neonverse © 2035 — Enter another reality</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
