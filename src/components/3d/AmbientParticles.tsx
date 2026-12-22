"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PortalMode } from "./MonolithGeometry";

interface AmbientParticlesProps {
  count: number;
  mode?: PortalMode;
  animate?: boolean;
}

export function AmbientParticles({
  count,
  mode = "monolith",
  animate = true,
}: AmbientParticlesProps) {
  const goldRef = useRef<THREE.Points>(null);
  const blueRef = useRef<THREE.Points>(null);

  const { goldPositions, bluePositions } = useMemo(() => {
    const half = Math.ceil(count / 2);
    const gold = new Float32Array(half * 3);
    const blue = new Float32Array((count - half) * 3);

    for (let i = 0; i < count; i += 1) {
      const seedA = Math.sin((i + 1) * 12.9898) * 43758.5453;
      const seedB = Math.sin((i + 1) * 78.233) * 43758.5453;
      const seedC = Math.sin((i + 1) * 37.719) * 43758.5453;

      const rx = seedA - Math.floor(seedA);
      const ry = seedB - Math.floor(seedB);
      const rz = seedC - Math.floor(seedC);

      const x = (rx - 0.5) * 10.5;
      const y = (ry - 0.5) * 7.2;
      const z = (rz - 0.5) * 6.5 - 0.8;

      if (i < half) {
        gold[i * 3] = x;
        gold[i * 3 + 1] = y;
        gold[i * 3 + 2] = z;
      } else {
        const j = i - half;
        blue[j * 3] = x;
        blue[j * 3 + 1] = y;
        blue[j * 3 + 2] = z;
      }
    }

    return { goldPositions: gold, bluePositions: blue };
  }, [count]);

  const rate = mode === "overdrive" ? 0.08 : mode === "neural" ? 0.05 : 0.03;

  useFrame((_, delta) => {
    if (!animate) return;
    const dt = Math.min(delta, 0.05);
    if (goldRef.current) {
      goldRef.current.rotation.y += dt * rate;
    }
    if (blueRef.current) {
      blueRef.current.rotation.y -= dt * rate * 0.8;
    }
  });

  return (
    <group>
      <points ref={goldRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[goldPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#73e6f4"
          size={0.042}
          sizeAttenuation
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </points>
      <points ref={blueRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bluePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#b8a8ff"
          size={0.036}
          sizeAttenuation
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
