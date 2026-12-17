/** Angle 0 sits at the bottom of the ring and increases clockwise. */

export function mod(value: number, count: number): number {
  return ((value % count) + count) % count;
}

export function indexFromAngle(angle: number, count: number): number {
  const step = 360 / count;
  return mod(Math.round(-angle / step), count);
}

/** `base` shifted by whole turns so it sits nearest to `from`. */
export function nearestAngle(from: number, base: number): number {
  const turns = Math.round((from - base) / 360);
  return base + turns * 360;
}

export function angularDistance(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

export function titlePoint(displayAngle: number, radius: number): { x: number; y: number } {
  const rad = ((displayAngle + 90) * Math.PI) / 180;
  return { x: Math.cos(rad) * radius, y: Math.sin(rad) * radius };
}
