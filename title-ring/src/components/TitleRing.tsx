import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "../data";
import {
  angularDistance,
  indexFromAngle,
  mod,
  nearestAngle,
  titlePoint,
} from "../ring-math";
import { useWheelStep } from "../use-wheel-step";

type Props = {
  projects: Project[];
  index: number | null;
  onChange: (index: number) => void;
};

function releaseClickSuppression(flag: { current: boolean }) {
  flag.current = true;
  requestAnimationFrame(() => {
    flag.current = false;
  });
}

function titleIndexAt(x: number, y: number, stage: HTMLElement | null): number | null {
  const hit = document.elementFromPoint(x, y);
  const button = hit?.closest("button[role='radio']");
  if (!button || !stage?.contains(button)) return null;
  const index = [...stage.querySelectorAll("button[role='radio']")].indexOf(button);
  return index >= 0 ? index : null;
}

const CENTER_Y = 0.5;

type Drag = {
  pointerId: number;
  lastPointer: number;
  startX: number;
  startY: number;
  moved: boolean;
  inside: boolean;
};

export function TitleRing({ projects, index, onChange }: Props) {
  const count = projects.length;
  const step = 360 / count;
  const resting = index == null ? -step / 2 : -index * step;
  const stageRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(resting);
  const committedRef = useRef<number | null>(index);
  const dragRef = useRef<Drag | null>(null);
  const cancelRef = useRef<() => void>(() => {});
  const animTargetRef = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  const reducedRef = useRef(false);
  const suppressClick = useRef(false);
  const [angle, setAngle] = useState(resting);
  const [dragging, setDragging] = useState(false);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  onChangeRef.current = onChange;

  const animateTo = (target: number) => {
    cancelRef.current();
    animTargetRef.current = target;
    if (reducedRef.current) {
      angleRef.current = target;
      setAngle(target);
      animTargetRef.current = null;
      return;
    }
    const from = angleRef.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 460);
      const eased = 1 - (1 - t) ** 3;
      const value = from + (target - from) * eased;
      angleRef.current = value;
      setAngle(value);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else if (animTargetRef.current === target) {
        animTargetRef.current = null;
      }
    };
    frame = requestAnimationFrame(tick);
    cancelRef.current = () => cancelAnimationFrame(frame);
  };

  useEffect(() => {
    committedRef.current = index;
    if (dragRef.current) return;
    const base = index == null ? -step / 2 : -index * step;
    const target = nearestAngle(angleRef.current, base);
    if (animTargetRef.current !== null && Math.abs(animTargetRef.current - target) < 1) return;
    if (Math.abs(angleRef.current - target) < 0.6) return;
    animateTo(target);
  }, [index, step]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reducedRef.current = motion.matches;
    };
    apply();
    motion.addEventListener("change", apply);
    return () => motion.removeEventListener("change", apply);
  }, []);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setBox({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => cancelRef.current(), []);

  const stepTo = (direction: 1 | -1) => {
    if (dragRef.current) return;
    const current = committedRef.current;
    const next =
      current == null ? (direction > 0 ? 0 : count - 1) : mod(current + direction, count);
    committedRef.current = next;
    onChangeRef.current(next);
  };

  useWheelStep(stageRef, stepTo);

  const pointerAngle = (event: React.PointerEvent) => {
    const el = stageRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height * CENTER_Y);
    return Math.atan2(dy, dx) - Math.PI / 2;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      lastPointer: pointerAngle(event),
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      inside: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.buttons === 0) {
      endGesture(event, false);
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const travel = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (!drag.moved) {
      if (travel < 6) return;
      drag.moved = true;
      cancelRef.current();
      animTargetRef.current = null;
      el.setPointerCapture(event.pointerId);
      drag.lastPointer = pointerAngle(event);
      setDragging(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height * CENTER_Y);
    const dist = Math.hypot(dx, dy);
    if (dist < 28) {
      drag.inside = true;
      return;
    }
    const current = Math.atan2(dy, dx) - Math.PI / 2;
    if (drag.inside) {
      drag.inside = false;
      drag.lastPointer = current;
      return;
    }
    let delta = current - drag.lastPointer;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    drag.lastPointer = current;
    angleRef.current += (delta * 180) / Math.PI;
    setAngle(angleRef.current);
  };

  const focusTitle = (next: number) => {
    requestAnimationFrame(() => {
      stageRef.current?.querySelectorAll<HTMLButtonElement>("button[role='radio']")[next]?.focus();
    });
  };

  const settleToNearest = () => {
    const snapped = indexFromAngle(angleRef.current, count);
    const target = nearestAngle(angleRef.current, -snapped * step);
    animateTo(target);
    if (snapped !== committedRef.current) {
      committedRef.current = snapped;
      onChangeRef.current(snapped);
    }
    focusTitle(snapped);
  };

  const endGesture = (event: React.PointerEvent, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    releaseClickSuppression(suppressClick);
    if (cancelled) {
      if (drag.moved) {
        const base = committedRef.current == null ? -step / 2 : -committedRef.current * step;
        animateTo(nearestAngle(angleRef.current, base));
      }
      return;
    }
    if (!drag.moved) {
      const picked = titleIndexAt(event.clientX, event.clientY, stageRef.current);
      if (picked != null) {
        onChangeRef.current(picked);
        focusTitle(picked);
      }
      return;
    }
    settleToNearest();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const direction =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (!direction && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : index == null
            ? direction > 0
              ? 0
              : count - 1
            : mod(index + direction, count);
    onChange(next);
    requestAnimationFrame(() => {
      const buttons = stageRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
      buttons?.[next]?.focus();
    });
  };

  const cx = (box?.w ?? 0) / 2;
  const cy = (box?.h ?? 0) * CENTER_Y;
  const radius = box ? Math.max(80, Math.min(box.w, box.h) * 0.28) : 0;

  return (
    <div
      ref={stageRef}
      className={dragging ? "ring-stage is-dragging" : "ring-stage"}
      data-dial="ring"
      role="radiogroup"
      aria-label="Projects"
      aria-describedby="ring-help"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => endGesture(event, false)}
      onPointerCancel={(event) => endGesture(event, true)}
      onKeyDown={onKeyDown}
    >
      {box ? (
      <>
      <svg
        className="ring-stroke"
        aria-hidden="true"
        width={radius * 2}
        height={radius * 2}
        viewBox="0 0 100 100"
        style={{ left: cx - radius, top: cy - radius, transform: `rotate(${angle}deg)` }}
      >
        <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.45" />
        {projects.map((project, i) => {
          const point = titlePoint(i * step, 49);
          return <circle key={project.slug} cx={50 + point.x} cy={50 + point.y} r="1.15" fill="currentColor" />;
        })}
      </svg>
      <span
        className="ring-notch"
        aria-hidden="true"
        style={{ left: cx - 14, top: cy + radius - 1 }}
      />
      {projects.map((project, i) => {
        const display = i * step + angle;
        const distance = angularDistance(display, 0);
        const proximity = index == null && !dragging ? 0 : Math.max(0, 1 - distance / 72);
        const point = titlePoint(display, radius + 40 + proximity * 16);
        const active = i === index && distance < 50;
        return (
          <button
            key={project.slug}
            type="button"
            role="radio"
            aria-checked={i === index}
            tabIndex={index == null ? (i === 0 ? 0 : -1) : i === index ? 0 : -1}
            className="ring-title"
            data-active={i === index ? "true" : "false"}
            style={{
              left: cx,
              top: cy,
              transform: `translate(-50%, -50%) translate(${point.x}px, ${point.y}px)`,
              fontSize: `${15 + proximity * 8}px`,
              fontWeight: proximity > 0.72 ? 600 : 500,
              color: proximity > 0.72 ? "var(--ink)" : "var(--muted)",
              opacity: 0.42 + proximity * 0.58,
              zIndex: active ? 2 : 1,
            }}
            onClick={() => {
              if (suppressClick.current) return;
              onChange(i);
            }}
          >
            {project.title}
          </button>
        );
      })}
      </>
      ) : null}
    </div>
  );
}
