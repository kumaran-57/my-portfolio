"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

export type PortalMode = "monolith" | "neural" | "overdrive";

interface MonolithGeometryProps {
  isMobile: boolean;
  animate: boolean;
  scrollProgress: number;
  pointerOffset: { x: number; y: number };
  mode: PortalMode;
  pulseCount: number;
  onCoreClick: () => void;
}

interface ShardSpec {
  id: number;
  position: [number, number, number];
  scale: number;
  speed: number;
}

export function MonolithGeometry({
  isMobile,
  animate,
  scrollProgress,
  pointerOffset,
  mode,
  pulseCount,
  onCoreClick,
}: MonolithGeometryProps) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const lastPulseRef = useRef(0);
  const pulseProgressRef = useRef(1);
  const [hovered, setHovered] = useState(false);

  const shards = useMemo<ShardSpec[]>(() => {
    const count = isMobile ? 6 : 12;
    return Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const radius = 1.9 + (idx % 3) * 0.32;
      const y = ((idx % 4) - 1.5) * 0.55;
      return {
        id: idx,
        position: [
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * (radius * 0.6) - 0.15,
        ],
        scale: 0.065 + (idx % 3) * 0.032,
        speed: 0.5 + (idx % 4) * 0.2,
      };
    });
  }, [isMobile]);

  const speedMultiplier =
    mode === "overdrive" ? 2.6 : mode === "neural" ? 1.55 : 1.0;

  const coreColor =
    mode === "neural"
      ? "#b8a8ff"
      : mode === "overdrive"
        ? "#73e6f4"
        : "#f079a4";

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    if (pulseCount !== lastPulseRef.current) {
      lastPulseRef.current = pulseCount;
      pulseProgressRef.current = 0;
    }

    if (pulseProgressRef.current < 1) {
      pulseProgressRef.current = Math.min(1, pulseProgressRef.current + dt * 1.4);
    }

    if (rootRef.current) {
      const targetRotY = !animate
        ? 0
        : isMobile
          ? Math.sin(elapsed * 0.3) * 0.08
          : pointerOffset.x * 0.25 + Math.sin(elapsed * 0.28) * 0.05;
      const targetRotX =
        !animate || isMobile
          ? 0
          : -pointerOffset.y * 0.14 - scrollProgress * 0.2;

      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        dt * 3.5
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        dt * 3.5
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        animate ? -0.05 - scrollProgress * 0.45 : -0.05,
        dt * 3.5
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        animate ? scrollProgress * 1.15 : 0,
        dt * 3.5
      );
    }

    if (outerRingRef.current && animate) {
      outerRingRef.current.rotation.z += dt * 0.24 * speedMultiplier;
      outerRingRef.current.rotation.y =
        Math.sin(elapsed * 0.45) * 0.22 + (hovered ? 0.25 : 0);
    }

    if (midRingRef.current && animate) {
      midRingRef.current.rotation.z -= dt * 0.34 * speedMultiplier;
      midRingRef.current.rotation.x =
        0.42 + Math.cos(elapsed * 0.5) * 0.24;
    }

    if (innerRingRef.current && animate) {
      innerRingRef.current.rotation.y += dt * 0.62 * speedMultiplier;
      innerRingRef.current.rotation.x += dt * 0.28 * speedMultiplier;
    }

    if (coreRef.current) {
      if (animate) {
        coreRef.current.rotation.y += dt * 0.7 * speedMultiplier;
        coreRef.current.rotation.z += dt * 0.35 * speedMultiplier;
      }
      const breath = animate ? 1 + Math.sin(elapsed * 2.4) * 0.06 : 1;
      const hoverBoost = hovered ? 1.18 : 1;
      const pulseBoost =
        pulseProgressRef.current < 1
          ? 1 + Math.sin(pulseProgressRef.current * Math.PI) * 0.35
          : 1;
      const scale = breath * hoverBoost * pulseBoost;
      coreRef.current.scale.setScalar(scale);
    }

    if (pulseRingRef.current) {
      const p = pulseProgressRef.current;
      const active = p < 1;
      pulseRingRef.current.visible = active;
      if (active) {
        const ringScale = 0.6 + p * 2.8;
        pulseRingRef.current.scale.setScalar(ringScale);
        const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.85;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.05, 0]}>
      {/* Digital-Blue Spatial Lattice Halo */}
      {mode === "neural" ? (
        <mesh position={[0, 0.05, -0.4]}>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshBasicMaterial
            color="#b8a8ff"
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>
      ) : null}

      {/* Outer Metallic Astrolabe Gimbal Ring */}
      <mesh ref={outerRingRef} position={[0, 0.08, 0.05]}>
        <torusGeometry args={[1.18, 0.032, 18, 72]} />
        <meshStandardMaterial
          color="#73e6f4"
          metalness={0.94}
          roughness={0.16}
          emissive="#73e6f4"
          emissiveIntensity={hovered ? 0.78 : 0.48}
        />
      </mesh>

      {/* Mid Precision Telemetry Ring */}
      <mesh ref={midRingRef} position={[0, 0.08, 0.1]}>
        <torusGeometry args={[0.88, 0.02, 14, 64]} />
        <meshStandardMaterial
          color="#b8a8ff"
          metalness={0.85}
          roughness={0.2}
          emissive="#b8a8ff"
          emissiveIntensity={mode === "neural" ? 0.9 : 0.52}
        />
      </mesh>

      {/* Inner Orbital Cage Ring */}
      <mesh ref={innerRingRef} position={[0, 0.08, 0.12]}>
        <torusGeometry args={[0.56, 0.015, 12, 48]} />
        <meshStandardMaterial
          color={coreColor}
          metalness={0.85}
          roughness={0.2}
          emissive={coreColor}
          emissiveIntensity={0.62}
        />
      </mesh>

      {/* Interactive Pulsing AI / Portal Core */}
      <Float
        speed={animate ? 2.2 : 0}
        rotationIntensity={animate ? 0.35 : 0}
        floatIntensity={animate ? 0.35 : 0}
      >
        <mesh
          ref={coreRef}
          position={[0, 0.08, 0.16]}
          onClick={(event) => {
            event.stopPropagation();
            onCoreClick();
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial
            color={coreColor}
            metalness={0.8}
            roughness={0.16}
            emissive={coreColor}
            emissiveIntensity={hovered ? 1.25 : 0.82}
          />
        </mesh>
      </Float>

      {/* Expanding Shockwave Pulse Ring on Core Click */}
      <mesh ref={pulseRingRef} position={[0, 0.08, 0.18]} visible={false}>
        <ringGeometry args={[0.45, 0.5, 48]} />
        <meshBasicMaterial
          color="#73e6f4"
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Orbiting Monument Shards */}
      {shards.map((shard) => (
        <Float
          key={shard.id}
          speed={animate ? shard.speed * speedMultiplier : 0}
          rotationIntensity={animate ? 0.8 : 0}
          floatIntensity={animate ? 0.55 : 0}
        >
          <mesh position={shard.position}>
            <octahedronGeometry args={[shard.scale, 0]} />
            <meshStandardMaterial
              color={shard.id % 2 === 0 ? "#73e6f4" : "#b8a8ff"}
              metalness={0.88}
              roughness={0.22}
              emissive={shard.id % 2 === 0 ? "#73e6f4" : "#b8a8ff"}
              emissiveIntensity={0.48}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}
