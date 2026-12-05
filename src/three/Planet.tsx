import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, damp, pointer, scrollState } from "../lib/store";
import {
  atmosphereFragment,
  atmosphereVertex,
  hexVec,
  planetFragment,
  planetVertex,
} from "./shaders";

const RINGS = [
  { r: 1.95, tilt: [1.25, 0.1, 0.35] as const, color: "#24d8ff", opacity: 0.6, speed: 0.18, moon: 0.075 },
  { r: 2.4, tilt: [1.05, 0.25, -0.25] as const, color: "#9d4dff", opacity: 0.55, speed: -0.12, moon: 0.06 },
  { r: 2.9, tilt: [1.38, -0.15, 0.55] as const, color: "#c6ff2b", opacity: 0.35, speed: 0.08, moon: 0.05 },
];

export default function Planet({ mobile }: { mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const belt = useRef<THREE.Points>(null);
  const ringRefs = useRef<(THREE.Group | null)[]>([]);
  const size = useThree((s) => s.size);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDistort: { value: 1 },
      uOpacity: { value: 1 },
      uVolt: { value: hexVec("#9d4dff") },
      uPlasma: { value: hexVec("#24d8ff") },
      uAcid: { value: hexVec("#c6ff2b") },
    }),
    [],
  );
  const atmoUniforms = useMemo(
    () => ({ uColorA: { value: hexVec("#5b2bff") }, uColorB: { value: hexVec("#24d8ff") } }),
    [],
  );

  const beltGeo = useMemo(() => {
    const count = mobile ? 500 : 1400;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3.15 + (Math.random() + Math.random() - 1) * 0.55;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.14;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [mobile]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    const heroP = clamp(scrollState.y / scrollState.vh, 0, 1.4);
    // Skip all work once the planet is far off-screen.
    g.visible = heroP < 1.35;
    if (!g.visible) return;

    uniforms.uTime.value = t;
    const aspect = size.width / size.height;
    const wide = aspect > 1.15;
    const baseX = wide ? Math.min(3.1, aspect * 1.55) : 0;
    const baseY = wide ? 0 : 1.5;
    const baseScale = wide ? 1.55 : 0.82;

    const px = pointer.nx;
    const py = pointer.ny;
    const targetX = baseX * (1 - Math.min(heroP, 1) * 0.85) + px * 0.25;
    g.position.x = damp(g.position.x, targetX, 4, dt);
    g.position.y = damp(g.position.y, baseY + py * 0.18, 4, dt);
    g.position.z = damp(g.position.z, heroP * 1.2, 4, dt);
    const s = baseScale * (1 + heroP * 0.55);
    g.scale.setScalar(damp(g.scale.x, s, 5, dt));

    if (body.current) {
      body.current.rotation.y += dt * 0.12;
      body.current.rotation.x = damp(body.current.rotation.x, -py * 0.35 + 0.18, 3, dt);
      body.current.rotation.z = damp(body.current.rotation.z, px * 0.12, 3, dt);
    }
    if (shell.current) {
      shell.current.rotation.y -= dt * 0.05;
      shell.current.rotation.x += dt * 0.03;
    }
    if (belt.current) belt.current.rotation.y += dt * 0.04;

    // Planet gets agitated by scrolling and pointer motion.
    const agitation = Math.min(Math.abs(scrollState.velocity) * 0.04, 1.6);
    uniforms.uDistort.value = damp(uniforms.uDistort.value, 1 + agitation + Math.hypot(px, py) * 0.25, 4, dt);

    ringRefs.current.forEach((r, i) => {
      if (r) r.rotation.z += dt * RINGS[i].speed;
    });
  });

  const seg = mobile ? 48 : 96;

  return (
    <group ref={group} position={[mobile ? 0 : 2.6, 0, 0]}>
      <group ref={body}>
        <mesh>
          <sphereGeometry args={[1, seg, seg]} />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={planetVertex}
            fragmentShader={planetFragment}
            transparent
          />
        </mesh>
        {/* atmosphere glow */}
        <mesh scale={1.32}>
          <sphereGeometry args={[1, 48, 48]} />
          <shaderMaterial
            uniforms={atmoUniforms}
            vertexShader={atmosphereVertex}
            fragmentShader={atmosphereFragment}
            transparent
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* wireframe cage */}
        <mesh ref={shell} scale={1.42}>
          <icosahedronGeometry args={[1, 2]} />
          <meshBasicMaterial
            wireframe
            color="#24d8ff"
            transparent
            opacity={0.16}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* orbital rings with moons */}
      {RINGS.map((ring, i) => (
        <group key={i} rotation={[ring.tilt[0], ring.tilt[1], ring.tilt[2]]}>
          <group ref={(el) => void (ringRefs.current[i] = el)}>
            <mesh>
              <torusGeometry args={[ring.r, 0.0065, 6, mobile ? 120 : 240]} />
              <meshBasicMaterial color={ring.color} transparent opacity={ring.opacity} />
            </mesh>
            <mesh position={[ring.r, 0, 0]}>
              <sphereGeometry args={[ring.moon, 16, 16]} />
              <meshBasicMaterial color={ring.color} />
            </mesh>
            <mesh position={[ring.r, 0, 0]} scale={2.4}>
              <sphereGeometry args={[ring.moon, 16, 16]} />
              <meshBasicMaterial
                color={ring.color}
                transparent
                opacity={0.1}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* asteroid belt */}
      <group rotation={[1.2, 0, 0.25]}>
        <points ref={belt} geometry={beltGeo}>
          <pointsMaterial
            size={0.028}
            color="#cdb6ff"
            transparent
            opacity={0.85}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  );
}
