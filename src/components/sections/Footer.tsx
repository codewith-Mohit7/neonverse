import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Send } from "lucide-react";
import { useXP } from "../../context/Experience";
import { SECTIONS } from "../../lib/content";
import Magnetic from "../ui/Magnetic";
import SplitText, { gradientChars } from "../ui/SplitText";
import { SOCIALS } from "../ui/SocialIcons";
import SectionLabel from "./SectionLabel";

/** Giant wordmark: every letter's weight reacts to pointer proximity, and a wave rolls through when idle. */
function Wordmark() {
  const wrap = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const mouse = useRef({ x: -9999, y: -9999, active: false });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const t0 = performance.now();
    let raf = 0;
    let visible = false;
    const onMove = (e: PointerEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      mouse.current.active = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const tick = (now: number) => {
      raf = 0;
      if (!visible) return;
      const t = (now - t0) / 1000;
      letters.current.forEach((s, i) => {
        if (!s) return;
        const r = s.getBoundingClientRect();
        const d = Math.hypot(mouse.current.x - (r.left + r.width / 2), mouse.current.y - (r.top + r.height / 2));
        const prox = mouse.current.active ? Math.max(0, 1 - d / 280) : 0;
        const wave = (Math.sin(t * 1.3 + i * 0.75) + 1) / 2;
        s.style.fontWeight = String(Math.round(220 + wave * 240 + prox * 440));
        s.style.transform = `translateY(${-prox * 16}px)`;
        const rC = Math.round(243 + (198 - 243) * prox);
        const gC = Math.round(239 + (255 - 239) * prox);
        const bC = Math.round(255 + (43 - 255) * prox);
        s.style.color = `rgb(${rC},${gC},${bC})`;
        s.style.textShadow = prox > 0.04 ? `0 0 ${prox * 50}px rgba(198,255,43,${prox * 0.8})` : "none";
      });
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  let idx = 0;
  const word = (w: string) => (
    <span className="flex w-full justify-between md:w-auto md:gap-[0.02em]">
      {w.split("").map((ch) => {
        const i = idx++;
        return (
          <span
            key={i}
            ref={(el) => void (letters.current[i] = el)}
            className="inline-block will-change-transform"
            style={{ fontWeight: 300 }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );

  return (
    <div
      ref={wrap}
      aria-label="NEONVERSE"
      role="img"
      className="flex w-full select-none flex-col font-display text-[19vw] leading-[0.86] tracking-[-0.05em] md:flex-row md:justify-between md:text-[10.6vw]"
    >
      {word("NEON")}
      {word("VERSE")}
    </div>
  );
}

function Clock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t.toLocaleTimeString([], { hour12: false })}</span>;
}

export default function Footer() {
  const { goTo, toast } = useXP();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("That frequency doesn’t look right.");
      toast("Invalid signal address", "volt");
      return;
    }
    setError("");
    toast(`Signal received // welcome, traveler`, "acid");
    setEmail("");
  };

  return (
    <footer id="footer" className="relative z-10 overflow-hidden px-5 pb-6 pt-28 md:px-10 md:pt-44">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-void/70 to-transparent" />
      <div className="relative mx-auto max-w-[88rem]">
        <SectionLabel index="05" title="Connect" />

        <div className="mt-10 grid items-end gap-12 lg:grid-cols-[1.3fr_1fr]">
          <h2 className="font-display text-[clamp(2.4rem,8vw,8rem)] font-black uppercase leading-[0.94] tracking-[-0.03em]">
            <SplitText text="READY TO" stagger={0.03} />
            <span className="block">
              <SplitText text="BREAK IT?" stagger={0.03} delay={0.2} charStyle={gradientChars()} />
            </span>
          </h2>

          <motion.form
            onSubmit={submit}
            noValidate
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            <label htmlFor="signal-email" className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/50">
              Join the signal — first access to new dimensions
            </label>
            <div
              className={`glass mt-4 flex items-center gap-2 rounded-full p-1.5 pl-6 transition-shadow focus-within:shadow-[0_0_40px_-6px_#24d8ff] ${
                error ? "ring-1 ring-volt" : ""
              }`}
            >
              <input
                id="signal-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                placeholder="you@another.reality"
                className="min-w-0 flex-1 bg-transparent py-3 font-mono text-sm text-white outline-none placeholder:text-white/30"
              />
              <Magnetic strength={0.3} radius={40}>
                <button
                  type="submit"
                  data-cursor="SEND"
                  className="flex items-center gap-2 rounded-full bg-acid px-5 py-3.5 font-display text-[11px] font-bold uppercase tracking-[0.15em] text-black shadow-[0_0_30px_-4px_#c6ff2b] transition hover:scale-105"
                >
                  Send <Send className="size-4" />
                </button>
              </Magnetic>
            </div>
            <p className="mt-3 h-4 font-mono text-[11px] uppercase tracking-[0.2em] text-volt" aria-live="polite">
              {error}
            </p>
          </motion.form>
        </div>

        {/* link columns */}
        <div className="mt-20 grid gap-12 border-t border-white/10 pt-12 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">Navigate</h4>
            <ul className="mt-5 space-y-2">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => goTo(s.id)}
                    className="group flex items-center gap-3 font-display text-lg font-bold uppercase text-white/80 transition hover:text-acid"
                  >
                    <span className="font-mono text-[10px] text-white/30">{s.code}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-2">{s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">Broadcast</h4>
            <ul className="mt-5 space-y-3">
              {SOCIALS.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 text-white/70 transition hover:text-white"
                  >
                    <span className="glass grid size-10 place-items-center rounded-full transition group-hover:-translate-y-1 group-hover:text-acid group-hover:shadow-[0_0_24px_-4px_#c6ff2b]">
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="text-sm">{name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">System</h4>
            <ul className="mt-5 space-y-3 font-mono text-xs uppercase tracking-[0.18em] text-white/60">
              <li className="flex items-center gap-3">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-acid opacity-70" />
                  <span className="relative inline-flex size-2 rounded-full bg-acid" />
                </span>
                All systems nominal
              </li>
              <li>
                Local time // <span className="text-plasma"><Clock /></span>
              </li>
              <li>
                Reality // <span className="text-volt">99.9% dissolved</span>
              </li>
              <li>Build // v35.0 “Glitch”</li>
            </ul>
          </div>

          <div className="flex items-end lg:justify-end">
            <Magnetic strength={0.4} radius={60}>
              <button
                onClick={() => goTo("hero")}
                data-cursor="TOP"
                aria-label="Back to top"
                className="group relative grid size-24 place-items-center rounded-full border border-white/15 bg-white/[0.03] backdrop-blur-md transition hover:border-acid"
              >
                <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 size-full">
                  <defs>
                    <path id="top-circle" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
                  </defs>
                  <text className="fill-white/50 font-mono text-[8px] uppercase tracking-[0.3em]">
                    <textPath href="#top-circle">Back to origin ✦ Back to origin ✦</textPath>
                  </text>
                </svg>
                <ArrowUp className="size-6 text-acid transition-transform duration-500 group-hover:-translate-y-1" />
              </button>
            </Magnetic>
          </div>
        </div>

        {/* wordmark */}
        <div className="mt-16 md:mt-24">
          <Wordmark />
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 md:flex-row md:items-center">
          <span>© 2035 Neonverse — All realities reserved</span>
          <span>Designed in another dimension</span>
        </div>
      </div>
    </footer>
  );
}
