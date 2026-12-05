import { motion } from "framer-motion";
import SplitText, { gradientChars } from "../ui/SplitText";
import SectionLabel from "./SectionLabel";
import GravityWell from "./experiments/GravityWell";
import Hypercube from "./experiments/Hypercube";
import PulsePad from "./experiments/PulsePad";
import RealitySlider from "./experiments/RealitySlider";

export default function Experiments() {
  return (
    <section id="experiments" className="relative z-10 px-5 py-28 md:px-10 md:py-44">
      <div className="mx-auto max-w-[88rem]">
        <SectionLabel index="03" title="Experiments" />

        <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1fr_22rem]">
          <h2 className="font-display text-[clamp(2.3rem,7.6vw,7.6rem)] font-black uppercase leading-[0.95] tracking-[-0.03em]">
            <SplitText text="PLAY WITH THE" stagger={0.022} />
            <span className="block">
              <SplitText text="PHYSICS OF" stagger={0.022} delay={0.15} charClassName="text-outline" />
            </span>
            <span className="block">
              <SplitText text="REALITY." stagger={0.022} delay={0.3} charStyle={gradientChars()} />
            </span>
          </h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            className="text-base leading-relaxed text-white/60 lg:pb-3"
          >
            Four live experiments from the lab. Bend gravity, compose a pulse, throw a hypercube across the room, then
            pull the seam between the world you left and the one you chose.
          </motion.p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3 md:gap-6">
          <GravityWell className="md:col-span-2" />
          <PulsePad />
          <Hypercube />
          <RealitySlider className="md:col-span-2" />
        </div>
      </div>
    </section>
  );
}
