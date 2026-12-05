import Marquee from "../Marquee";

/** Two crossing marquee bands whose speed reacts to scroll velocity. */
export default function Bands() {
  return (
    <div className="relative z-10 overflow-hidden py-24 md:py-36" aria-hidden>
      <div className="relative -rotate-[2.2deg] scale-[1.08] bg-acid py-3 text-black shadow-[0_0_90px_rgba(198,255,43,0.35)] md:py-5">
        <Marquee
          speed={3.2}
          items={["NO RULES", "NO LIMITS", "NO REALITY", "NO PROBLEM"]}
          itemClassName="font-display text-3xl font-black tracking-tight md:text-6xl"
          separator={<span className="px-1 text-2xl md:text-5xl">✦</span>}
        />
      </div>
      <div className="relative -mt-6 rotate-[1.6deg] scale-[1.08] border-y border-white/15 bg-void/75 py-3 backdrop-blur-md md:-mt-10 md:py-5">
        <Marquee
          reverse
          speed={3.6}
          items={[
            <span key="a" className="text-outline text-white">ENTER ANOTHER REALITY</span>,
            <span key="b" className="text-plasma">THE FUTURE IS A GLITCH</span>,
            <span key="c" className="text-outline text-volt">BREAK THE SYSTEM</span>,
            <span key="d" className="text-acid">WAKE UP</span>,
          ]}
          itemClassName="font-display text-2xl font-black tracking-tight md:text-5xl"
          separator={<span className="px-1 text-xl text-white/40 md:text-4xl">◆</span>}
        />
      </div>
    </div>
  );
}
