import type * as THREE from 'three';
import { createAwards } from './awards';
import type { DeskObjectId } from '@data/desk-stories';

type ThreeNS = typeof THREE;

export interface BuiltDeskObject {
  id: DeskObjectId;
  root: THREE.Group;
  radius: number;
  baseScale: number;
  // Optional animated sub-parts for story-specific interactions
  parts?: {
    posScreenPivot?: THREE.Group;
    awardLid?: THREE.Group;
    hkustCoverPivot?: THREE.Group;
    cloudLayers?: THREE.Group[];
    processorLed?: THREE.MeshStandardMaterial;
    processorLabelMesh?: THREE.Mesh;
  };
}

function makeCanvasTexture(
  T: ThreeNS,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  draw(ctx, width, height);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildAllDeskObjects(T: ThreeNS): Record<DeskObjectId, BuiltDeskObject> {
  const matSlate = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.18 });
  const matDarkHousing = new T.MeshStandardMaterial({ color: 0x111827, roughness: 0.38, metalness: 0.22 });
  const matBrass = new T.MeshStandardMaterial({ color: 0xcfa45a, roughness: 0.26, metalness: 0.82 });
  const matBlueAccent = new T.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.25 });
  const matEmerald = new T.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.15 });
  const matPaper = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82, metalness: 0.02 });
  const matSilver = new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.78 });

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    name = '',
    castShadow = true
  ) => {
    const m = new T.Mesh(geo, mat);
    if (name) m.name = name;
    m.position.set(x, y, z);
    m.castShadow = castShadow && !(geo instanceof T.PlaneGeometry);
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // 1. CRYSTAL TROPHY & NAVY PRESENTATION CASE (calls createAwards(THREE) once!)
  const awardsRoot = new T.Group();
  awardsRoot.name = 'obj-awards';
  const { trophy, awardCase, lid } = createAwards(T);
  trophy.scale.setScalar(0.56);
  trophy.position.set(-0.48, 0, 0.26);
  trophy.rotation.y = 0.18;

  awardCase.scale.setScalar(0.48);
  awardCase.position.set(0.58, 0, -0.18);
  awardCase.rotation.y = -0.22;

  awardsRoot.add(trophy);
  awardsRoot.add(awardCase);

  // 2. MINIATURE POS TERMINAL (adjustable pivoting display, keypad, receipt printer)
  const posRoot = new T.Group();
  posRoot.name = 'obj-pos';
  // Base chassis
  addMesh(posRoot, new T.BoxGeometry(1.18, 0.16, 1.38), matSlate, 0, 0.08, 0, 'pos-base');
  addMesh(posRoot, new T.BoxGeometry(1.22, 0.03, 1.42), matBrass, 0, 0.015, 0, 'pos-trim', false);
  // Sloped keypad deck + instanced keys (12 keys in 1 draw call!)
  const keyGeo = new T.BoxGeometry(0.14, 0.04, 0.11);
  const keys = new T.InstancedMesh(keyGeo, matSilver, 12);
  keys.castShadow = false;
  const dummy = new T.Object3D();
  let ki = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      dummy.position.set(-0.24 + c * 0.24, 0.18, 0.14 + r * 0.15);
      dummy.updateMatrix();
      keys.setMatrixAt(ki++, dummy.matrix);
    }
  }
  posRoot.add(keys);

  // Receipt printer module + paper strip on the side/rear
  addMesh(posRoot, new T.BoxGeometry(0.46, 0.28, 0.42), matDarkHousing, 0.34, 0.3, -0.44, 'pos-printer');
  addMesh(posRoot, new T.BoxGeometry(0.32, 0.22, 0.02), matPaper, 0.34, 0.52, -0.42, 'pos-receipt');

  // Adjustable display hinge & pivoting screen
  addMesh(posRoot, new T.CylinderGeometry(0.06, 0.07, 0.42, 16), matBrass, -0.12, 0.36, -0.34, 'pos-stand');
  const posScreenPivot = new T.Group();
  posScreenPivot.name = 'pos-screen-pivot';
  posScreenPivot.position.set(-0.12, 0.58, -0.34);
  posScreenPivot.rotation.x = -0.25;
  posRoot.add(posScreenPivot);

  addMesh(posScreenPivot, new T.BoxGeometry(0.96, 0.62, 0.06), matDarkHousing, 0, 0.28, 0, 'pos-screen-body');
  const posScreenTex = makeCanvasTexture(T, 256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(10, 10, w - 20, 26);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('ACT POS TERMINAL · READY', 18, 28);
    ctx.fillStyle = '#5eead4';
    ctx.font = '11px monospace';
    ctx.fillText('HW: DISPLAY + PRINTER OK', 18, 64);
    ctx.fillText('SW: POS CONFIG VERIFIED', 18, 86);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('JULY 2024 · GIZA, EGYPT', 18, 128);
  });
  const screenMat = new T.MeshStandardMaterial({
    map: posScreenTex || undefined,
    color: posScreenTex ? 0xffffff : 0x1d4ed8,
    roughness: 0.15,
    metalness: 0.05,
    emissive: 0x0b2545,
    emissiveIntensity: 0.35,
  });
  addMesh(posScreenPivot, new T.PlaneGeometry(0.86, 0.52), screenMat, 0, 0.28, 0.033, 'pos-screen-face');

  // 3. PROCESSOR (PCB substrate, instanced fine gold contacts, heat spreader, Batch 1 vs 64 state)
  const procRoot = new T.Group();
  procRoot.name = 'obj-processor';
  // PCB substrate
  addMesh(procRoot, new T.BoxGeometry(1.36, 0.09, 1.36), new T.MeshStandardMaterial({ color: 0x0f3d3e, roughness: 0.42, metalness: 0.2 }), 0, 0.08, 0, 'cpu-pcb');
  // Fine gold contact pads around perimeter (instanced = 1 draw call!)
  const pinGeo = new T.BoxGeometry(0.05, 0.04, 0.08);
  const pinCount = 44;
  const pins = new T.InstancedMesh(pinGeo, matBrass, pinCount);
  pins.castShadow = false;
  let pi = 0;
  for (let i = 0; i < 11; i++) {
    const offset = -0.5 + i * 0.1;
    // Front edge
    dummy.position.set(offset, 0.05, 0.65);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
    // Back edge
    dummy.position.set(offset, 0.05, -0.65);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
    // Left edge
    dummy.position.set(-0.65, 0.05, offset);
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
    // Right edge
    dummy.position.set(0.65, 0.05, offset);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
  }
  dummy.rotation.set(0, 0, 0);
  procRoot.add(pins);

  // Integrated Heat Spreader (IHS)
  addMesh(procRoot, new T.BoxGeometry(0.96, 0.14, 0.96), matSilver, 0, 0.19, 0, 'cpu-ihs');
  addMesh(procRoot, new T.BoxGeometry(1.0, 0.02, 1.0), matBlueAccent, 0, 0.13, 0, 'cpu-collar', false);

  const procLedMat = new T.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x2563eb,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  addMesh(procRoot, new T.BoxGeometry(0.16, 0.03, 0.06), procLedMat, 0.34, 0.27, 0.36, 'cpu-led', false);

  const procTex = makeCanvasTexture(T, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#102a43';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('DISTILBERT', 28, 66);
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('INT8 · 96-CORE', 28, 102);
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('B1:  5.04x', 28, 162);
    ctx.fillStyle = '#b45309';
    ctx.fillText('B64: 0.86x', 28, 204);
  });
  const procLabelMat = new T.MeshStandardMaterial({
    map: procTex || undefined,
    roughness: 0.28,
    metalness: 0.55,
  });
  const procLabelMesh = addMesh(procRoot, new T.PlaneGeometry(0.84, 0.84), procLabelMat, 0, 0.265, 0, 'cpu-top-label');
  procLabelMesh.rotation.x = -Math.PI / 2;

  // 4. DATA NOTEBOOK (DEPI Data Scientist Track)
  const depiRoot = new T.Group();
  depiRoot.name = 'obj-depi-notebook';
  addMesh(depiRoot, new T.BoxGeometry(1.12, 0.16, 1.42), new T.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.65 }), 0, 0.08, 0, 'depi-cover');
  addMesh(depiRoot, new T.BoxGeometry(1.06, 0.12, 1.36), matPaper, 0.02, 0.08, 0, 'depi-pages');
  addMesh(depiRoot, new T.BoxGeometry(0.08, 0.17, 1.43), matBrass, -0.53, 0.085, 0, 'depi-spine');
  const depiTex = makeCanvasTexture(T, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(207, 164, 90, 0.65)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('DATA SCIENCE', 32, 95);
    ctx.font = '16px monospace';
    ctx.fillStyle = '#93c5fd';
    ctx.fillText('DEPI · MCIT', 32, 132);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px monospace';
    ctx.fillText('Python · SQL', 32, 200);
    ctx.fillText('Forecasting & ML', 32, 226);
    ctx.fillText('Completed May 2025', 32, 268);
  });
  const depiFace = addMesh(
    depiRoot,
    new T.PlaneGeometry(1.0, 1.32),
    new T.MeshStandardMaterial({ map: depiTex || undefined, roughness: 0.55 }),
    0.04,
    0.165,
    0,
    'depi-top'
  );
  depiFace.rotation.x = -Math.PI / 2;

  // 5. FOLDED GREEN REPORT (CIB Green Leap Programme)
  const cibRoot = new T.Group();
  cibRoot.name = 'obj-cib-report';
  addMesh(cibRoot, new T.BoxGeometry(1.18, 0.08, 1.46), matEmerald, 0, 0.04, 0, 'cib-folder-base');
  addMesh(cibRoot, new T.BoxGeometry(1.08, 0.05, 1.36), matPaper, 0.03, 0.075, 0, 'cib-sheet');
  const flap = addMesh(cibRoot, new T.BoxGeometry(0.95, 0.025, 1.44), new T.MeshStandardMaterial({ color: 0x115e59, roughness: 0.5 }), -0.1, 0.115, 0, 'cib-flap');
  flap.rotation.z = 0.04;
  const cibTex = makeCanvasTexture(T, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#115e59';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(24, 34, 60, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('THE GREEN', 24, 96);
    ctx.fillText('LEAP', 24, 128);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#ccfbf1';
    ctx.fillText('ESG METRICS &', 24, 186);
    ctx.fillText('DIGITAL STRATEGY', 24, 210);
    ctx.fillStyle = '#99f6e4';
    ctx.fillText('CIB · SEP 2025', 24, 272);
  });
  const cibLabel = addMesh(
    cibRoot,
    new T.PlaneGeometry(0.9, 1.36),
    new T.MeshStandardMaterial({ map: cibTex || undefined, roughness: 0.5 }),
    -0.1,
    0.132,
    0,
    'cib-top-label'
  );
  cibLabel.rotation.x = -Math.PI / 2;

  // 6. TRAVEL NOTEBOOK (HKUST(GZ) Summer School — opens to two readable course pages!)
  const hkustRoot = new T.Group();
  hkustRoot.name = 'obj-hkust-notebook';
  const hkustCoverMat = new T.MeshStandardMaterial({ color: 0x172554, roughness: 0.58, metalness: 0.08 });
  // Base back cover + right page
  addMesh(hkustRoot, new T.BoxGeometry(1.18, 0.08, 1.48), hkustCoverMat, 0, 0.04, 0, 'hkust-back');
  const rightPageTex = makeCanvasTexture(T, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(18, 22, w - 36, 4);
    ctx.fillStyle = '#102a43';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('Theories in', 20, 66);
    ctx.fillText('Data Science', 20, 90);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText('• Algorithmic stability', 20, 142);
    ctx.fillText('• Generalization bounds', 20, 168);
    ctx.fillText('• Statistical learning', 20, 194);
    ctx.fillStyle = '#0f766e';
    ctx.fillText('HKUST(GZ) · 2026', 20, 276);
  });
  const rightPage = addMesh(
    hkustRoot,
    new T.PlaneGeometry(1.06, 1.36),
    new T.MeshStandardMaterial({ map: rightPageTex || undefined, roughness: 0.8 }),
    0.03,
    0.084,
    0,
    'hkust-right-page'
  );
  rightPage.rotation.x = -Math.PI / 2;

  // Hinged front cover with inside left page ("Machine Learning Systems")
  const hkustCoverPivot = new T.Group();
  hkustCoverPivot.name = 'hkust-cover-pivot';
  hkustCoverPivot.position.set(-0.58, 0.085, 0);
  hkustCoverPivot.rotation.z = 0.06; // Slightly closed at rest, opens to ~2.75 rad on toggle!
  hkustRoot.add(hkustCoverPivot);

  addMesh(hkustCoverPivot, new T.BoxGeometry(1.16, 0.035, 1.46), hkustCoverMat, 0.58, 0.02, 0, 'hkust-front-cover');
  const frontTex = makeCanvasTexture(T, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cfa45a';
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('GUANGZHOU', 28, 92);
    ctx.fillText('SUMMER 2026', 28, 124);
    ctx.font = '13px monospace';
    ctx.fillStyle = '#93c5fd';
    ctx.fillText('Host: HKUST(GZ)', 28, 192);
    ctx.fillText('Sponsor: SUTECH', 28, 218);
    ctx.fillStyle = '#cfa45a';
    ctx.fillText('Click Open to Read', 28, 274);
  });
  const frontFace = addMesh(
    hkustCoverPivot,
    new T.PlaneGeometry(1.06, 1.36),
    new T.MeshStandardMaterial({ map: frontTex || undefined, roughness: 0.5 }),
    0.58,
    0.041,
    0,
    'hkust-front-label'
  );
  frontFace.rotation.x = -Math.PI / 2;

  const leftPageTex = makeCanvasTexture(T, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(18, 22, w - 36, 4);
    ctx.fillStyle = '#102a43';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('Machine Learning', 20, 66);
    ctx.fillText('Systems', 20, 90);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText('• Distributed training', 20, 142);
    ctx.fillText('• Parallel computing', 20, 168);
    ctx.fillText('• Model serving', 20, 194);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('Guangzhou · 7 Weeks', 20, 276);
  });
  const leftPage = addMesh(
    hkustCoverPivot,
    new T.PlaneGeometry(1.06, 1.36),
    new T.MeshStandardMaterial({ map: leftPageTex || undefined, roughness: 0.8 }),
    0.58,
    -0.002,
    0,
    'hkust-left-page'
  );
  leftPage.rotation.x = Math.PI / 2;

  // 7. STACK OF REPOSITORY LAYERS (CloudPilot — expandable/reassemblable layers!)
  const cpRoot = new T.Group();
  cpRoot.name = 'obj-cloudpilot-layers';
  const layerSpecs = [
    { label: 'INFRASTRUCTURE (IaC)', color: 0x0f766e, y: 0.08 },
    { label: 'CONTAINERS (DOCKER)', color: 0x1d4ed8, y: 0.25 },
    { label: 'APPLICATION CODE', color: 0x334155, y: 0.42 },
    { label: 'CIR + GROUNDINGGATE', color: 0xcfa45a, y: 0.59 },
  ];
  const cloudLayers: THREE.Group[] = [];
  layerSpecs.forEach((spec, idx) => {
    const lg = new T.Group();
    lg.name = `cp-layer-${idx}`;
    lg.position.set(0, spec.y, 0);
    const lMat = new T.MeshPhysicalMaterial({
      color: spec.color,
      roughness: 0.25,
      metalness: idx === 3 ? 0.55 : 0.15,
      clearcoat: 0.65,
      transparent: idx < 3,
      opacity: idx < 3 ? 0.92 : 1,
    });
    addMesh(lg, new T.BoxGeometry(1.26, 0.12, 1.06), lMat, 0, 0, 0, `cp-slab-${idx}`);
    const lTex = makeCanvasTexture(T, 256, 192, (ctx, w, h) => {
      ctx.fillStyle = idx === 3 ? '#102a43' : '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = idx === 3 ? '#f8fafc' : '#102a43';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(spec.label, w / 2, h / 2 + 6);
    });
    const lTop = addMesh(
      lg,
      new T.PlaneGeometry(1.12, 0.92),
      new T.MeshBasicMaterial({ map: lTex || undefined, transparent: true, opacity: 0.92 }),
      0,
      0.063,
      0
    );
    lTop.rotation.x = -Math.PI / 2;
    cpRoot.add(lg);
    cloudLayers.push(lg);
  });

  return {
    awards: { id: 'awards', root: awardsRoot, radius: 1.08, baseScale: 1, parts: { awardLid: lid } },
    pos: { id: 'pos', root: posRoot, radius: 0.92, baseScale: 1, parts: { posScreenPivot } },
    processor: {
      id: 'processor',
      root: procRoot,
      radius: 0.92,
      baseScale: 1,
      parts: { processorLed: procLedMat, processorLabelMesh: procLabelMesh },
    },
    'depi-notebook': { id: 'depi-notebook', root: depiRoot, radius: 0.9, baseScale: 1 },
    'cib-report': { id: 'cib-report', root: cibRoot, radius: 0.9, baseScale: 1 },
    'hkust-notebook': {
      id: 'hkust-notebook',
      root: hkustRoot,
      radius: 0.95,
      baseScale: 1,
      parts: { hkustCoverPivot },
    },
    'cloudpilot-layers': {
      id: 'cloudpilot-layers',
      root: cpRoot,
      radius: 0.92,
      baseScale: 1,
      parts: { cloudLayers },
    },
  };
}
