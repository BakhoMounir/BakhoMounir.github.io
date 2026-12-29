import type * as THREE from 'three';
import type { WallFrameId } from '@data/desk-stories';

type ThreeNS = typeof THREE;
export type LaptopTab = 'arabic' | 'inference' | 'retrieval';

export interface StudioFrameHandle {
  id: WallFrameId;
  pivot: THREE.Group;
  print: THREE.Mesh;
  basePos: [number, number, number];
}

export interface StudioHandle {
  root: THREE.Group;
  laptop: THREE.Group;
  lid: THREE.Group;
  screen: THREE.Mesh;
  deskMesh: THREE.Mesh;
  wallMesh: THREE.Mesh;
  frames: Record<WallFrameId, StudioFrameHandle>;
  tiles: THREE.Mesh[];
}

function makeCanvasTex(
  T: ThreeNS,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  draw(ctx, w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function renderLaptopScreenTexture(
  T: ThreeNS,
  tab: LaptopTab,
  batch: 1 | 64,
  arabicFixed: boolean
): THREE.CanvasTexture | null {
  return makeCanvasTex(T, 640, 380, (ctx, w, h) => {
    // Dark research terminal surface
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, w, h);

    // Top tab bar
    ctx.fillStyle = '#142038';
    ctx.fillRect(0, 0, w, 46);
    const tabs: Array<{ id: LaptopTab; label: string; x: number }> = [
      { id: 'arabic', label: '1. Arabic NLP', x: 20 },
      { id: 'inference', label: '2. Encoder Inference', x: 210 },
      { id: 'retrieval', label: '3. Retrieval', x: 430 },
    ];
    for (const t of tabs) {
      const active = t.id === tab;
      if (active) {
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(t.x - 10, 8, 178, 30);
      }
      ctx.fillStyle = active ? '#f8fafc' : '#94a3b8';
      ctx.font = active ? 'bold 14px monospace' : '13px monospace';
      ctx.fillText(t.label, t.x, 28);
    }

    if (tab === 'arabic') {
      ctx.fillStyle = '#5eead4';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('ILLUSTRATIVE ALIGNMENT EXERCISE (NOT A RECORDED REGLAT PREDICTION)', 22, 82);

      // Arabic RTL sentence
      ctx.fillStyle = '#16243d';
      ctx.fillRect(22, 102, w - 44, 72);
      ctx.strokeStyle = arabicFixed ? '#0f766e' : '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(22, 102, w - 44, 72);

      ctx.save();
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('الكتاب على الطاولة', w - 44, 148);
      if (arabicFixed) {
        ctx.fillStyle = 'rgba(94, 234, 212, 0.24)';
        ctx.fillRect(w - 252, 114, 110, 48);
      }
      ctx.restore();

      // English translation line
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '18px Georgia, serif';
      ctx.fillText(
        arabicFixed ? 'English: "The book is on the table."' : 'English: "The book is on the chair."',
        26,
        220
      );

      ctx.fillStyle = arabicFixed ? '#5eead4' : '#f59e0b';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(
        arabicFixed
          ? 'ALIGNED: "table" <-> الطاولة (lexical error resolved)'
          : 'MISMATCH: "chair" does not match الطاولة — slide "table" into place',
        26,
        260
      );

      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      ctx.fillText('Ref: REGLAT at AlexandriaX-2026 (ArabicNLP 2026, ACL pp. 842-847)', 26, 336);
    } else if (tab === 'inference') {
      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('DISTILBERT ENCODER BENCHMARK · 96-CORE CPU (ICAAD 2026)', 22, 82);

      const isB1 = batch === 1;
      const speedup = isB1 ? 5.04 : 0.86;
      const int8Sps = isB1 ? '17.29' : '54.31';
      const fp32Sps = isB1 ? '3.43' : '63.32';

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`Batch Size ${batch}: ${speedup.toFixed(2)}x CPU FP32`, 24, 134);

      // Bar 1: FP32 Baseline = 1.00x
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText(`CPU FP32 Baseline (1.00x) · ${fp32Sps} samples/s`, 24, 184);
      ctx.fillStyle = '#475569';
      ctx.fillRect(24, 196, 110, 26);

      // Bar 2: Dynamic INT8
      ctx.fillStyle = isB1 ? '#5eead4' : '#f59e0b';
      ctx.fillText(`CPU Dynamic INT8 (${speedup.toFixed(2)}x) · ${int8Sps} samples/s`, 24, 256);
      ctx.fillStyle = isB1 ? '#0f766e' : '#d97706';
      ctx.fillRect(24, 268, Math.round((speedup / 5.2) * 540), 26);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      ctx.fillText('IMDb Accuracy: INT8 87.16% vs. FP32 87.02% · Peak INT8: 100.58 s/s (B16)', 24, 342);
    } else {
      ctx.fillStyle = '#5eead4';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('CLOUDPILOT STUDY C · 200-QUERY POLICY RETRIEVAL (POST-LEAKAGE)', 22, 82);

      const bars = [
        { name: 'Dense (all-MiniLM-L6-v2)', val: 0.414, color: '#2563eb' },
        { name: 'Reciprocal Rank Fusion (RRF)', val: 0.334, color: '#0f766e' },
        { name: 'BM25 Lexical Baseline', val: 0.244, color: '#64748b' },
      ];
      bars.forEach((b, i) => {
        const y = 124 + i * 64;
        ctx.fillStyle = '#f8fafc';
        ctx.font = '14px monospace';
        ctx.fillText(`${b.name} — ${b.val.toFixed(3)} nDCG@10`, 24, y);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(24, y + 10, 560, 22);
        ctx.fillStyle = b.color;
        ctx.fillRect(24, y + 10, Math.round(b.val * 560 * 2.1), 22);
      });

      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      ctx.fillText('Removing title leakage reversed the naive ranking (distinct from Policy Assistant)', 24, 344);
    }
  });
}

/**
 * Adapted directly from starter/studio.mjs (createStudio), populating every wall frame,
 * laptop display, and bilingual word tile with real textures and grounded materials.
 */
export function createStudio(
  T: ThreeNS,
  resolveUrl: (path: string) => string,
  onTextureLoaded: () => void
): StudioHandle {
  const root = new T.Group();
  root.name = 'studio-root';

  function group(parent: THREE.Object3D, name: string, x: number, y: number, z: number) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  function box(
    parent: THREE.Object3D,
    name: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    castShadow = false
  ) {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.08 })
    );
    m.name = name;
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  const graphite = 0x303847;
  const ink = 0x111827;
  const paper = 0xf7efdf;
  const wood = 0x794832;

  // Matte slate desk & restrained midnight-blue gallery wall
  const deskMesh = box(root, 'desk', 0, -0.1, 0, 10.6, 0.2, 5.2, 0x354458, false);
  const wallMesh = box(root, 'wall', 0, 2.8, -2.6, 10.6, 6.0, 0.15, 0x18283e, false);

  // Subtle brass front desk trim
  const trim = new T.Mesh(
    new T.BoxGeometry(10.6, 0.035, 0.045),
    new T.MeshStandardMaterial({ color: 0xcfa45a, roughness: 0.28, metalness: 0.8 })
  );
  trim.position.set(0, -0.02, 2.61);
  root.add(trim);

  // Centerpiece Graphite Laptop (from starter/studio.mjs)
  const laptop = group(root, 'obj-laptop', 0, 0, 0);
  const lid = group(laptop, 'hinge', 0, 0.12, -0.96);
  box(laptop, 'chassis', 0, 0.06, 0, 3.3, 0.12, 2.1, graphite, true);
  box(laptop, 'touchpad', 0, 0.124, 0.62, 1.0, 0.01, 0.57, 0x596477, false);

  const keys = new T.InstancedMesh(
    new T.BoxGeometry(0.182, 0.026, 0.16),
    new T.MeshStandardMaterial({ color: ink, roughness: 0.55 }),
    70
  );
  for (let i = 0; i < 70; i++) {
    keys.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(((i % 14) - 6.5) * 0.21, 0.14, -0.77 + Math.floor(i / 14) * 0.204)
    );
  }
  laptop.add(keys);

  box(lid, 'bezel', 0, 1.0, 0, 3.3, 2.0, 0.075, graphite, false);
  const screenTex = renderLaptopScreenTexture(T, 'arabic', 1, false);
  const screenMat = new T.MeshStandardMaterial({
    map: screenTex || undefined,
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.05,
    emissive: 0x0f172a,
    emissiveIntensity: 0.25,
  });
  const screen = new T.Mesh(new T.BoxGeometry(3.14, 1.84, 0.012), screenMat);
  screen.name = 'laptop-display';
  screen.position.set(0, 1.0, 0.041);
  lid.add(screen);
  lid.rotation.x = -0.24;

  // 6 Framed Gallery Wall Prints (from starter/studio.mjs, populated with real & illustrated textures!)
  const loader = new T.TextureLoader();
  const frameSpecs: Array<[WallFrameId, number, number, number, number]> = [
    ['guangzhou', -2.3, 3.68, 1.45, 1.97],
    ['portrait', 0, 3.88, 1.55, 1.63],
    ['arabic', 2.3, 3.68, 1.45, 1.97],
    ['award1', -4.0, 2.66, 1.0, 1.12],
    ['award2', 4.0, 2.66, 1.0, 1.12],
    ['icaad', 0, 5.22, 2.8, 0.68],
  ];

  const frames = {} as Record<WallFrameId, StudioFrameHandle>;

  for (const [id, x, y, w, h] of frameSpecs) {
    const pivot = group(root, `frame-${id}`, x, y, -2.44);
    box(pivot, 'frame', 0, 0, 0, w, h, 0.12, wood, false);

    // Wide archival mat on center portrait, crisp mat inset on all others (1 mesh per print)
    const artW = id === 'portrait' ? w - 0.34 : w - 0.16;
    const artH = id === 'portrait' ? h - 0.36 : h - 0.16;
    const artMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.02 });
    const print = new T.Mesh(new T.BoxGeometry(artW, artH, 0.025), artMat);
    print.name = `art-${id}`;
    print.position.set(0, 0, 0.068);
    pivot.add(print);

    if (id === 'portrait') {
      loader.load(resolveUrl('/images/bakhom-ramzy-portrait.webp'), (tex) => {
        tex.colorSpace = T.SRGBColorSpace;
        artMat.map = tex;
        artMat.needsUpdate = true;
        onTextureLoaded();
      });
    } else if (id === 'award1') {
      loader.load(resolveUrl('/images/awards/award-deans-list-trophy.jpg'), (tex) => {
        tex.colorSpace = T.SRGBColorSpace;
        artMat.map = tex;
        artMat.needsUpdate = true;
        onTextureLoaded();
      });
    } else if (id === 'award2') {
      loader.load(resolveUrl('/images/awards/award-excellence-case.jpg'), (tex) => {
        tex.colorSpace = T.SRGBColorSpace;
        artMat.map = tex;
        artMat.needsUpdate = true;
        onTextureLoaded();
      });
    } else if (id === 'guangzhou') {
      artMat.map = makeCanvasTex(T, 320, 440, (ctx, cw, ch) => {
        ctx.fillStyle = '#0f1f3d';
        ctx.fillRect(0, 0, cw, ch);
        // Subtle architectural horizon lines (original graphic poster)
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(0, ch - 140, cw, 140);
        ctx.fillStyle = '#cfa45a';
        ctx.beginPath();
        ctx.arc(cw * 0.72, 110, 34, 0, Math.PI * 2);
        ctx.fill();
        // Minimalist spire silhouette
        ctx.fillStyle = '#334155';
        ctx.fillRect(cw * 0.45, ch - 230, 14, 110);
        ctx.fillRect(cw * 0.2, ch - 180, 36, 60);
        ctx.fillRect(cw * 0.68, ch - 195, 42, 75);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.fillText('Seven weeks at', 24, 62);
        ctx.fillText('HKUST(GZ)', 24, 94);
        ctx.fillStyle = '#93c5fd';
        ctx.font = '14px monospace';
        ctx.fillText('GUANGZHOU · SUMMER 2026', 24, 132);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '13px monospace';
        ctx.fillText('• ML Systems', 24, ch - 95);
        ctx.fillText('• Theories in Data Science', 24, ch - 70);
        ctx.fillStyle = '#cfa45a';
        ctx.fillText('Sponsored by SUTECH', 24, ch - 30);
      });
    } else if (id === 'arabic') {
      artMat.map = makeCanvasTex(T, 320, 440, (ctx, cw, ch) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#0f766e';
        ctx.fillRect(20, 24, cw - 40, 6);
        ctx.fillStyle = '#102a43';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('ARABIC NLP STUDY', 24, 66);
        ctx.save();
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#102a43';
        ctx.font = 'bold 34px Georgia, serif';
        ctx.fillText('الكتاب على', cw - 28, 165);
        ctx.fillStyle = '#0f766e';
        ctx.fillText('الطاولة', cw - 28, 215);
        ctx.restore();
        ctx.fillStyle = '#475569';
        ctx.font = '14px Georgia, serif';
        ctx.fillText('REGLAT at AlexandriaX-2026', 24, 295);
        ctx.font = '12px monospace';
        ctx.fillText('ArabicNLP 2026 · ACL pp. 842-847', 24, 324);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillText('Overall: 0.4021 (4th / 6 teams)', 24, 364);
      });
    } else if (id === 'icaad') {
      artMat.map = makeCanvasTex(T, 560, 140, (ctx, cw, ch) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(14, 14, 8, ch - 28);
        ctx.fillStyle = '#102a43';
        ctx.font = 'bold 20px Georgia, serif';
        ctx.fillText('ICAAD 2026 · First-Author Proceedings (pp. 158–162)', 36, 48);
        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 22px monospace';
        ctx.fillText('Batch 1: 5.04x   |   Batch 16: 100.58 s/s   |   Batch 64: 0.86x', 36, 98);
      });
    }

    frames[id] = { id, pivot, print, basePos: [x, y, -2.44] };
  }

  // Movable Bilingual Word Tiles in front of the laptop (from starter/studio.mjs)
  const tileSpecs = [
    { word: 'The', sub: 'ال', highlight: false },
    { word: 'book', sub: 'الكتاب', highlight: false },
    { word: 'is', sub: '—', highlight: false },
    { word: 'on', sub: 'على', highlight: false },
    { word: 'the', sub: 'ال', highlight: false },
    { word: 'chair', sub: 'mismatch', highlight: false, mismatch: true },
    { word: 'table', sub: 'الطاولة', highlight: true },
  ];

  const tiles = tileSpecs.map((spec, i) => {
    const tex = makeCanvasTex(T, 160, 112, (ctx, cw, ch) => {
      ctx.fillStyle = spec.highlight ? '#0f766e' : spec.mismatch ? '#fef3c7' : '#f7efdf';
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = spec.highlight ? '#5eead4' : spec.mismatch ? '#d97706' : '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, cw - 8, ch - 8);
      ctx.textAlign = 'center';
      ctx.fillStyle = spec.highlight ? '#f8fafc' : '#102a43';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText(spec.word, cw / 2, 52);
      ctx.fillStyle = spec.highlight ? '#ccfbf1' : spec.mismatch ? '#b45309' : '#475569';
      ctx.font = '18px monospace';
      ctx.fillText(spec.sub, cw / 2, 88);
    });
    const mat = new T.MeshStandardMaterial({
      map: tex || undefined,
      color: 0xffffff,
      roughness: 0.45,
    });
    const m = new T.Mesh(new T.BoxGeometry(0.65, 0.11, 0.46), mat);
    m.name = `tile-${spec.word}`;
    m.position.set((i - 3) * 0.71, 0.055, 1.65);
    m.receiveShadow = true;
    root.add(m);
    return m;
  });

  return { root, laptop, lid, screen, deskMesh, wallMesh, frames, tiles };
}
