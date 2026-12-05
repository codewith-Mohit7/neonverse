import { Fragment, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";
import { cn } from "../utils/cn";

interface Props {
  items: ReactNode[];
  /** base speed, % of one group per second */
  speed?: number;
  reverse?: boolean;
  className?: string;
  itemClassName?: string;
  separator?: ReactNode;
}

/** Infinite marquee whose speed is boosted by scroll velocity. */
export default function Marquee({ items, speed = 4, reverse, className, itemClassName, separator }: Props) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [0, 1500], [0, 4], { clamp: false });
  const dir = reverse ? -1 : 1;

  useAnimationFrame((_, delta) => {
    let move = -dir * speed * (delta / 1000);
    move += move * Math.abs(boost.get());
    baseX.set(baseX.get() + move);
  });

  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);

  const group = (
    <div className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <Fragment key={i}>
          <span className={cn("px-6 md:px-10", itemClassName)}>{it}</span>
          {separator ?? <span className="px-2">✦</span>}
        </Fragment>
      ))}
    </div>
  );

  return (
    <div className={cn("overflow-hidden whitespace-nowrap", className)}>
      <motion.div style={{ x }} className="flex w-max will-change-transform">
        {group}
        {group}
        {group}
        {group}
      </motion.div>
    </div>
  );
}
