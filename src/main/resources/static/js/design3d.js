import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/controls/OrbitControls.js";

const canvas = document.getElementById("design3dCanvas");
const status = document.getElementById("preview3dStatus");
const buildButton = document.getElementById("build3d");
const resetButton = document.getElementById("reset3d");
const categorySelect = document.getElementById("designCategory");
const levelsInput = document.getElementById("previewLevels");
const widthInput = document.getElementById("previewWidth");
const depthInput = document.getElementById("previewDepth");
const roofStyleInput = document.getElementById("roofStyle");
const facadeColorInput = document.getElementById("facadeColor");
const windowStyleInput = document.getElementById("windowStyle");

if (canvas && buildButton) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1727);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
  camera.position.set(18, 15, 22);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 2, 0);
  controls.maxPolarAngle = Math.PI * 0.48;

  scene.add(new THREE.HemisphereLight(0xddeeff, 0x344055, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(12, 22, 10);
  sun.castShadow = true;
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: 0x26374a, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(60, 60, 0x60758b, 0x405268);
  grid.position.y = -0.06;
  scene.add(grid);

  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  function material(color) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.05 });
  }

  function box(parent, w, h, d, x, y, z, color) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color));
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function clearModel() {
    while (modelGroup.children.length) {
      const item = modelGroup.children[0];
      modelGroup.remove(item);
      item.traverse?.(child => {
        child.geometry?.dispose();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material?.dispose();
      });
    }
  }

  function buildBuilding(w, d, levels) {
    const floorHeight = 2.2;
    const facadeHex = new THREE.Color(facadeColorInput?.value || "#d5e0e9").getHex();
    const roofStyle = roofStyleInput?.value || "flat";
    const classicWindows = windowStyleInput?.value === "classic";
    const glassColor = classicWindows ? 0x78a9c0 : 0x3d91ad;
    const frameColor = 0xe8eef3;
    const wallBase = 0.35;

    box(modelGroup, w + 0.5, 0.35, d + 0.5, 0, 0, 0, 0x8998a8);
    for (let floor = 0; floor < levels; floor++) {
      const y = wallBase + floor * floorHeight;
      box(modelGroup, w, floorHeight - 0.08, d, 0, y, 0, facadeHex);
      const count = Math.max(2, Math.floor(w / 2));
      const spacing = w / (count + 1);
      for (let i = 1; i <= count; i++) {
        const x = -w / 2 + spacing * i;
        const winY = y + 0.72;
        box(modelGroup, 0.92, 0.92, 0.08, x, winY, d / 2 + 0.045, glassColor);
        box(modelGroup, 0.92, 0.92, 0.08, x, winY, -d / 2 - 0.045, glassColor);
        if (classicWindows) {
          box(modelGroup, 0.08, 1.02, 0.1, x, winY - 0.05, d / 2 + 0.1, frameColor);
          box(modelGroup, 0.08, 1.02, 0.1, x, winY - 0.05, -d / 2 - 0.1, frameColor);
          box(modelGroup, 1.02, 0.07, 0.1, x, winY + 0.4, d / 2 + 0.1, frameColor);
          box(modelGroup, 1.02, 0.07, 0.1, x, winY + 0.4, -d / 2 - 0.1, frameColor);
        }
      }
      for (const side of [-1, 1]) {
        box(modelGroup, 0.08, 0.95, 1.05, side * (w / 2 + 0.045), y + 0.7, 0, glassColor);
      }
      if (floor > 0 && w >= 6) {
        box(modelGroup, Math.min(3.2, w * 0.55), 0.12, 0.85, 0, y + 0.08, d / 2 + 0.42, 0x9aaaba);
        box(modelGroup, Math.min(3.2, w * 0.55), 0.08, 0.08, 0, y + 1.0, d / 2 + 0.82, 0xe6edf2);
      }
    }

    box(modelGroup, 1.05, 1.9, 0.12, 0, wallBase, d / 2 + 0.08, 0x72513c);
    box(modelGroup, 0.08, 0.08, 0.04, 0.34, wallBase + 0.9, d / 2 + 0.16, 0xe6c66d);
    box(modelGroup, Math.min(3.2, w * 0.5), 0.16, 1.0, 0, 2.3, d / 2 + 0.48, 0x56d6bd);

    const roofY = wallBase + levels * floorHeight;
    if (roofStyle === "gable") {
      const slopeLength = Math.sqrt((d / 2) ** 2 + 0.9 ** 2);
      const angle = Math.atan2(0.9, d / 2);
      const leftRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.18, slopeLength), material(0x526579));
      leftRoof.position.set(0, roofY + 0.45, -d / 4);
      leftRoof.rotation.x = -angle;
      leftRoof.castShadow = true;
      modelGroup.add(leftRoof);
      const rightRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.18, slopeLength), material(0x526579));
      rightRoof.position.set(0, roofY + 0.45, d / 4);
      rightRoof.rotation.x = angle;
      rightRoof.castShadow = true;
      modelGroup.add(rightRoof);
    } else {
      box(modelGroup, w + 0.6, 0.24, d + 0.6, 0, roofY, 0, 0x718399);
    }
  }

  function buildBridge(w, d) {
    const span = Math.max(w * 2.8, 12);
    box(modelGroup, span, 0.55, d, 0, 4.2, 0, 0xb7c5d2);
    box(modelGroup, span, 0.12, 0.18, 0, 4.55, d / 2 - 0.12, 0x56d6bd);
    box(modelGroup, span, 0.12, 0.18, 0, 4.55, -d / 2 + 0.12, 0x56d6bd);
    box(modelGroup, 0.9, 4.2, d + 1, -span * 0.32, 0, 0, 0x8395a8);
    box(modelGroup, 0.9, 4.2, d + 1, span * 0.32, 0, 0, 0x8395a8);
    box(modelGroup, span + 3, 0.3, d + 2, 0, -0.3, 0, 0x53687b);
  }

  function buildRoad(w, d) {
    const roadLength = Math.max(d * 3.5, 16);
    box(modelGroup, w, 0.22, roadLength, 0, 0, 0, 0x596574);
    box(modelGroup, 0.14, 0.025, roadLength - 1, -w / 2 + 0.25, 0.23, 0, 0xf2f2dc);
    box(modelGroup, 0.14, 0.025, roadLength - 1, w / 2 - 0.25, 0.23, 0, 0xf2f2dc);
    for (let z = -roadLength / 2 + 1; z < roadLength / 2 - 1; z += 2.2) {
      box(modelGroup, 0.16, 0.03, 1.1, 0, 0.24, z, 0xf4d35e);
    }
    box(modelGroup, 0.5, 0.5, roadLength + 1, -w / 2 - 0.5, 0, 0, 0x6b8b72);
    box(modelGroup, 0.5, 0.5, roadLength + 1, w / 2 + 0.5, 0, 0, 0x6b8b72);
  }

  function buildInterior(w, d, levels) {
    box(modelGroup, w, 0.18, d, 0, 0, 0, 0xc6b99e);
    box(modelGroup, w, 2.6, 0.16, 0, 0, -d / 2, 0xe0e7ed);
    box(modelGroup, 0.16, 2.6, d, -w / 2, 0, 0, 0xe0e7ed);
    box(modelGroup, 3.2, 0.65, 1.2, -w * 0.18, 0.18, -d * 0.18, 0x6d8c9e);
    box(modelGroup, 1.1, 0.8, 1.1, w * 0.23, 0.18, d * 0.15, 0x8a725c);
    box(modelGroup, 1.5, 0.08, 0.7, w * 0.23, 0.98, d * 0.15, 0xd6c3a2);
    for (let i = 0; i < Math.min(levels, 3); i++) {
      box(modelGroup, 0.12, 2.4, 0.12, -w / 2 + 0.5 + i * 0.7, 0, d / 2 - 0.4, 0x56d6bd);
    }
  }

  function buildPreview() {
    clearModel();
    const width = Math.max(4, Math.min(20, Number(widthInput.value) || 8));
    const depth = Math.max(4, Math.min(20, Number(depthInput.value) || 8));
    const levels = Math.max(1, Math.min(12, Number(levelsInput.value) || 2));
    const category = categorySelect.value.toLowerCase();

    if (category === "bridge") buildBridge(width, depth);
    else if (category === "road") buildRoad(width, depth);
    else if (category === "interior") buildInterior(width, depth, levels);
    else buildBuilding(width, depth, levels);

    const maxSpan = Math.max(width, depth) * (category === "bridge" || category === "road" ? 3.5 : 1.5);
    camera.position.set(maxSpan * 1.1, Math.max(12, levels * 2.8), maxSpan * 1.4);
    controls.target.set(0, category === "bridge" ? 2.5 : levels * 0.8, 0);
    controls.update();
    status.textContent = "Concept preview updated. Shapes and proportions are illustrative only.";
  }

  function resize() {
    const width = canvas.clientWidth || 600;
    const height = canvas.clientHeight || 380;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function safeFilename(value) {
    return String(value || "kel-ai-design").trim().toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "kel-ai-design";
  }

  const pngButton = document.getElementById("download3dPng");
  pngButton?.addEventListener("click", () => {
    renderer.render(scene, camera);
    canvas.toBlob(blob => {
      if (!blob) {
        status.textContent = "Could not create the image. Please try again.";
        return;
      }
      const title = document.getElementById("projectTitle")?.value || categorySelect.value;
      downloadBlob(blob, safeFilename(title) + "-3d-concept.png");
      status.textContent = "3D preview image downloaded as PNG.";
    }, "image/png");
  });

  const jsonButton = document.getElementById("exportProjectJson");
  jsonButton?.addEventListener("click", () => {
    const title = document.getElementById("projectTitle")?.value.trim() || "Untitled concept";
    const resultText = document.getElementById("designResult")?.innerText || "";
    const exportData = {
      application: "KEL AI CONSTRUCTION DESIGN",
      exportType: "Early-stage conceptual design brief",
      exportedAt: new Date().toISOString(),
      project: {
        title,
        projectCategory: document.getElementById("category")?.value || categorySelect.value,
        location: document.getElementById("location")?.value.trim() || "",
        projectBrief: document.getElementById("brief")?.value.trim() || "",
        aiDesignCategory: categorySelect.value,
        aiPrompt: document.getElementById("designPrompt")?.value.trim() || "",
        aiConceptBrief: resultText
      },
      conceptual3DPreview: {
        category: categorySelect.value,
        levels: Number(levelsInput.value),
        width: Number(widthInput.value),
        depth: Number(depthInput.value),
        roofStyle: roofStyleInput?.value || "flat",
        facadeColor: facadeColorInput?.value || "#d5e0e9",
        windowStyle: windowStyleInput?.value || "modern",
        note: "Illustrative massing preview only. Not a CAD/BIM model, engineering drawing, or construction specification."
      },
      professionalReviewRequired: true
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    downloadBlob(blob, safeFilename(title) + "-project-details.json");
    status.textContent = "Project details exported as JSON.";
  });

  buildButton.addEventListener("click", buildPreview);
  resetButton.addEventListener("click", () => {
    camera.position.set(18, 15, 22);
    controls.target.set(0, 2, 0);
    controls.update();
  });
  categorySelect.addEventListener("change", buildPreview);
  [roofStyleInput, facadeColorInput, windowStyleInput].forEach(input => input?.addEventListener("change", buildPreview));
  window.addEventListener("resize", resize);
  resize();
  buildPreview();

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
