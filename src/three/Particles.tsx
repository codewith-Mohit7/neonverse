import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WORLD_H, clamp, damp, pointer, scrollState } from "../lib/store";
import { particleFragment, particleVertex } from "./shaders";

const PALETTE = ["#9d4dff", "#24d8ff", "#c6ff2b", "#ffffff", "#9d4dff", "#24d8ff"];

export default function Particles({ mobile }: { mobile: boolean }) {
  const points = useRef<THREE.Points>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const { geometry, uniforms } = useMemo(() => {
    const count = mobile ? 900 : 3200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * (mobile ? 16 : 34);
      pos[i * 3 + 1] = 12 - Math.random() * (WORLD_H + 26);
      pos[i * 3 + 2] = -16 + Math.random() * 20;
      c.set(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
      col[i * 3] = Math.pow(c.r, 1 / 2.2);
      col[i * 3 + 1] = Math.pow(c.g, 1 / 2.2);
      col[i * 3 + 2] = Math.pow(c.b, 1 / 2.2);
      size[i] = 0.6 + Math.pow(Math.random(), 3) * 3.2;
      phase[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    return {
      geometry: g,
      uniforms: { uTime: { value: 0 }, uPR: { value: 1 }, uVel: { value: 0 } },
    };
  }, [mobile]);

  useFrame((state, dt) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPR.value = dpr;
    uniforms.uVel.value = damp(uniforms.uVel.value, clamp(Math.abs(scrollState.velocity) * 0.012, 0, 2.5), 5, dt);
    if (points.current) {
      points.current.position.x = damp(points.current.position.x, pointer.nx * -0.7, 2, dt);
      points.current.rotation.y = damp(points.current.rotation.y, pointer.nx * 0.05, 2, dt);
    }
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
