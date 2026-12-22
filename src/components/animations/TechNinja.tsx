"use client";

import { appPathname, publicPath } from "@/lib/site-path";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { SkillIcon } from "@/components/skills/SkillBadges";
import { SITE_CONFIG } from "@/data/site";
import { slicePolygons } from "@/lib/slice-polygons";
import { NinjaAudio } from "@/lib/ninja-audio";
import { signalGlitch } from "@/lib/glitch";

const technologies = ["Python", "React", "TensorFlow", "JavaScript", "Linux", "Node.js", "PyTorch", "Arduino"];
const roundSeconds = 30;
const highestScoreKey = "portfolio-tech-ninja-record";

type Target = { id: number; name: string; bomb: boolean; left: number; drift: number; height: number; duration: number; points?: number; impact?: CutImpact };
type Point = { x: number; y: number };
type Swipe = { from: Point; to: Point };
type CutImpact = {
  center: Point;
  angle: number;
  rotation: number;
  speed: number;
  origin: Point;
  clips: string[];
};

function launch(id: number, bomb = false): Target {
  return {
    id,
    bomb,
    name: bomb ? "MK" : technologies[Math.floor(Math.random() * technologies.length)]!,
    left: 15 + Math.random() * 70,
    drift: (Math.random() - .5) * 110,
    height: 52 + Math.random() * 26,
    duration: 2.5 + Math.random() * 1.2,
  };
}

function nextBombAfter(id: number) {
  return id + 4 + Math.floor(Math.random() * 4);
}

function intersects(from: Point, to: Point, rect: DOMRect) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  let start = 0;
  let end = 1;
  for (const [origin, delta, min, max] of [[from.x, dx, rect.left, rect.right], [from.y, dy, rect.top, rect.bottom]] as const) {
    if (Math.abs(delta) < 0.001) {
      if (origin < min || origin > max) return null;
      continue;
    }
    const a = (min - origin) / delta;
    const b = (max - origin) / delta;
    start = Math.max(start, Math.min(a, b));
    end = Math.min(end, Math.max(a, b));
    if (start > end) return null;
  }
  return { x: from.x + dx * (start + end) / 2, y: from.y + dy * (start + end) / 2 };
}

export function TechNinja({ onExit }: { onExit: () => void }) {
  const router = useRouter();
  const pathname = appPathname(usePathname());
  const [targets, setTargets] = useState<Target[]>(() => [launch(0)]);
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const sound = useRef<NinjaAudio | null>(null);
  const [combo, setCombo] = useState(0);
  const [blastAt, setBlastAt] = useState<CutImpact | null>(null);
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem(highestScoreKey)) || 0; } catch { return 0; } });
  const [remaining, setRemaining] = useState(roundSeconds);
  const [phase, setPhase] = useState<"playing" | "finished" | "blast">("playing");
  const arena = useRef<HTMLDivElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const nextId = useRef(1);
  const nextBomb = useRef(nextBombAfter(0));
  const chain = useRef(0);
  const comboTimer = useRef(0);
  const trails = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; start: Point; moved: boolean } | null>(null);
  const consumed = useRef(new Set<number>());
  const previous = useRef<{ x: number; y: number } | null>(null);
  const stopped = useRef(false);

  useEffect(() => {
    const previousFocus = document.activeElement;
    exit.current?.focus();
    return () => { sound.current?.dispose(); sound.current = null; window.clearTimeout(comboTimer.current); if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const launchTimer = window.setInterval(() => {
      const id = nextId.current++;
      const bomb = id === nextBomb.current;
      if (bomb) nextBomb.current = nextBombAfter(id);
      const target = launch(id, bomb);
      setTargets((older) => [...older.filter((item) => item.impact || item.id > id - 7), target]);
    }, 620);
    const startedAt = Date.now();
    const clockTimer = window.setInterval(() => {
      const left = Math.max(0, roundSeconds - Math.floor((Date.now() - startedAt) / 1000));
      setRemaining(left);
      if (!left) {
        stopped.current = true;
        setPhase("finished");
      }
    }, 150);
    return () => {
      window.clearInterval(launchTimer);
      window.clearInterval(clockTimer);
    };
  }, [phase]);

  useEffect(() => {
    if (score <= best) return;
    try { localStorage.setItem(highestScoreKey, String(score)); } catch {}
  }, [score, best]);

  useEffect(() => {
    if (phase !== "blast") return;
    const timer = window.setTimeout(() => {
      onExit();
      signalGlitch("page");
      if (pathname === "/") {
        window.history.replaceState(window.history.state, "", publicPath("/"));
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push("/");
      }
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [phase, onExit, pathname, router]);

  function createImpact(target: Target, swipe?: Swipe, at?: Point): CutImpact {
    const box = arena.current?.getBoundingClientRect();
    const button = arena.current?.querySelector<HTMLElement>(`[data-target-id="${target.id}"]`);
    const icon = button?.querySelector<HTMLElement>(".tech-ninja-icon");
    const iconRect = icon?.getBoundingClientRect();
    const rect = iconRect?.width ? iconRect : button?.getBoundingClientRect();
    const center = { x: rect ? rect.left + rect.width / 2 : (box?.width ?? 0) / 2, y: rect ? rect.top + rect.height / 2 : (box?.height ?? 0) / 2 };
    const delta = swipe ? { x: swipe.to.x - swipe.from.x, y: swipe.to.y - swipe.from.y } : { x: 1, y: -1 };
    const angle = Math.atan2(delta.y, delta.x);
    let rotation = 0;
    if (button && typeof DOMMatrixReadOnly === "function") {
      const transform = getComputedStyle(button).transform;
      if (transform && transform !== "none") {
        const matrix = new DOMMatrixReadOnly(transform);
        rotation = Math.atan2(matrix.b, matrix.a);
      }
    }
    const localAngle = angle - rotation;
    const hitX = (at?.x ?? center.x) - center.x;
    const hitY = (at?.y ?? center.y) - center.y;
    const limit = (value: number) => Math.max(12, Math.min(88, value));
    const origin = {
      x: limit(50 + (hitX * Math.cos(rotation) + hitY * Math.sin(rotation)) / 72 * 100),
      y: limit(50 + (-hitX * Math.sin(rotation) + hitY * Math.cos(rotation)) / 72 * 100),
    };
    return {
      center: { x: center.x - (box?.left ?? 0), y: center.y - (box?.top ?? 0) },
      angle: localAngle, rotation,
      speed: Math.min(1, Math.hypot(delta.x, delta.y) / 180),
      origin,
      clips: slicePolygons(origin.x, origin.y, Math.cos(localAngle), Math.sin(localAngle)),
    };
  }

  function playSound(kind: "swipe" | "slice" | "combo" | "boom", count = 1) {
    if (muted) return;
    sound.current ??= new NinjaAudio();
    sound.current.play(kind, count);
  }

  function slice(target: Target, swipe?: Swipe, at?: Point) {
    if (stopped.current || consumed.current.has(target.id)) return;
    consumed.current.add(target.id);
    const impact = createImpact(target, swipe, at);
    if (target.bomb) {
      stopped.current = true;
      playSound("boom");
      setBlastAt(impact);
      setPhase("blast");
      return;
    }
    const count = ++chain.current;
    playSound(count > 1 ? "combo" : "slice", count);
    const points = 10 + Math.min(count - 1, 4) * 5;
    setCombo(count);
    setScore((value) => value + points);
    setTargets((older) => older.map((item) => item.id === target.id ? { ...item, points, impact } : item));
    window.clearTimeout(comboTimer.current);
    comboTimer.current = window.setTimeout(() => { chain.current = 0; setCombo(0); }, 750);
  }

  function drawSlash(from: Point, point: Point) {
    const layer = trails.current;
    const box = arena.current?.getBoundingClientRect();
    if (!layer || !box) return;
    const length = Math.hypot(point.x - from.x, point.y - from.y);
    if (length < 6) return;
    if (layer.childElementCount >= 14) layer.firstElementChild?.remove();
    const slash = document.createElement("i");
    slash.className = "tech-ninja-swipe";
    Object.assign(slash.style, {
      left: `${from.x - box.left}px`, top: `${from.y - box.top}px`,
      width: `${length}px`, transform: `rotate(${Math.atan2(point.y - from.y, point.x - from.x)}rad)`,
      height: `${Math.min(14, 3 + length / 26)}px`,
    });
    slash.style.setProperty("--swipe-glow", `${Math.min(28, 8 + length / 12)}px`);
    slash.addEventListener("animationend", () => slash.remove(), { once: true });
    layer.append(slash);
  }

  function swipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" && touch.current?.id !== event.pointerId) return;
    const point = { x: event.clientX, y: event.clientY };
    const from = previous.current ?? point;
    previous.current = point;
    if (touch.current && Math.hypot(point.x - touch.current.start.x, point.y - touch.current.start.y) > 7) touch.current.moved = true;
    if (phase !== "playing" || Math.hypot(point.x - from.x, point.y - from.y) < 4) return;
    drawSlash(from, point);
    playSound("swipe");
    for (const target of targets) {
      const element = arena.current?.querySelector<HTMLElement>(`[data-target-id="${target.id}"]`);
      if (!element || consumed.current.has(target.id)) continue;
      const iconBounds = element.querySelector<HTMLElement>(".tech-ninja-icon")?.getBoundingClientRect();
      const bounds = iconBounds?.width ? iconBounds : element.getBoundingClientRect();
      const impact = intersects(from, point, bounds);
      if (impact) slice(target, { from, to: point }, impact);
    }
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    previous.current = { x: event.clientX, y: event.clientY };
    if (event.pointerType === "touch") {
      touch.current = { id: event.pointerId, start: previous.current, moved: false };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    if (touch.current?.id === event.pointerId) {
      if (!touch.current.moved) {
        const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-target-id]");
        const target = targets.find((item) => String(item.id) === hit?.dataset.targetId);
        if (target) slice(target, undefined, { x: event.clientX, y: event.clientY });
      }
      touch.current = null;
    }
    previous.current = null;
  }

  function replay() {
    nextId.current = 1;
    nextBomb.current = nextBombAfter(0);
    chain.current = 0;
    window.clearTimeout(comboTimer.current);
    setCombo(0);
    setBlastAt(null);
    consumed.current.clear();
    stopped.current = false;
    previous.current = null;
    setBest((value) => Math.max(value, score));
    setScore(0);
    setRemaining(roundSeconds);
    setTargets([launch(0)]);
    setPhase("playing");
  }

  return (
    <div className="tech-ninja" role="dialog" aria-modal="true" aria-label="Tech Ninja" data-no-slice onKeyDown={(event) => {
      if (event.key === "Escape") onExit();
      if (event.key === "Tab") {
        const controls = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first && last) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last && first) {
          event.preventDefault();
          first.focus();
        }
      }
    }}>
      <div className="tech-ninja-head">
        <div><h2>Tech Ninja</h2><p>Slice technology logos · Avoid MK</p></div>
        <div className="tech-ninja-stats"><span>Score <strong>{score}</strong></span><span>Best <strong>{Math.max(best, score)}</strong></span><span>{remaining}s</span>{combo > 1 && <span className="tech-ninja-combo" role="status">Combo ×{combo}</span>}</div>
        <button type="button" className="tech-ninja-close" aria-label={muted ? "Enable game sound" : "Mute game sound"} aria-pressed={muted} onClick={() => { if (!muted) { sound.current?.dispose(); sound.current = null; } setMuted(!muted); }}>{muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}</button>
        <button ref={exit} type="button" className="tech-ninja-close" aria-label="Close Tech Ninja" onClick={onExit}><X aria-hidden="true" /></button>
      </div>
      <div ref={arena} className="tech-ninja-arena" onPointerMove={swipe} onPointerLeave={() => { previous.current = null; }} onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={() => { touch.current = null; previous.current = null; }}>
        <div ref={trails} className="tech-ninja-trails" aria-hidden="true" />
        {phase === "playing" && targets.map((target) => (
          <button key={target.id} type="button" data-target-id={target.id} data-bomb={target.bomb || undefined} data-sliced={Boolean(target.points) || undefined}
            className="tech-ninja-target" disabled={Boolean(target.points)} aria-label={`Slice ${target.name}`}
            style={{ "--launch-x": `${target.left}%`, "--launch-drift": `${target.drift}px`, "--launch-time": `${target.duration}s`, "--launch-height": `${target.height}cqh` } as CSSProperties}
            onClick={() => slice(target)}>
            <span className="tech-ninja-icon">{target.bomb ? <Image src={SITE_CONFIG.logo} width={64} height={64} alt="" /> : <SkillIcon name={target.name} size={52} />}</span>
            <span>{target.name}</span>
          </button>
        ))}
        {phase === "playing" && targets.filter((target) => target.impact).map((target) => (
          <NinjaCut key={target.id} target={target} impact={target.impact!} onDone={() => setTargets((older) => older.filter((item) => item.id !== target.id))} />
        ))}
        {phase === "finished" && <div className="tech-ninja-result"><h3>Time’s up!</h3><p>Final score {score}</p><button onClick={replay}>Play again</button><button onClick={onExit}>Close</button></div>}
        {phase === "blast" && <div className="tech-ninja-blast" role="status">
          {blastAt && <NinjaExplosion impact={blastAt} />}
          <strong>BOOM!</strong><p>Back to home · Score {score}</p>
        </div>}
      </div>
      <p className="tech-ninja-hint">Swipe across logos for 10 points each. Quick consecutive cuts earn combo bonuses.</p>
    </div>
  );
}

function NinjaCut({ target, impact, onDone }: { target: Target; impact: CutImpact; onDone: () => void }) {
  const tangent = { x: Math.cos(impact.angle), y: Math.sin(impact.angle) };
  const force = 42 + impact.speed * 65;
  return (
    <span className="tech-ninja-impact" aria-hidden="true" onAnimationEnd={(event) => { if (event.target === event.currentTarget) onDone(); }} style={{
      left: impact.center.x, top: impact.center.y,
      "--impact-rotation": `${impact.rotation}rad`, "--cut-angle": `${impact.angle}rad`,
      "--cut-x": `${impact.origin.x}%`, "--cut-y": `${impact.origin.y}%`,
      "--gravity-x": `${Math.sin(impact.rotation) * 90}px`, "--gravity-y": `${Math.cos(impact.rotation) * 90}px`,
    } as CSSProperties}>
      {impact.clips.map((clip, index) => {
        const sign = index === 0 ? -1 : 1;
        return <span key={index} className="ninja-cut-piece" style={{
          clipPath: clip,
          "--half-x": `${-tangent.y * force * sign + tangent.x * 35}px`,
          "--half-y": `${tangent.x * force * sign + tangent.y * 35}px`,
          "--half-spin": `${sign * (22 + impact.speed * 28)}deg`,
        } as CSSProperties}>
          <span className="tech-ninja-icon"><SkillIcon name={target.name} size={52} /></span>
        </span>;
      })}
      <span className="ninja-impact-slash" />
      {Array.from({ length: 6 }, (_, index) => <i className="ninja-cut-spark" key={index} style={{
        "--spark-angle": `${impact.angle + (index - 2.5) * .8}rad`, "--spark-distance": `${36 + (index % 3) * 22}px`,
      } as CSSProperties} />)}
      <span className="tech-ninja-points">+{target.points}</span>
    </span>
  );
}

function NinjaExplosion({ impact }: { impact: CutImpact }) {
  const direction = impact.angle + impact.rotation;
  return <div className="tech-ninja-explosion" aria-hidden="true" style={{ left: impact.center.x, top: impact.center.y }}>
    <span className="ninja-blast-core" />
    <span className="tech-ninja-shockwave" />
    <span className="tech-ninja-shockwave ninja-shockwave-outer" />
    {Array.from({ length: 28 }, (_, index) => <i key={index} style={{
      "--spark-angle": `${direction + index * Math.PI / 14}rad`,
      "--spark-distance": `${100 + index % 5 * 30 + impact.speed * 28}px`,
      "--spark-delay": `${index % 4 * 14}ms`,
    } as CSSProperties} />)}
    {Array.from({ length: 8 }, (_, index) => {
      const start = index * Math.PI / 4 - Math.PI / 8;
      const end = start + Math.PI / 4;
      const middle = (start + end) / 2;
      const edge = (angle: number) => `${50 + Math.cos(angle) * 71}% ${50 + Math.sin(angle) * 71}%`;
      return <span key={index} className="ninja-logo-shard" style={{
        clipPath: `polygon(50% 50%, ${edge(start)}, ${edge(end)})`,
        "--shard-x": `${Math.cos(middle) * (105 + index % 3 * 30) + Math.cos(direction) * 48}px`,
        "--shard-y": `${Math.sin(middle) * (105 + index % 3 * 30) + Math.sin(direction) * 48}px`,
        "--shard-spin": `${(index % 2 ? 1 : -1) * (70 + index * 8)}deg`,
      } as CSSProperties}><Image src={SITE_CONFIG.logo} width={100} height={100} alt="" /></span>;
    })}
  </div>;
}
