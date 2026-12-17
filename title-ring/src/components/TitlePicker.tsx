import { useRef, useState } from "react";
import type { Project } from "../data";
import { mod } from "../ring-math";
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

/** Narrow-screen fallback: the same titles in a column, turned by drag, wheel, or tap. */
export function TitlePicker({ projects, index, onChange }: Props) {
  const count = projects.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startY: number; lastY: number } | null>(null);
  const indexRef = useRef<number | null>(index);
  const suppressClick = useRef(false);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  indexRef.current = index;

  const stepTo = (direction: 1 | -1) => {
    const current = indexRef.current;
    const next =
      current == null ? (direction > 0 ? 0 : count - 1) : mod(current + direction, count);
    indexRef.current = next;
    onChange(next);
  };

  useWheelStep(stageRef, stepTo);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startY: event.clientY, lastY: event.clientY };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.buttons === 0) {
      endGesture(event, false);
      return;
    }
    const dy = event.clientY - drag.startY;
    drag.lastY = event.clientY;
    setOffset(dy);
    if (Math.abs(dy) >= 6) setDragging(true);
  };

  const focusTitle = (next: number) => {
    requestAnimationFrame(() => {
      stageRef.current?.querySelectorAll<HTMLButtonElement>("button[role='radio']")[next]?.focus();
    });
  };

  const endGesture = (event: React.PointerEvent, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const dy = drag.lastY - drag.startY;
    setDragging(false);
    setOffset(0);
    releaseClickSuppression(suppressClick);
    if (cancelled || Math.abs(dy) > 6) {
      if (!cancelled && dy <= -36) stepTo(1);
      else if (!cancelled && dy >= 36) stepTo(-1);
      if (!cancelled && Math.abs(dy) >= 36 && indexRef.current != null) focusTitle(indexRef.current);
      return;
    }
    const picked = titleIndexAt(event.clientX, event.clientY, stageRef.current);
    if (picked != null) {
      onChange(picked);
      focusTitle(picked);
    }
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

  const anchor = index ?? 0;

  return (
    <div
      ref={stageRef}
      className={dragging ? "picker is-dragging" : "picker"}
      data-dial="picker"
      role="radiogroup"
      aria-label="Projects"
      aria-describedby="ring-help"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => endGesture(event, false)}
      onPointerCancel={(event) => endGesture(event, true)}
      onKeyDown={onKeyDown}
    >
      <span className="picker-notch" aria-hidden="true" />
      {projects.map((project, i) => {
        const delta = mod(i - anchor, count);
        const signed = delta === 0 ? 0 : delta <= count / 2 ? delta : delta - count;
        const active = index === i;
        const gap = index == null ? 36 : 0;
        return (
          <button
            key={project.slug}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={index == null ? (i === 0 ? 0 : -1) : active ? 0 : -1}
            className="picker-title"
            data-active={active ? "true" : "false"}
            style={{
              transform: `translateY(calc(-50% + ${signed * 72 + gap + offset}px))`,
              fontSize: active ? "2rem" : "1.05rem",
              fontWeight: active ? 600 : 500,
              color: active ? "var(--ink)" : "var(--muted)",
              opacity: active ? 1 : 0.45,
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
    </div>
  );
}
