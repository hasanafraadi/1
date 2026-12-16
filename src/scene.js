import * as THREE from "three";
import { chapters, projects } from "./content.js";
import { makePanel } from "./panels.js";
import { FOV, FRAME, frameSpots, samplePath } from "./path.js";

const GROUND = 0x101614;
const ACCENT = 0xd7f25a;

export function mountScene(canvas, { getProgress, onLost }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(GROUND, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GROUND);
  scene.fog = new THREE.Fog(GROUND, 11, 32);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 90);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 80),
    new THREE.MeshBasicMaterial({ color: 0x0c1310 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -18);
  scene.add(floor);

  const seamMaterial = new THREE.MeshBasicMaterial({ color: 0x1a2620 });
  for (let i = 0; i < 4; i += 1) {
    const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 70), seamMaterial);
    seam.rotation.x = -Math.PI / 2;
    seam.position.set(0.55 + i * 0.62, 0.012, -16);
    scene.add(seam);
  }

  const stations = chapters.filter((chapter) => chapter.projectId).map((chapter) => chapter.at);
  const posters = projects.map((project, index) => {
    const spot = frameSpots[index];
    const painting = makePanel(project.panel);
    const texture = new THREE.CanvasTexture(painting);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const group = new THREE.Group();
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(FRAME.w, FRAME.h),
      new THREE.MeshBasicMaterial({ map: texture }),
    );
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(FRAME.w + 0.14, FRAME.h + 0.14, 0.07),
      new THREE.MeshBasicMaterial({ color: 0x24302a }),
    );
    shell.position.z = -0.05;

    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, FRAME.h, 0.02),
      new THREE.MeshBasicMaterial({ color: ACCENT }),
    );
    mark.position.set(-(FRAME.w / 2) - 0.01, 0, 0.03);

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(FRAME.w + 0.36, 0.05, 0.4),
      new THREE.MeshBasicMaterial({ color: 0x18211c }),
    );
    plinth.position.set(0, -(FRAME.h / 2) - 0.04, 0.04);

    group.add(shell, face, mark, plinth);
    group.position.set(spot.x, FRAME.h / 2 + 0.08, spot.z);
    group.rotation.y = -0.22;
    scene.add(group);
    return mark;
  });

  function resize() {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  let running = true;
  let raf = 0;
  let current = getProgress();

  function frame() {
    if (!running) return;
    const target = getProgress();
    current += (target - current) * 0.16;
    if (Math.abs(target - current) < 0.0004) current = target;

    const { pos, look } = samplePath(current);
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);

    posters.forEach((mark, index) => {
      const influence = Math.max(0, 1 - Math.abs(current - stations[index]) / 0.11);
      mark.scale.y = 0.08 + influence * 0.92;
    });

    renderer.render(scene, camera);
    canvas.dataset.camera = pos.map((value) => value.toFixed(2)).join(",");
    canvas.dataset.cameraProgress = current.toFixed(4);
    raf = requestAnimationFrame(frame);
  }

  function onContextLost(event) {
    event.preventDefault();
    running = false;
    cancelAnimationFrame(raf);
    onLost?.();
  }

  resize();
  frame();
  window.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", onContextLost);

  return {
    resize,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((object) => {
        if (object.geometry && !geometries.has(object.geometry)) {
          geometries.add(object.geometry);
          object.geometry.dispose();
        }
        const list = object.material ? [].concat(object.material) : [];
        list.forEach((material) => {
          if (materials.has(material)) return;
          materials.add(material);
          material.map?.dispose();
          material.dispose();
        });
      });
      renderer.dispose();
    },
  };
}
