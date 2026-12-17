import { useEffect, useRef, type RefObject } from "react";

/** One step per ~90px of wheel travel. Pinch-zoom (ctrl) is left alone. */
export function useWheelStep(
  ref: RefObject<HTMLElement | null>,
  onStep: (direction: 1 | -1) => void,
) {
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let accum = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const dominant =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      let delta = dominant;
      if (event.deltaMode === 1) delta *= 16;
      if (event.deltaMode === 2) delta *= window.innerHeight;
      accum += delta;
      const threshold = 90;
      while (accum >= threshold) {
        accum -= threshold;
        onStepRef.current(1);
      }
      while (accum <= -threshold) {
        accum += threshold;
        onStepRef.current(-1);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [ref]);
}
