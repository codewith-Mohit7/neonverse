import { Component, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WORLD_H, clamp, damp, isCoarsePointer, isSmallScreen, pointer, scrollState } from "../lib/store";
import FloatingShapes from "./FloatingShapes";
import Particles from "./Particles";
import Planet from "./Planet";

/** Moves the camera down the vertical corridor in sync with page scroll. */
function CameraRig({ coarse }: { coarse: boolean }) {
  const fovRef = useRef(50);
  const look = useRef(new THREE.Vector3());
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const t = state.clock.elapsedTime;
    const heroP = clamp(scrollState.y / scrollState.vh, 0, 1);
    scrollState.velocity = damp(scrollState.velocity, 0, 4, dt);

    const px = coarse ? Math.sin(t * 0.35) * 0.35 : pointer.nx;
    const py = coarse ? Math.cos(t * 0.27) * 0.2 : pointer.ny;

    const targetY = -scrollState.progress * WORLD_H;
    cam.position.y = damp(cam.position.y, targetY, 5, dt);
    cam.position.x = damp(cam.position.x, px * 0.45, 2.5, dt);
    cam.position.z = damp(cam.position.z, 8 - heroP * 1.6, 3, dt);
    look.current.set(px * 0.25, cam.position.y + py * 0.2, 0);
    cam.lookAt(look.current);

    // FOV "warp kick" when scrolling fast
    const targetFov = 50 + clamp(Math.abs(scrollState.velocity) * 0.22, 0, 14);
    fovRef.current = damp(fovRef.current, targetFov, 6, dt);
    if (Math.abs(cam.fov - fovRef.current) > 0.01) {
      cam.fov = fovRef.current;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* WebGL unavailable — the CSS backdrop remains as a graceful fallback. */
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Scene() {
  const [mobile] = useState(isSmallScreen);
  const [coarse] = useState(isCoarsePointer);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      {/* CSS fallback / ambient glow under the canvas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 78% 22%, rgba(157,77,255,.20), transparent 70%), radial-gradient(50% 40% at 10% 80%, rgba(36,216,255,.10), transparent 70%)",
        }}
      />
      <WebGLBoundary>
        <Canvas
          dpr={mobile ? [1, 1.5] : [1, 1.75]}
          camera={{ fov: 50, position: [0, 0, 8], near: 0.1, far: 90 }}
          gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
          style={{ position: "absolute", inset: 0 }}
        >
          <CameraRig coarse={coarse} />
          <Planet mobile={mobile} />
          <Particles mobile={mobile} />
          <FloatingShapes mobile={mobile} />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
