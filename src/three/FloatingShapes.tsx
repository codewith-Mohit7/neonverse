import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WORLD_H, clamp, damp, pointer, scrollState } from "../lib/store";
import { hexVec, holoFragment, holoVertex } from "./shaders";

type Kind = "ico" | "octa" | "knot" | "torus" | "dodeca" | "tetra" | "box" | "cone";

interface ShapeDef {
  kind: Kind;
  /** 0..1 position along the page */
  t: number;
  x: number;
  z: number;
  s: number;
  a: string;
  b: string;
  spin: number;
  wire?: boolean;
}

const V = "#9d4dff";
const P = "#24d8ff";
const A = "#c6ff2b";

const SHAPES: ShapeDef[] = [
  { kind: "ico", t: 0.105, x: -4.9, z: -2.5, s: 1.25, a: V, b: P, spin: 0.25, wire: true },
  { kind: "knot", t: 0.14, x: 4.6, z: -1.5, s: 0.85, a: P, b: V, spin: 0.3 },
  { kind: "octa", t: 0.17, x: -4.2, z: -3, s: 1.1, a: A, b: P, spin: 0.35, wire: true },
  { kind: "torus", t: 0.235, x: 5.2, z: -3.5, s: 1.2, a: V, b: A, spin: 0.22 },
  { kind: "dodeca", t: 0.3, x: -5.4, z: -4.5, s: 1.4, a: P, b: V, spin: 0.2, wire: true },
  { kind: "tetra", t: 0.37, x: 4.8, z: -2.5, s: 1.1, a: A, b: V, spin: 0.4, wire: true },
  { kind: "knot", t: 0.44, x: -4.6, z: -2.5, s: 0.95, a: V, b: A, spin: 0.28 },
  { kind: "ico", t: 0.5, x: 5.4, z: -4, s: 1.5, a: P, b: A, spin: 0.18, wire: true },
  { kind: "box", t: 0.56, x: -4.8, z: -3.5, s: 1.0, a: V, b: P, spin: 0.32, wire: true },
  { kind: "torus", t: 0.62, x: 4.4, z: -2, s: 0.9, a: A, b: P, spin: 0.3 },
  { kind: "octa", t: 0.68, x: -5.2, z: -3, s: 1.3, a: P, b: V, spin: 0.25, wire: true },
  { kind: "cone", t: 0.74, x: 5.0, z: -3.5, s: 1.0, a: V, b: A, spin: 0.35, wire: true },
  { kind: "dodeca", t: 0.8, x: -4.4, z: -2, s: 1.0, a: A, b: V, spin: 0.3, wire: true },
  { kind: "knot", t: 0.87, x: 4.9, z: -3, s: 1.1, a: P, b: V, spin: 0.22 },
  { kind: "ico", t: 0.93, x: -4.8, z: -3, s: 1.2, a: V, b: P, spin: 0.2, wire: true },
];

function Geometry({ kind }: { kind: Kind }) {
  switch (kind) {
    case "ico":
      return <icosahedronGeometry args={[1, 1]} />;
    case "octa":
      return <octahedronGeometry args={[1, 0]} />;
    case "knot":
      return <torusKnotGeometry args={[0.7, 0.22, 140, 18]} />;
    case "torus":
      return <torusGeometry args={[0.9, 0.3, 20, 56]} />;
    case "dodeca":
      return <dodecahedronGeometry args={[1, 0]} />;
    case "tetra":
      return <tetrahedronGeometry args={[1.15, 0]} />;
    case "box":
      return <boxGeometry args={[1.4, 1.4, 1.4]} />;
    case "cone":
      return <coneGeometry args={[0.85, 1.8, 6]} />;
  }
}

function Shape({ def, mobile }: { def: ShapeDef; mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const baseY = -def.t * WORLD_H;
  // push shapes toward the edges so they frame the content instead of sitting on top of it
  const baseX = mobile
    ? Math.sign(def.x) * Math.min(Math.abs(def.x), 2.4)
    : def.x * clamp(aspect / 1.6, 0.8, 1.4) * 1.18;
  const scale = def.s * (mobile ? 0.62 : 1);
  const depth = (def.z + 8) * 0.05;
  const seed = useMemo(() => Math.random() * 100, []);

  const uniforms = useMemo(
    () => ({
      uColorA: { value: hexVec(def.a) },
      uColorB: { value: hexVec(def.b) },
      uTime: { value: 0 },
      uFade: { value: 1 },
    }),
    [def.a, def.b],
  );
  const wireMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const camY = state.camera.position.y;
    const near = Math.abs(baseY - camY) < 10;
    g.visible = near;
    if (!near) return;
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    const quiet = scrollState.progress > scrollState.quiet0 && scrollState.progress < scrollState.quiet1;
    uniforms.uFade.value = damp(uniforms.uFade.value, quiet ? 0.18 : 1, 3, dt);
    if (wireMat.current) wireMat.current.opacity = 0.22 * uniforms.uFade.value;
    g.position.x = damp(g.position.x, baseX + pointer.nx * depth * 2.2, 3, dt);
    g.position.y = baseY + Math.sin(t * 0.6 + seed) * 0.35 + pointer.ny * depth;
    if (inner.current) {
      const boost = 1 + Math.min(Math.abs(scrollState.velocity) * 0.06, 4);
      inner.current.rotation.x += dt * def.spin * boost;
      inner.current.rotation.y += dt * def.spin * 1.4 * boost;
    }
  });

  return (
    <group ref={group} position={[baseX, baseY, def.z]} scale={scale}>
      <group ref={inner}>
        <mesh>
          <Geometry kind={def.kind} />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={holoVertex}
            fragmentShader={holoFragment}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {def.wire && (
          <mesh scale={1.001}>
            <Geometry kind={def.kind} />
            <meshBasicMaterial
              ref={wireMat}
              wireframe
              color={def.a}
              transparent
              opacity={0.22}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}

export default function FloatingShapes({ mobile }: { mobile: boolean }) {
  const list = mobile ? SHAPES.filter((_, i) => i % 2 === 0) : SHAPES;
  return (
    <>
      {list.map((def, i) => (
        <Shape key={i} def={def} mobile={mobile} />
      ))}
    </>
  );
}
