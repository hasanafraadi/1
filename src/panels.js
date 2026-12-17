// Original poster plates for the three placeholder projects.
// Drawn here so the scene does not depend on stock images.

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function ferry(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#071f28");
  sky.addColorStop(0.42, "#0d5564");
  sky.addColorStop(0.62, "#14788a");
  sky.addColorStop(1, "#062028");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const moon = ctx.createRadialGradient(w * 0.72, h * 0.58, 10, w * 0.72, h * 0.58, w * 0.48);
  moon.addColorStop(0, "rgba(232, 244, 236, 0.55)");
  moon.addColorStop(0.35, "rgba(186, 220, 206, 0.18)");
  moon.addColorStop(1, "rgba(186, 220, 206, 0)");
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(214, 236, 228, 0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const y = h * (0.66 + i * 0.055);
    ctx.globalAlpha = 0.35 + i * 0.08;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, y);
    ctx.bezierCurveTo(w * 0.3, y - 18 - i * 6, w * 0.62, y + 22, w * 0.94, y - 8);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#08343c";
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.78);
  ctx.lineTo(w * 0.78, h * 0.74);
  ctx.lineTo(w * 0.7, h * 0.84);
  ctx.lineTo(w * 0.24, h * 0.86);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e7b56a";
  ctx.fillRect(w * 0.46, h * 0.755, w * 0.08, h * 0.045);

  ctx.fillStyle = "rgba(4, 18, 24, 0.78)";
  roundRect(ctx, w * 0.1, h * 0.1, w * 0.46, h * 0.3, 22);
  ctx.fill();

  const rows = [0.78, 0.46, 0.62, 0.34];
  rows.forEach((length, i) => {
    ctx.fillStyle = i === 0 ? "#f4f7f2" : "rgba(244, 247, 242, 0.42)";
    ctx.fillRect(w * 0.15, h * (0.15 + i * 0.055), w * 0.34 * length, i === 0 ? 12 : 8);
  });
}

function kiln(ctx, w, h) {
  ctx.fillStyle = "#241915";
  ctx.fillRect(0, 0, w, h);

  const heat = ctx.createRadialGradient(w * 0.56, h * 0.46, 20, w * 0.52, h * 0.5, w * 0.72);
  heat.addColorStop(0, "#f6e0c8");
  heat.addColorStop(0.18, "#f0a36a");
  heat.addColorStop(0.4, "#c45132");
  heat.addColorStop(0.68, "#6a2d28");
  heat.addColorStop(1, "rgba(36, 25, 21, 0)");
  ctx.fillStyle = heat;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(246, 224, 200, 0.45)";
  ctx.lineWidth = 3;
  for (let i = 1; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(w * 0.56, h * 0.46, 80 * i, 96 * i, -0.35, 0.4, Math.PI * 1.45);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(28, 16, 14, 0.82)";
  roundRect(ctx, w * 0.1, h * 0.7, w * 0.34, h * 0.18, 16);
  ctx.fill();

  ctx.strokeStyle = "#f0c9a4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.82);
  ctx.lineTo(w * 0.2, h * 0.78);
  ctx.lineTo(w * 0.26, h * 0.8);
  ctx.lineTo(w * 0.32, h * 0.74);
  ctx.lineTo(w * 0.38, h * 0.76);
  ctx.stroke();
}

function lane(ctx, w, h) {
  ctx.fillStyle = "#f3ead8";
  ctx.fillRect(0, 0, w, h);

  const shade = ctx.createLinearGradient(0, 0, w, h);
  shade.addColorStop(0, "rgba(70, 48, 28, 0.05)");
  shade.addColorStop(0.5, "rgba(70, 48, 28, 0)");
  shade.addColorStop(1, "rgba(70, 48, 28, 0.14)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  const lengths = [0.66, 0.42, 0.58, 0.36, 0.5, 0.74, 0.4];
  lengths.forEach((length, i) => {
    const y = h * 0.16 + i * h * 0.085;
    ctx.fillStyle = "#241c16";
    ctx.globalAlpha = i === 4 ? 1 : 0.78;
    ctx.fillRect(w * 0.14, y, w * 0.48 * length, 11);
    ctx.globalAlpha = 0.28;
    ctx.fillRect(w * 0.7, y + 1, w * 0.14, 8);
  });
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "#8d3b32";
  ctx.lineWidth = 7;
  ctx.strokeRect(w * 0.68, h * 0.74, w * 0.16, w * 0.16);
  ctx.fillStyle = "#8d3b32";
  ctx.fillRect(w * 0.725, h * 0.785, w * 0.07, 9);
}

const painters = { ferry, kiln, lane };

export function makePanel(kind) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1365;
  const ctx = canvas.getContext("2d");
  (painters[kind] ?? ferry)(ctx, canvas.width, canvas.height);
  return canvas;
}
