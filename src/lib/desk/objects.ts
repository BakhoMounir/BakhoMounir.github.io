import type * as THREE from 'three';
import { createAwards } from './awards';
import type { DeskObjectId } from '@data/desk-stories';

type ThreeNS = typeof THREE;

export interface BuiltDeskObject {
  id: DeskObjectId;
  root: THREE.Group;
  radius: number;
  baseScale: number;
  parts?: {
    laptopLid?: THREE.Group;
    awardLid?: THREE.Group;
    hkustCoverPivot?: THREE.Group;
    cloudLayers?: THREE.Group[];
    processorLed?: THREE.MeshStandardMaterial;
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

export function buildAllDeskObjects(
  T: ThreeNS,
  laptopRoot: THREE.Group,
  laptopLid: THREE.Group
): Record<DeskObjectId, BuiltDeskObject> {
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
  trophy.scale.setScalar(0.5);
  trophy.position.set(-0.42, 0, 0.24);
  trophy.rotation.y = 0.2;

  awardCase.scale.setScalar(0.44);
  awardCase.position.set(0.5, 0, -0.16);
  awardCase.rotation.y = -0.22;

  awardsRoot.add(trophy);
  awardsRoot.add(awardCase);

  // 2. PROCESSOR (PCB substrate, instanced gold contacts, heat spreader, Batch 1 vs 64)
  const procRoot = new T.Group();
  procRoot.name = 'obj-processor';
  addMesh(
    procRoot,
    new T.BoxGeometry(1.18, 0.08, 1.18),
    new T.MeshStandardMaterial({ color: 0x0f3d3e, roughness: 0.42, metalness: 0.2 }),
    0,
    0.06,
    0,
    'cpu-pcb'
  );
  const pinGeo = new T.BoxGeometry(0.045, 0.035, 0.07);
  const pins = new T.InstancedMesh(pinGeo, matBrass, 36);
  pins.castShadow = false;
  const dummy = new T.Object3D();
  let pi = 0;
  for (let i = 0; i < 9; i++) {
    const offset = -0.4 + i * 0.1;
    dummy.position.set(offset, 0.04, 0.56);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
    dummy.position.set(offset, 0.04, -0.56);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
    dummy.position.set(-0.56, 0.04, offset);
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
    dummy.position.set(0.56, 0.04, offset);
    dummy.updateMatrix();
    pins.setMatrixAt(pi++, dummy.matrix);
  }
  procRoot.add(pins);

  addMesh(procRoot, new T.BoxGeometry(0.84, 0.12, 0.84), matSilver, 0, 0.15, 0, 'cpu-ihs');
  addMesh(procRoot, new T.BoxGeometry(0.88, 0.02, 0.88), matBlueAccent, 0, 0.1, 0, 'cpu-collar', false);

  const procLedMat = new T.MeshStandardMaterial({
    color: 0x0f766e,
    emissive: 0x0f766e,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  addMesh(procRoot, new T.BoxGeometry(0.14, 0.025, 0.05), procLedMat, 0.28, 0.22, 0.3, 'cpu-led', false);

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
  const procLabel = addMesh(
    procRoot,
    new T.PlaneGeometry(0.74, 0.74),
    new T.MeshStandardMaterial({ map: procTex || undefined, roughness: 0.28, metalness: 0.55 }),
    0,
    0.215,
    0,
    'cpu-top-label',
    false
  );
  procLabel.rotation.x = -Math.PI / 2;

  // 3. DATA NOTEBOOK (DEPI Data Scientist Track)
  const depiRoot = new T.Group();
  depiRoot.name = 'obj-depi-notebook';
  addMesh(depiRoot, new T.BoxGeometry(1.0, 0.14, 1.26), new T.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.65 }), 0, 0.07, 0, 'depi-cover', false);
  addMesh(depiRoot, new T.BoxGeometry(0.94, 0.1, 1.2), matPaper, 0.02, 0.07, 0, 'depi-pages', false);
  addMesh(depiRoot, new T.BoxGeometry(0.07, 0.15, 1.27), matBrass, -0.47, 0.075, 0, 'depi-spine', false);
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
    new T.PlaneGeometry(0.9, 1.18),
    new T.MeshStandardMaterial({ map: depiTex || undefined, roughness: 0.55 }),
    0.03,
    0.145,
    0,
    'depi-top',
    false
  );
  depiFace.rotation.x = -Math.PI / 2;

  // 4. FOLDED GREEN REPORT (CIB Green Leap Programme)
  const cibRoot = new T.Group();
  cibRoot.name = 'obj-cib-report';
  addMesh(cibRoot, new T.BoxGeometry(1.04, 0.07, 1.28), matEmerald, 0, 0.035, 0, 'cib-folder-base', false);
  addMesh(cibRoot, new T.BoxGeometry(0.94, 0.04, 1.18), matPaper, 0.03, 0.065, 0, 'cib-sheet', false);
  const flap = addMesh(cibRoot, new T.BoxGeometry(0.84, 0.02, 1.26), new T.MeshStandardMaterial({ color: 0x115e59, roughness: 0.5 }), -0.08, 0.1, 0, 'cib-flap', false);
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
    new T.PlaneGeometry(0.8, 1.2),
    new T.MeshStandardMaterial({ map: cibTex || undefined, roughness: 0.5 }),
    -0.08,
    0.115,
    0,
    'cib-top-label',
    false
  );
  cibLabel.rotation.x = -Math.PI / 2;

  // 5. TRAVEL NOTEBOOK (HKUST(GZ) Summer School — opens to two readable course pages!)
  const hkustRoot = new T.Group();
  hkustRoot.name = 'obj-hkust-notebook';
  const hkustCoverMat = new T.MeshStandardMaterial({ color: 0x172554, roughness: 0.58, metalness: 0.08 });
  addMesh(hkustRoot, new T.BoxGeometry(1.04, 0.07, 1.3), hkustCoverMat, 0, 0.035, 0, 'hkust-back', false);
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
    ctx.fillStyle = '#0f766e';
    ctx.fillText('HKUST(GZ) · 2026', 20, 276);
  });
  const rightPage = addMesh(
    hkustRoot,
    new T.PlaneGeometry(0.94, 1.2),
    new T.MeshStandardMaterial({ map: rightPageTex || undefined, roughness: 0.8 }),
    0.02,
    0.074,
    0,
    'hkust-right-page',
    false
  );
  rightPage.rotation.x = -Math.PI / 2;

  const hkustCoverPivot = new T.Group();
  hkustCoverPivot.name = 'hkust-cover-pivot';
  hkustCoverPivot.position.set(-0.5, 0.075, 0);
  hkustCoverPivot.rotation.z = 0.06;
  hkustRoot.add(hkustCoverPivot);

  addMesh(hkustCoverPivot, new T.BoxGeometry(1.02, 0.03, 1.28), hkustCoverMat, 0.51, 0.018, 0, 'hkust-front-cover', false);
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
  });
  const frontFace = addMesh(
    hkustCoverPivot,
    new T.PlaneGeometry(0.94, 1.2),
    new T.MeshStandardMaterial({ map: frontTex || undefined, roughness: 0.5 }),
    0.51,
    0.036,
    0,
    'hkust-front-label',
    false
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
  });
  const leftPage = addMesh(
    hkustCoverPivot,
    new T.PlaneGeometry(0.94, 1.2),
    new T.MeshStandardMaterial({ map: leftPageTex || undefined, roughness: 0.8 }),
    0.51,
    -0.002,
    0,
    'hkust-left-page',
    false
  );
  leftPage.rotation.x = Math.PI / 2;

  // 6. STACK OF REPOSITORY LAYERS (CloudPilot — expandable/reassemblable layers!)
  const cpRoot = new T.Group();
  cpRoot.name = 'obj-cloudpilot-layers';
  const layerSpecs = [
    { label: 'INFRASTRUCTURE (IaC)', color: 0x0f766e, y: 0.07 },
    { label: 'CONTAINERS (DOCKER)', color: 0x1d4ed8, y: 0.22 },
    { label: 'APPLICATION CODE', color: 0x334155, y: 0.37 },
    { label: 'CIR + GROUNDINGGATE', color: 0xcfa45a, y: 0.52 },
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
    addMesh(lg, new T.BoxGeometry(1.12, 0.1, 0.94), lMat, 0, 0, 0, `cp-slab-${idx}`, false);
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
      new T.PlaneGeometry(1.0, 0.82),
      new T.MeshBasicMaterial({ map: lTex || undefined, transparent: true, opacity: 0.92 }),
      0,
      0.053,
      0,
      `cp-label-${idx}`,
      false
    );
    lTop.rotation.x = -Math.PI / 2;
    cpRoot.add(lg);
    cloudLayers.push(lg);
  });

  return {
    laptop: { id: 'laptop', root: laptopRoot, radius: 1.55, baseScale: 1, parts: { laptopLid } },
    awards: { id: 'awards', root: awardsRoot, radius: 0.98, baseScale: 1, parts: { awardLid: lid } },
    processor: { id: 'processor', root: procRoot, radius: 0.82, baseScale: 1, parts: { processorLed: procLedMat } },
    'depi-notebook': { id: 'depi-notebook', root: depiRoot, radius: 0.82, baseScale: 1 },
    'cib-report': { id: 'cib-report', root: cibRoot, radius: 0.82, baseScale: 1 },
    'hkust-notebook': { id: 'hkust-notebook', root: hkustRoot, radius: 0.86, baseScale: 1, parts: { hkustCoverPivot } },
    'cloudpilot-layers': { id: 'cloudpilot-layers', root: cpRoot, radius: 0.84, baseScale: 1, parts: { cloudLayers } },
  };
}
