"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { CatmullRomCurve3, ExtrudeGeometry, MathUtils, Object3D, PerspectiveCamera, Shape, Vector3, type Group, type InstancedMesh, type MeshBasicMaterial } from "three";
import type { PortfolioTheme } from "@/lib/theme";

type Pointer = RefObject<{ x: number; y: number }>;

const pixelsPerUnit = 100;
const perspective = 1400;
const cameraDistance = perspective / pixelsPerUnit;
const palette = {
  dark: { frontRim: "#bbfbff", rearRim: "#4676ff", fragment: "#b859ff", glass: "#334cb9" },
  light: { frontRim: "#008399", rearRim: "#5266e4", fragment: "#9c46ce", glass: "#7293de" },
} as const;
const matrixPalette = {
  dark: { frontRim: "#b1ffc6", rearRim: "#28c85c", fragment: "#39ff75", glass: "#16462a" },
  light: { frontRim: "#258a4b", rearRim: "#69b77b", fragment: "#218744", glass: "#a8d4b0" },
} as const;
// Three's Y axis points up. The matching CSS pitch and roll use opposite signs.
const tilt = { pitch: MathUtils.degToRad(-2), yaw: MathUtils.degToRad(-8), roll: MathUtils.degToRad(1) };
const pointerPitch = MathUtils.degToRad(1.5);
const pointerYaw = MathUtils.degToRad(2.6);
const casingBack = -0.73;
const casing = { depth: 0.64, bevelSize: 0.052, bevelThickness: 0.032, bevelSegments: 2, steps: 1, curveSegments: 8 };

type Panel = { face: HTMLElement; width: number; height: number; x: number; y: number };

function usePanel(layer: RefObject<HTMLDivElement | null>) {
  const [panel, setPanel] = useState<Panel | null>(null);

  useLayoutEffect(() => {
    const scene = layer.current;
    const hero = scene?.parentElement;
    const face = hero?.querySelector<HTMLElement>("#hero-terminal");
    if (!scene || !face) return;

    const measure = () => {
      const parent = face.offsetParent;
      if (!(parent instanceof HTMLElement) || !face.offsetWidth || !face.offsetHeight) return;
      const sceneRect = scene.getBoundingClientRect();
      const gridRect = parent.getBoundingClientRect();
      const width = face.offsetWidth / pixelsPerUnit;
      const height = face.offsetHeight / pixelsPerUnit;
      // Read layout offsets so CSS tilt does not affect the WebGL bounds.
      const x = (gridRect.left - sceneRect.left + face.offsetLeft - sceneRect.width / 2) / pixelsPerUnit + width / 2;
      const y = (sceneRect.top - gridRect.top - face.offsetTop + sceneRect.height / 2) / pixelsPerUnit - height / 2;
      setPanel((previous) => previous?.width === width && previous?.height === height &&
        previous?.x === x && previous?.y === y ? previous : { face, width, height, x, y });
    };

    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : undefined;
    observer?.observe(scene);
    observer?.observe(face);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [layer]);

  return panel;
}

function TerminalGlass({ panel, pointer, hovered, theme, matrix }: {
  panel: Panel; pointer: Pointer; hovered: RefObject<boolean>; theme: PortfolioTheme; matrix: boolean;
}) {
  const frame = useRef<Group>(null);
  const edge = useRef<MeshBasicMaterial>(null);
  const settled = useRef(false);
  const tiltScale = useThree(({ size }) => size.width < 768 ? 0.5 : 1);
  const outline = useMemo(() => {
    const left = -panel.width / 2;
    const right = panel.width / 2;
    const bottom = -panel.height / 2;
    const top = panel.height / 2;
    const corner = 0.14;
    const shape = new Shape();
    shape.moveTo(left + corner, bottom);
    shape.lineTo(right - corner, bottom);
    shape.quadraticCurveTo(right, bottom, right, bottom + corner);
    shape.lineTo(right, top - corner);
    shape.quadraticCurveTo(right, top, right - corner, top);
    shape.lineTo(left + corner, top);
    shape.quadraticCurveTo(left, top, left, top - corner);
    shape.lineTo(left, bottom + corner);
    shape.quadraticCurveTo(left, bottom, left + corner, bottom);
    return shape;
  }, [panel.width, panel.height]);

  const rim = useMemo(() => new CatmullRomCurve3(
    outline.getPoints(6).slice(0, -1).map(({ x, y }) => new Vector3(x, y, 0)), true,
  ), [outline]);

  const rearFlare = 0.085 + panel.width * 0.021;
  const housing = useMemo(() => {
    const geometry = new ExtrudeGeometry(outline, casing);
    const positions = geometry.getAttribute("position");
    for (let index = 0; index < positions.count; index++) {
      const horizontal = positions.getX(index) / panel.width + 0.5;
      const depth = 1 - MathUtils.clamp(positions.getZ(index) / casing.depth, 0, 1);
      // Flare the right edge toward the rear to expose the bevel at a shallow viewing angle.
      positions.setX(index, positions.getX(index) + horizontal * depth * rearFlare);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [outline, panel.width, rearFlare]);

  useEffect(() => () => housing.dispose(), [housing]);

  useFrame((_state, delta) => {
    const shell = frame.current;
    if (!shell) return;

    const intro = settled.current ? 1 : parseFloat(getComputedStyle(panel.face).getPropertyValue("--hero-terminal-settle"));
    const settle = Number.isFinite(intro) ? intro : 1;
    settled.current = settle >= 0.999;
    const horizontal = MathUtils.clamp(pointer.current.x, -1, 1);
    const vertical = MathUtils.clamp(pointer.current.y, -1, 1);
    const scale = tiltScale * settle;
    shell.rotation.set((tilt.pitch - vertical * pointerPitch) * scale, (tilt.yaw + horizontal * pointerYaw) * scale, tilt.roll * scale, "XYZ");
    if (edge.current) edge.current.opacity = MathUtils.damp(edge.current.opacity, hovered.current ? 0.78 : 0.48, 7, delta);
  });

  const colors = (matrix ? matrixPalette : palette)[theme];
  return (
    <group ref={frame} position={[panel.x, panel.y, 0]} rotation={[0, 0, 0, "XYZ"]}>
      {/* Keep background fragments behind the DOM screen. */}
      <mesh renderOrder={-1}>
        <shapeGeometry args={[outline]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>
      <mesh position={[0, 0, casingBack]} geometry={housing}>
        <meshBasicMaterial attach="material-0" color={colors.glass} />
        <meshStandardMaterial attach="material-1" color={colors.glass} metalness={0.3} roughness={0.26} />
      </mesh>
      <mesh position={[rearFlare / 2, 0, casingBack]} scale={[1 + rearFlare / panel.width, 1.01, 1]}>
        <tubeGeometry args={[rim, 96, 0.016, 5, true]} />
        <meshBasicMaterial color={colors.rearRim} transparent opacity={0.63} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.045]} scale={[1.01, 1.014, 1]}>
        <tubeGeometry args={[rim, 96, 0.019, 5, true]} />
        <meshBasicMaterial ref={edge} color={colors.frontRim} transparent opacity={0.56} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

const shards = Array.from({ length: 22 }, (_, index) => ({
  x: (index % 2 ? 1 : -1) * (0.68 + 0.28 * Math.sin(index * 2.4)),
  y: 0.74 * Math.sin(index * 3.71), z: 0.8 * Math.sin(index * 2.37) - 1,
  size: 0.027 + (index % 5) * 0.024, phase: index * 1.75,
}));

function FloatingFragments({ pointer, theme }: { pointer: Pointer; theme: PortfolioTheme }) {
  const fragments = useRef<InstancedMesh>(null);
  const { width, height } = useThree((state) => state.size);
  const transform = useMemo(() => new Object3D(), []);
  useFrame(({ clock }) => {
    const mesh = fragments.current;
    if (!mesh) return;
    const time = clock.elapsedTime * 0.32;
    shards.forEach(({ x, y, z, size, phase }, index) => {
      transform.position.set(
        x * width / (pixelsPerUnit * 2) + Math.sin(time + phase) * 0.24 - pointer.current.x * (0.18 + z * 0.06),
        y * height / (pixelsPerUnit * 2) + Math.cos(time + phase) * 0.25 + pointer.current.y * 0.15,
        z,
      );
      transform.rotation.set(time + phase, phase, time * 0.4);
      transform.scale.set(size * 2.4, size * 0.65, size);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={fragments} args={[undefined, undefined, shards.length]} frustumCulled={false}>
      <tetrahedronGeometry args={[1]} />
      <meshBasicMaterial color={palette[theme].fragment} transparent opacity={0.68} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
}

function RendererEvents({ onReady }: { onReady: (ready: boolean) => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const height = useThree((state) => state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    if (height > 0) camera.setFocalLength(camera.getFilmHeight() * pixelsPerUnit * cameraDistance / height);
  }, [camera, height]);

  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onReady(false);
    };
    const restored = () => {
      onReady(true);
      invalidate();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    onReady(true);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [canvas, invalidate, onReady]);

  return null;
}

export default function HeroLabScene({ layer, pointer, animate, hovered, theme, matrix, onReady }: {
  layer: RefObject<HTMLDivElement | null>;
  pointer: Pointer;
  animate: boolean;
  hovered: RefObject<boolean>;
  theme: PortfolioTheme;
  matrix: boolean;
  onReady: (ready: boolean) => void;
}) {
  const panel = usePanel(layer);

  return (
    <Canvas
      camera={{ position: [0, 0, cameraDistance], near: 0.1, far: 48 }}
      dpr={[1, 1.3]}
      frameloop={animate ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={theme === "dark" ? 0.62 : 1.8} />
      <directionalLight position={[-6, 3, 4]} color={matrix ? "#a3ffb3" : "#ff9dde"} intensity={0.85} />
      <directionalLight position={[6, 3, 4]} color={matrix ? "#65ffad" : "#a7deff"} intensity={1.55} />
      {panel && <><RendererEvents onReady={onReady} /><TerminalGlass panel={panel} pointer={pointer} hovered={hovered} theme={theme} matrix={matrix} /></>}
      {!matrix && <FloatingFragments pointer={pointer} theme={theme} />}
    </Canvas>
  );
}
