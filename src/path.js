// Camera path for the still room. Scroll progress eases between holds
// so each poster can be read before the camera moves on.

export const FOV = 36;
export const FRAME = { w: 2.05, h: 2.7 };

export const frameSpots = [
  { x: 1.85, z: -2.6 },
  { x: 1.55, z: -11.2 },
  { x: 1.95, z: -19.6 },
];

const opening = {
  pos: [-0.2, 1.62, 5.6],
  look: [0.05, 1.38, -1.2],
};

const ferry = {
  pos: [-0.7, 1.5, 1.85],
  look: [0.62, 1.4, -2.6],
};

const kiln = {
  pos: [-0.8, 1.5, -6.75],
  look: [0.35, 1.38, -11.2],
};

const lane = {
  pos: [-0.6, 1.5, -15.15],
  look: [0.7, 1.4, -19.6],
};

const index = {
  pos: [0.2, 1.95, -25.2],
  look: [0.6, 1.2, -34],
};

const note = {
  pos: [-0.3, 1.58, -28.4],
  look: [0.4, 1.28, -37],
};

export const keys = [
  { t: 0, ...opening },
  { t: 0.1, ...opening },
  { t: 0.24, ...ferry },
  { t: 0.34, ...ferry },
  { t: 0.48, ...kiln },
  { t: 0.58, ...kiln },
  { t: 0.72, ...lane },
  { t: 0.8, ...lane },
  { t: 0.88, ...index },
  { t: 0.94, ...index },
  { t: 0.975, ...note },
  { t: 1, ...note },
];

function smooth(t) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export function samplePath(progress) {
  const t = Math.min(1, Math.max(0, progress));
  let index = 0;
  while (index < keys.length - 2 && t > keys[index + 1].t) index += 1;
  const from = keys[index];
  const to = keys[index + 1];
  const span = Math.max(0.0001, to.t - from.t);
  return {
    pos: from.pos.map((value, axis) => value + (to.pos[axis] - value) * smooth((t - from.t) / span)),
    look: from.look.map((value, axis) => value + (to.look[axis] - value) * smooth((t - from.t) / span)),
  };
}
