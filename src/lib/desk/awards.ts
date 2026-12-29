import type * as THREE from 'three';

type ThreeNS = typeof THREE;

function createEtchedPlateTexture(
  T: ThreeNS,
  lines: Array<{ text: string; size: number; weight?: string; y: number; color?: string }>
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtle top geometric emblem rule (interpretive, not imitating official insignia)
  ctx.strokeStyle = 'rgba(16, 42, 67, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(156, 124);
  ctx.lineTo(356, 124);
  ctx.stroke();

  for (const line of lines) {
    ctx.font = `${line.weight || '600'} ${line.size}px Georgia, serif`;
    ctx.fillStyle = line.color || 'rgba(16, 42, 67, 0.88)';
    ctx.fillText(line.text, canvas.width / 2, line.y);
  }

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Adapted directly from starter/awards.mjs (createAwards) with refined bevels,
 * physical crystal glass materials, etched lettering inspired by references/award-000.jpg
 * and references/award-001.jpg, warm brass hardware, and safe lid reveal angle.
 */
export function createAwards(T: ThreeNS) {
  const group = (name: string) => Object.assign(new T.Group(), { name });

  const glass = (color: number, opacity = 0.56) =>
    new T.MeshPhysicalMaterial({
      color,
      transparent: true,
      opacity,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.9,
      side: T.DoubleSide,
      depthWrite: false,
    });

  const paint = (color: number, metalness = 0.05, roughness = 0.42) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });

  const navy = paint(0x0f1c38, 0.06, 0.58);
  const velvet = paint(0x1b2b4e, 0.02, 0.85);
  const gold = paint(0xd9b061, 0.78, 0.24);
  const emeraldGlass = new T.MeshPhysicalMaterial({
    color: 0x0b7a5c,
    roughness: 0.12,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  function part(
    parent: THREE.Object3D,
    name: string,
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number
  ) {
    const m = new T.Mesh(geo, material);
    m.name = name;
    m.position.set(x, y, z);
    m.castShadow = name === 'beveled-glass' || name === 'emerald-base' || name === 'tray' || name === 'lid' || name === 'plaque';
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  const box = (
    p: THREE.Object3D,
    n: string,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number
  ) => part(p, n, new T.BoxGeometry(w, h, d), m, x, y, z);

  const trophy = group('deans-list');
  const awardCase = group('excellence');

  // 1. Tilted oval Dean's List crystal trophy on emerald faceted base (award-001.jpg)
  const oval = new T.Shape();
  oval.absellipse(0, 0, 0.84, 1.2, 0, 2 * Math.PI, false, 0);
  const disc = part(
    trophy,
    'beveled-glass',
    new T.ExtrudeGeometry(oval, {
      depth: 0.1,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 3,
      curveSegments: 24,
    }),
    glass(0xc7ede6, 0.52),
    0,
    1.32,
    -0.05
  );
  disc.rotation.z = -0.35;

  // Etched lettering overlay on oval crystal face
  const ovalTex = createEtchedPlateTexture(T, [
    { text: 'SUTECH', size: 30, weight: '700', y: 168, color: 'rgba(16, 42, 67, 0.88)' },
    { text: 'TOP ACADEMIC', size: 34, weight: '700', y: 248 },
    { text: 'ACHIEVER', size: 34, weight: '700', y: 292 },
    { text: "DEAN'S LIST", size: 24, weight: '600', y: 345, color: 'rgba(15, 118, 110, 0.92)' },
    { text: 'Academic Excellence', size: 20, weight: '400', y: 410, color: 'rgba(16, 42, 67, 0.7)' },
  ]);
  if (ovalTex) {
    const labelGeo = new T.PlaneGeometry(1.18, 1.56);
    const labelMat = new T.MeshBasicMaterial({
      map: ovalTex,
      transparent: true,
      depthWrite: false,
    });
    const labelMesh = new T.Mesh(labelGeo, labelMat);
    labelMesh.name = 'trophy-etching';
    labelMesh.position.set(0, 0, 0.155);
    disc.add(labelMesh);
  }

  box(trophy, 'emerald-base', emeraldGlass, 0, 0.09, 0, 1.96, 0.18, 0.74);
  box(trophy, 'upper-bevel', glass(0x3cb892, 0.68), 0, 0.21, 0, 1.81, 0.06, 0.63);

  // 2. Polygonal Award of Excellence inside gold-trimmed navy presentation case (award-000.jpg)
  box(awardCase, 'tray', navy, 0, 0.16, 0, 2.28, 0.32, 1.38);
  box(awardCase, 'lining', velvet, 0, 0.33, 0, 2.1, 0.04, 1.22);
  box(awardCase, 'piping', gold, 0, 0.05, 0, 2.3, 0.03, 1.4);
  box(awardCase, 'clasp', gold, 0, 0.24, 0.715, 0.27, 0.15, 0.06);

  const lid = group('lid-pivot');
  awardCase.add(lid);
  lid.position.set(0, 0.34, -0.63);
  lid.rotation.x = -0.17; // Open presentation angle; never closes through tray
  box(lid, 'lid', navy, 0, 1.02, 0, 2.28, 2.04, 0.13);
  box(lid, 'lining', velvet, 0, 1.02, 0.075, 2.13, 1.9, 0.035);
  box(lid, 'trim', gold, 0, 2.03, 0.07, 2.28, 0.025, 0.04);

  const plaqueShape = new T.Shape();
  plaqueShape.moveTo(-0.71, 0);
  plaqueShape.lineTo(0.71, 0);
  plaqueShape.lineTo(0.81, 1.67);
  plaqueShape.lineTo(0, 1.8);
  plaqueShape.lineTo(-0.81, 1.67);
  plaqueShape.closePath();

  const plaque = part(
    lid,
    'plaque',
    new T.ExtrudeGeometry(plaqueShape, {
      depth: 0.08,
      bevelThickness: 0.028,
      bevelSize: 0.028,
      bevelSegments: 3,
    }),
    glass(0xe5f2ff, 0.58),
    0,
    0.1,
    0.15
  );

  const plaqueTex = createEtchedPlateTexture(T, [
    { text: 'SUTECH', size: 28, weight: '700', y: 170 },
    { text: 'AWARD OF', size: 32, weight: '700', y: 255 },
    { text: 'EXCELLENCE', size: 32, weight: '700', y: 298 },
    { text: 'ACADEMIC TOP ACHIEVER', size: 22, weight: '600', y: 365, color: 'rgba(29, 78, 216, 0.9)' },
  ]);
  if (plaqueTex) {
    const pGeo = new T.PlaneGeometry(1.24, 1.5);
    const pMat = new T.MeshBasicMaterial({
      map: plaqueTex,
      transparent: true,
      depthWrite: false,
    });
    const pMesh = new T.Mesh(pGeo, pMat);
    pMesh.name = 'plaque-etching';
    pMesh.position.set(0, 0.9, 0.115);
    plaque.add(pMesh);
  }

  return { trophy, awardCase, lid };
}
