"use client";

import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { AmbientParticles } from "./AmbientParticles";
import { MonolithGeometry, type PortalMode } from "./MonolithGeometry";

export interface PortalSceneProps {
  isMobile: boolean;
  animate: boolean;
  scrollProgress: number;
  pointerOffset: { x: number; y: number };
  mode: PortalMode;
  pulseCount: number;
  onCoreClick: () => void;
  onContextLost: () => void;
}

export default function PortalScene({
  isMobile,
  animate,
  scrollProgress,
  pointerOffset,
  mode,
  pulseCount,
  onCoreClick,
  onContextLost,
}: PortalSceneProps) {
  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.75]}
      camera={{ position: [0.4, 0.2, 6.0], fov: 44, near: 0.1, far: 40 }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onContextLost();
          },
          false
        );
      }}
    >
      <ambientLight intensity={0.65} color="#eef5ff" />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#73e6f4" />
      <directionalLight position={[-5, 3, 2]} intensity={1.2} color="#b8a8ff" />
      <pointLight
        position={[isMobile ? 0 : 1.55, 0.25, 2.2]}
        intensity={mode === "overdrive" ? 4.4 : 2.8}
        color={mode === "neural" ? "#b8a8ff" : "#73e6f4"}
        distance={8}
      />

      {/* Self-contained procedural reflection rig (zero external HDR CDN dependency) */}
      <Environment frames={1} resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#73e6f4"
          scale={[6, 2, 1]}
          position={[3, 4, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#b8a8ff"
          scale={[5, 3, 1]}
          position={[-4, 1, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#f079a4"
          scale={[3, 3, 1]}
          position={[0, 0, -4]}
          target={[0, 0, 0]}
        />
      </Environment>

      <group position={[isMobile ? 0 : 1.65, isMobile ? 0.1 : 0.12, 0]} scale={isMobile ? 0.85 : 1}>
        <MonolithGeometry
          isMobile={isMobile}
          animate={animate}
          scrollProgress={scrollProgress}
          pointerOffset={pointerOffset}
          mode={mode}
          pulseCount={pulseCount}
          onCoreClick={onCoreClick}
        />
      </group>
      <AmbientParticles
        count={isMobile ? 75 : 220}
        mode={mode}
        animate={animate}
      />

      <OrbitControls
        target={[isMobile ? 0 : 1.65, 0.1, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.65}
        minPolarAngle={Math.PI * 0.32}
        maxPolarAngle={Math.PI * 0.68}
        minAzimuthAngle={-Math.PI * 0.38}
        maxAzimuthAngle={Math.PI * 0.38}
      />
    </Canvas>
  );
}
