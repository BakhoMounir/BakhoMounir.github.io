import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as THREE from 'three';
import {
  deskStories,
  wallFrameStories,
  type DeskObjectId,
  type DeskStoryItem,
  type WallFrameId,
} from '@data/desk-stories';
import type { BuiltDeskObject } from '@/lib/desk/objects';
import type { LaptopTab, StudioHandle } from '@/lib/desk/studio';

interface Props {
  basePath: string;
}

const DESK_BOUNDS = { minX: -4.2, maxX: 4.2, minZ: -1.5, maxZ: 1.5 };
const DRAG_THRESHOLD_PX = 6;
const MODE_STORAGE_KEY = 'br-studio-mode';

function resolvePath(basePath: string, target: string) {
  const cleanBase = basePath.replace(/\/+$/, '');
  const cleanTarget = target.startsWith('/') ? target : `/${target}`;
  return cleanBase ? `${cleanBase}${cleanTarget}` : cleanTarget;
}

const RETRIEVAL_CARDS = [
  {
    id: 'dense',
    name: 'Dense (all-MiniLM-L6-v2)',
    score: '0.414 nDCG@10',
    rank: '#1 post-leakage',
    explanation:
      'Semantic embeddings ranked highest once title leakage was removed from the 200-query CloudPilot policy benchmark.',
  },
  {
    id: 'rrf',
    name: 'Reciprocal Rank Fusion (RRF)',
    score: '0.334 nDCG@10',
    rank: '#2 post-leakage',
    explanation:
      'Fusing BM25 and dense ranks trailed pure dense retrieval on this corpus after exact title cues were stripped.',
  },
  {
    id: 'bm25',
    name: 'BM25 Lexical Baseline',
    score: '0.244 nDCG@10',
    rank: '#3 post-leakage',
    explanation:
      'Before removing title leakage, lexical overlap artificially boosted BM25; removing leaked titles reversed the ranking.',
  },
];

export default function ResearchDeskIsland({ basePath }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [wallMode, setWallMode] = useState(false);
  const [selectedId, setSelectedId] = useState<DeskObjectId>('laptop');
  const [selectedFrame, setSelectedFrame] = useState<WallFrameId | null>(null);
  const [inspectMode, setInspectMode] = useState(false);
  const [screenExpanded, setScreenExpanded] = useState(false);
  const [renderMode, setRenderMode] = useState<'3d' | 'static'>('3d');
  const [webglReady, setWebglReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  // Language Lab & object interactive states
  const [laptopTab, setLaptopTab] = useState<LaptopTab>('arabic');
  const [arabicFixed, setArabicFixed] = useState(false);
  const [processorBatch, setProcessorBatch] = useState<1 | 64>(1);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [laptopLidOpen, setLaptopLidOpen] = useState(false);
  const [layersSeparated, setLayersSeparated] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [awardLidTilted, setAwardLidTilted] = useState(false);
  const [showHonorsPhotos, setShowHonorsPhotos] = useState(false);

  // Telemetry & transform readouts
  const [perfStats, setPerfStats] = useState({ triangles: 0, calls: 0 });
  const [transformTick, setTransformTick] = useState(0);
  const [activeCoords, setActiveCoords] = useState({ x: 0, z: 0, rotY: 0, zoom: 1 });

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const inspectTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wallTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Three.js refs (single renderer + shared registry)
  const threeRef = useRef<typeof THREE | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const studioRef = useRef<StudioHandle | null>(null);
  const objectsRef = useRef<Record<DeskObjectId, BuiltDeskObject> | null>(null);
  const renderScreenFnRef = useRef<
    ((T: typeof THREE, tab: LaptopTab, batch: 1 | 64, fixed: boolean) => THREE.CanvasTexture | null) | null
  >(null);
  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    key: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    spot: THREE.DirectionalLight;
  } | null>(null);

  const isVisibleRef = useRef(true);
  const inspectZoomRef = useRef(1);
  const inspectModeRef = useRef(false);
  const wallModeRef = useRef(false);
  const selectedIdRef = useRef<DeskObjectId>('laptop');
  const selectedFrameRef = useRef<WallFrameId | null>(null);
  const expandedRef = useRef(false);

  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    movedPx: number;
    draggedId: DeskObjectId | null;
    draggedFrame: WallFrameId | null;
    grabOffsetX: number;
    grabOffsetZ: number;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    movedPx: 0,
    draggedId: null,
    draggedFrame: null,
    grabOffsetX: 0,
    grabOffsetZ: 0,
    lastX: 0,
    lastY: 0,
  });

  const visibleStories = useMemo(
    () => (expanded ? deskStories : deskStories.filter((s) => s.initialOnHero)),
    [expanded]
  );

  const selectedStory: DeskStoryItem = useMemo(
    () => deskStories.find((s) => s.id === selectedId) || deskStories[0],
    [selectedId]
  );

  const activeFrameStory = useMemo(
    () => wallFrameStories.find((f) => f.id === selectedFrame) || wallFrameStories[0],
    [selectedFrame]
  );

  useEffect(() => {
    inspectModeRef.current = inspectMode;
    wallModeRef.current = wallMode;
    selectedIdRef.current = selectedId;
    selectedFrameRef.current = selectedFrame;
    expandedRef.current = expanded;
  }, [inspectMode, wallMode, selectedId, selectedFrame, expanded]);

  // Respect prefers-reduced-motion & stored user mode
  useEffect(() => {
    try {
      const saved = localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === 'static' || saved === '3d') {
        setRenderMode(saved);
        return;
      }
      const prefersReduced =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) setRenderMode('static');
    } catch {}
  }, []);

  const toggleRenderMode = (next: '3d' | 'static') => {
    setRenderMode(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {}
    setAnnouncement(next === '3d' ? 'Interactive 3D AI studio enabled.' : 'Static gallery view enabled.');
  };

  const syncSelectedReadout = useCallback((id: DeskObjectId) => {
    const objs = objectsRef.current;
    if (!objs || !objs[id]) return;
    const root = objs[id].root;
    setActiveCoords({
      x: Number(root.position.x.toFixed(2)),
      z: Number(root.position.z.toFixed(2)),
      rotY: Number(((root.rotation.y * 180) / Math.PI).toFixed(0)),
      zoom: Number(inspectZoomRef.current.toFixed(2)),
    });
    setTransformTick((t) => t + 1);
  }, []);

  const requestRender = useCallback(() => {
    if (!isVisibleRef.current || (typeof document !== 'undefined' && document.hidden)) return;
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    setPerfStats({
      triangles: renderer.info.render.triangles,
      calls: renderer.info.render.calls,
    });
  }, []);

  const applyThemeLighting = useCallback(() => {
    const lights = lightsRef.current;
    const scene = sceneRef.current;
    const studio = studioRef.current;
    const T = threeRef.current;
    if (!lights || !scene || !studio || !T) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const deskMat = studio.deskMesh.material as THREE.MeshStandardMaterial;
    const wallMat = studio.wallMesh.material as THREE.MeshStandardMaterial;

    if (isDark) {
      scene.background = new T.Color(0x0b1220);
      deskMat.color.setHex(0x1f2d42);
      wallMat.color.setHex(0x111d33);
      lights.ambient.intensity = 0.72;
      lights.key.color.setHex(0xe2e8f0);
      lights.key.intensity = 1.45;
      lights.rim.color.setHex(0xf59e0b);
      lights.rim.intensity = 1.25;
      lights.spot.intensity = 1.3;
    } else {
      scene.background = new T.Color(0xe6ecf3);
      deskMat.color.setHex(0x415269); // Matte slate tabletop
      wallMat.color.setHex(0x18283e); // Restrained midnight-blue gallery wall
      lights.ambient.intensity = 0.98;
      lights.key.color.setHex(0xfffaf0); // Warm side daylight
      lights.key.intensity = 1.65;
      lights.rim.color.setHex(0x93c5fd);
      lights.rim.intensity = 0.75;
      lights.spot.intensity = 1.15;
    }
    requestRender();
  }, [requestRender]);

  const positionCamera = useCallback(() => {
    const camera = cameraRef.current;
    const objs = objectsRef.current;
    const studio = studioRef.current;
    if (!camera || !objs || !studio) return;

    if (wallModeRef.current) {
      if (selectedFrameRef.current) {
        const [fx, fy] = studio.frames[selectedFrameRef.current].basePos;
        camera.position.set(fx * 0.65, fy, 3.6);
        camera.lookAt(fx, fy, -2.44);
      } else {
        camera.position.set(0, 3.75, 5.8);
        camera.lookAt(0, 3.55, -2.44);
      }
    } else if (inspectModeRef.current) {
      const target = objs[selectedIdRef.current].root.position;
      const dist = (selectedIdRef.current === 'laptop' ? 4.2 : 3.0) / inspectZoomRef.current;
      camera.position.set(target.x, 1.45 / inspectZoomRef.current + 0.55, target.z + dist);
      camera.lookAt(target.x, 0.55, target.z);
    } else if (expandedRef.current) {
      camera.position.set(0, 4.4, 8.2);
      camera.lookAt(0, 1.45, -0.6);
    } else {
      // Quiet studio angle showing laptop centerpiece, word tiles, trophy, chip, AND legible wall frames!
      camera.position.set(0, 3.2, 6.85);
      camera.lookAt(0, 1.65, -0.8);
    }
    requestRender();
  }, [requestRender]);

  const layoutDeskObjects = useCallback(
    (isExpanded: boolean, resetTransforms = false) => {
      const objs = objectsRef.current;
      const studio = studioRef.current;
      if (!objs || !studio) return;

      for (const story of deskStories) {
        const entry = objs[story.id];
        const visible = isExpanded || story.initialOnHero;
        entry.root.visible = visible;
        if (resetTransforms || !entry.root.userData.userMoved) {
          const [sx, sz] = isExpanded ? story.workbenchSlot : story.heroSlot;
          entry.root.position.set(sx, 0, sz);
          entry.root.rotation.set(0, 0, 0);
          entry.root.userData.userMoved = false;
        }
      }

      if (resetTransforms) {
        for (const f of Object.values(studio.frames)) {
          f.pivot.position.set(...f.basePos);
          f.pivot.rotation.set(0, 0, 0);
        }
      }

      positionCamera();
      syncSelectedReadout(selectedIdRef.current);
    },
    [positionCamera, syncSelectedReadout]
  );

  // Lazy-load Three.js once in client island
  useEffect(() => {
    if (renderMode !== '3d') return;
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let themeObserver: MutationObserver | null = null;

    const handleVisibility = () => {
      if (!document.hidden) requestRender();
    };

    async function initThree() {
      const host = canvasWrapRef.current;
      if (!host) return;

      try {
        const [T, studioMod, { buildAllDeskObjects }] = await Promise.all([
          import('three'),
          import('@/lib/desk/studio'),
          import('@/lib/desk/objects'),
        ]);
        if (cancelled) return;

        threeRef.current = T;
        renderScreenFnRef.current = studioMod.renderLaptopScreenTexture;

        const width = Math.max(host.clientWidth, 300);
        const height = Math.max(host.clientHeight, 340);

        const renderer = new T.WebGLRenderer({
          antialias: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFShadowMap;
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;

        const domEl = renderer.domElement;
        domEl.style.width = '100%';
        domEl.style.height = '100%';
        domEl.style.display = 'block';
        domEl.style.touchAction = 'pan-y';
        domEl.setAttribute('aria-label', 'Interactive 3D AI Research Studio canvas');
        domEl.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          setWebglError('WebGL context lost — switched to static gallery.');
          setRenderMode('static');
        });

        host.innerHTML = '';
        host.appendChild(domEl);

        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(40, width / height, 0.1, 45);

        // Warm side studio lighting + gallery spotlight
        const ambient = new T.AmbientLight(0xffffff, 0.95);
        scene.add(ambient);

        const key = new T.DirectionalLight(0xfffaf0, 1.65);
        key.position.set(5.5, 7.5, 6.0);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.near = 1;
        key.shadow.camera.far = 24;
        key.shadow.camera.left = -6.5;
        key.shadow.camera.right = 6.5;
        key.shadow.camera.top = 6;
        key.shadow.camera.bottom = -5;
        key.shadow.bias = -0.0005;
        scene.add(key);

        const rim = new T.DirectionalLight(0x93c5fd, 0.75);
        rim.position.set(-6.0, 5.0, 3.5);
        scene.add(rim);

        const spot = new T.DirectionalLight(0xfff4d6, 1.15);
        spot.position.set(0, 6.2, 2.5);
        scene.add(spot);

        // 1. Create studio (laptop, wall, 6 gallery frames, 7 word tiles)
        const studio = studioMod.createStudio(
          T,
          (p) => resolvePath(basePath, p),
          () => requestRender()
        );
        scene.add(studio.root);

        // 2. Build awards & desk objects and add to SAME scene
        const built = buildAllDeskObjects(T, studio.laptop, studio.lid);
        for (const obj of Object.values(built)) {
          if (obj.id !== 'laptop') scene.add(obj.root);
        }

        rendererRef.current = renderer;
        sceneRef.current = scene;
        cameraRef.current = camera;
        studioRef.current = studio;
        objectsRef.current = built;
        lightsRef.current = { ambient, key, rim, spot };

        applyThemeLighting();
        layoutDeskObjects(expandedRef.current, true);
        setWebglReady(true);
        setWebglError(null);

        themeObserver = new MutationObserver(() => applyThemeLighting());
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });

        intersectionObserver = new IntersectionObserver(
          (entries) => {
            isVisibleRef.current = entries[0]?.isIntersecting ?? true;
            if (isVisibleRef.current) requestRender();
          },
          { threshold: 0.05 }
        );
        intersectionObserver.observe(host);
        document.addEventListener('visibilitychange', handleVisibility);

        resizeObserver = new ResizeObserver(() => {
          if (!rendererRef.current || !cameraRef.current || !canvasWrapRef.current) return;
          const w = Math.max(canvasWrapRef.current.clientWidth, 280);
          const h = Math.max(canvasWrapRef.current.clientHeight, 320);
          cameraRef.current.aspect = w / h;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(w, h);
          requestRender();
        });
        resizeObserver.observe(host);
      } catch (err) {
        if (!cancelled) {
          setWebglError(err instanceof Error ? err.message : 'WebGL unavailable');
          setRenderMode('static');
        }
      }
    }

    initThree();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);

      if (sceneRef.current) {
        sceneRef.current.traverse((node) => {
          const mesh = node as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              const std = m as THREE.MeshStandardMaterial;
              if (std.map) std.map.dispose();
              m.dispose();
            }
          }
        });
      }
      rendererRef.current?.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      studioRef.current = null;
      objectsRef.current = null;
      setWebglReady(false);
    };
  }, [renderMode, basePath, applyThemeLighting, layoutDeskObjects, requestRender]);

  // Sync expanded, wallMode, inspectMode, selectedId, selectedFrame
  useEffect(() => {
    if (!webglReady) return;
    layoutDeskObjects(expanded, false);
  }, [expanded, webglReady, layoutDeskObjects]);

  useEffect(() => {
    if (!webglReady) return;
    const studio = studioRef.current;
    if (studio) {
      for (const f of Object.values(studio.frames)) {
        const isSel = wallMode && selectedFrame === f.id;
        f.pivot.position.set(f.basePos[0], f.basePos[1], isSel ? f.basePos[2] + 0.35 : f.basePos[2]);
        if (!isSel) f.pivot.rotation.set(0, 0, 0);
      }
    }
    positionCamera();
    syncSelectedReadout(selectedId);
  }, [wallMode, inspectMode, selectedId, selectedFrame, webglReady, positionCamera, syncSelectedReadout]);

  // Sync Laptop live screen texture + word tile positions + mechanical parts
  useEffect(() => {
    const T = threeRef.current;
    const studio = studioRef.current;
    const objs = objectsRef.current;
    if (!T || !studio || !objs) return;

    // Update laptop display canvas texture
    if (renderScreenFnRef.current) {
      const mat = studio.screen.material as THREE.MeshStandardMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = renderScreenFnRef.current(T, laptopTab, processorBatch, arabicFixed);
      mat.needsUpdate = true;
    }

    // Slide "table" tile into "chair" slot when Arabic NLP exercise is solved!
    const chairTile = studio.tiles[5];
    const tableTile = studio.tiles[6];
    if (chairTile && tableTile) {
      if (arabicFixed) {
        chairTile.position.set(2.13, 0.055, 2.02);
        tableTile.position.set(1.42, 0.055, 1.65);
      } else {
        chairTile.position.set(1.42, 0.055, 1.65);
        tableTile.position.set(2.13, 0.055, 1.65);
      }
    }

    // Laptop lid angle
    studio.lid.rotation.x = laptopLidOpen ? -0.45 : -0.24;

    // Award lid subtle tilt
    const awardLid = objs.awards.parts?.awardLid;
    if (awardLid) awardLid.rotation.x = awardLidTilted ? -0.34 : -0.17;

    // Processor Batch 1 vs 64 LED
    const led = objs.processor.parts?.processorLed;
    if (led) {
      const hex = processorBatch === 1 ? 0x0f766e : 0xd97706;
      led.color.setHex(hex);
      led.emissive.setHex(hex);
    }

    // HKUST(GZ) travel notebook open/close
    const hkPivot = objs['hkust-notebook'].parts?.hkustCoverPivot;
    if (hkPivot) hkPivot.rotation.z = notebookOpen ? 2.85 : 0.06;

    // CloudPilot repository stack separation
    const layers = objs['cloudpilot-layers'].parts?.cloudLayers;
    if (layers) {
      const baseHeights = [0.07, 0.22, 0.37, 0.52];
      layers.forEach((layer, idx) => {
        layer.position.y = layersSeparated ? 0.07 + idx * 0.44 : baseHeights[idx];
        layer.position.x = layersSeparated ? (idx - 1.5) * 0.14 : 0;
      });
    }

    requestRender();
  }, [
    laptopTab,
    arabicFixed,
    processorBatch,
    laptopLidOpen,
    awardLidTilted,
    notebookOpen,
    layersSeparated,
    webglReady,
    requestRender,
  ]);

  const clampAndResolvePosition = (id: DeskObjectId, x: number, z: number, snap = false) => {
    const objs = objectsRef.current;
    if (!objs) return { x, z };
    let nx = Math.min(DESK_BOUNDS.maxX, Math.max(DESK_BOUNDS.minX, x));
    let nz = Math.min(DESK_BOUNDS.maxZ, Math.max(DESK_BOUNDS.minZ, z));

    const myRadius = objs[id].radius;
    for (const other of Object.values(objs)) {
      if (other.id === id || !other.root.visible) continue;
      const dx = nx - other.root.position.x;
      const dz = nz - other.root.position.z;
      const dist = Math.hypot(dx, dz);
      const minDist = (myRadius + other.radius) * 0.72;
      if (dist < minDist && dist > 0.0001) {
        const push = (minDist - dist) / dist;
        nx = Math.min(DESK_BOUNDS.maxX, Math.max(DESK_BOUNDS.minX, nx + dx * push));
        nz = Math.min(DESK_BOUNDS.maxZ, Math.max(DESK_BOUNDS.minZ, nz + dz * push));
      }
    }

    if (snap) {
      nx = Math.round(nx * 4) / 4;
      nz = Math.round(nz * 4) / 4;
    }
    return { x: nx, z: nz };
  };

  const getRayIntersections = (clientX: number, clientY: number) => {
    const T = threeRef.current;
    const camera = cameraRef.current;
    const dom = rendererRef.current?.domElement;
    const objs = objectsRef.current;
    const studio = studioRef.current;
    if (!T || !camera || !dom || !objs || !studio) return null;

    const rect = dom.getBoundingClientRect();
    const ndc = new T.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new T.Raycaster();
    raycaster.setFromCamera(ndc, camera);

    const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    const planeHit = new T.Vector3();
    raycaster.ray.intersectPlane(plane, planeHit);

    // Check wall frames first if in wallMode or clicking frames directly
    const frameRoots = Object.values(studio.frames).map((f) => f.pivot);
    const frameHits = raycaster.intersectObjects(frameRoots, true);
    let hitFrame: WallFrameId | null = null;
    if (frameHits.length > 0) {
      let cur: THREE.Object3D | null = frameHits[0].object;
      while (cur) {
        if (cur.name.startsWith('frame-')) {
          hitFrame = cur.name.replace('frame-', '') as WallFrameId;
          break;
        }
        cur = cur.parent;
      }
    }

    // Check word tiles
    const tileHits = raycaster.intersectObjects(studio.tiles, false);
    const hitTileName = tileHits.length > 0 ? tileHits[0].object.name : null;

    // Check laptop screen specifically
    const screenHit = raycaster.intersectObject(studio.screen, false).length > 0;

    // Check desk objects
    const visibleRoots = Object.values(objs)
      .filter((o) => o.root.visible)
      .map((o) => o.root);
    const objHits = raycaster.intersectObjects(visibleRoots, true);
    let hitId: DeskObjectId | null = null;
    if (objHits.length > 0) {
      let cur: THREE.Object3D | null = objHits[0].object;
      while (cur) {
        if (cur.name.startsWith('obj-')) {
          hitId = cur.name.replace('obj-', '') as DeskObjectId;
          break;
        }
        cur = cur.parent;
      }
    }

    return { hitId, hitFrame, hitTileName, screenHit, planeHit };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (renderMode !== '3d' || !webglReady) return;
    const result = getRayIntersections(e.clientX, e.clientY);
    if (!result) return;

    // Clicking a word tile solves/toggles the Arabic NLP exercise!
    if (!wallModeRef.current && (result.hitTileName === 'tile-chair' || result.hitTileName === 'tile-table')) {
      setSelectedId('laptop');
      setLaptopTab('arabic');
      setArabicFixed((prev) => !prev);
      setAnnouncement('Updated Arabic NLP word tile alignment.');
      return;
    }

    // Clicking a wall frame selects it & brings it forward
    if (result.hitFrame) {
      setWallMode(true);
      setInspectMode(false);
      setSelectedFrame(result.hitFrame);
      if (e.pointerType !== 'touch') {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      pointerStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        movedPx: 0,
        draggedId: null,
        draggedFrame: result.hitFrame,
        grabOffsetX: 0,
        grabOffsetZ: 0,
        lastX: e.clientX,
        lastY: e.clientY,
      };
      return;
    }

    if (inspectModeRef.current) {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        movedPx: 0,
        draggedId: selectedIdRef.current,
        draggedFrame: null,
        grabOffsetX: 0,
        grabOffsetZ: 0,
        lastX: e.clientX,
        lastY: e.clientY,
      };
      return;
    }

    if (result.hitId && objectsRef.current) {
      const root = objectsRef.current[result.hitId].root;
      if (e.pointerType !== 'touch') {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      pointerStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        movedPx: 0,
        draggedId: result.hitId,
        draggedFrame: null,
        grabOffsetX: root.position.x - result.planeHit.x,
        grabOffsetZ: root.position.z - result.planeHit.z,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ps = pointerStateRef.current;
    const studio = studioRef.current;

    // Gentle wall frame tilt on pointer movement when a frame is selected
    if (wallModeRef.current && selectedFrameRef.current && studio && !ps.active) {
      const dom = rendererRef.current?.domElement;
      if (dom) {
        const rect = dom.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        const f = studio.frames[selectedFrameRef.current];
        f.pivot.rotation.y = nx * 0.14;
        f.pivot.rotation.x = ny * 0.08;
        requestRender();
      }
      return;
    }

    if (!ps.active) return;

    const dxTotal = e.clientX - ps.startX;
    const dyTotal = e.clientY - ps.startY;
    ps.movedPx = Math.hypot(dxTotal, dyTotal);

    // Bounded drag along wall with snap-back on release
    if (ps.draggedFrame && studio && e.pointerType !== 'touch') {
      const f = studio.frames[ps.draggedFrame];
      const offset = Math.max(-0.6, Math.min(0.6, dxTotal * 0.006));
      f.pivot.position.x = f.basePos[0] + offset;
      requestRender();
      return;
    }

    if (!ps.draggedId || !objectsRef.current) return;

    if (inspectModeRef.current) {
      const root = objectsRef.current[ps.draggedId].root;
      const dx = e.clientX - ps.lastX;
      const dy = e.clientY - ps.lastY;
      root.rotation.y += dx * 0.012;
      root.rotation.x = Math.max(-0.75, Math.min(0.75, root.rotation.x + dy * 0.008));
      ps.lastX = e.clientX;
      ps.lastY = e.clientY;
      requestRender();
      syncSelectedReadout(ps.draggedId);
      return;
    }

    if (e.pointerType === 'touch') return;

    if (ps.movedPx > DRAG_THRESHOLD_PX) {
      const result = getRayIntersections(e.clientX, e.clientY);
      if (!result) return;
      const targetX = result.planeHit.x + ps.grabOffsetX;
      const targetZ = result.planeHit.z + ps.grabOffsetZ;
      const resolved = clampAndResolvePosition(ps.draggedId, targetX, targetZ, false);
      const root = objectsRef.current[ps.draggedId].root;
      root.position.set(resolved.x, 0, resolved.z);
      root.userData.userMoved = true;
      requestRender();
      syncSelectedReadout(ps.draggedId);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const ps = pointerStateRef.current;
    if (!ps.active) return;

    if (ps.pointerId !== null && e.currentTarget.hasPointerCapture?.(ps.pointerId)) {
      e.currentTarget.releasePointerCapture(ps.pointerId);
    }

    const draggedId = ps.draggedId;
    const draggedFrame = ps.draggedFrame;
    const moved = ps.movedPx;
    pointerStateRef.current.active = false;
    pointerStateRef.current.draggedId = null;
    pointerStateRef.current.draggedFrame = null;

    // Snap wall frame back cleanly to its mount point
    if (draggedFrame && studioRef.current) {
      const f = studioRef.current.frames[draggedFrame];
      f.pivot.position.set(f.basePos[0], f.basePos[1], f.basePos[2] + 0.35);
      requestRender();
      return;
    }

    if (!draggedId || !objectsRef.current) return;

    if (moved <= DRAG_THRESHOLD_PX) {
      setWallMode(false);
      setSelectedFrame(null);
      setSelectedId(draggedId);
      const story = deskStories.find((s) => s.id === draggedId);
      if (story) setAnnouncement(`Selected ${story.shortLabel}.`);
    } else if (!inspectModeRef.current) {
      const root = objectsRef.current[draggedId].root;
      const snapped = clampAndResolvePosition(draggedId, root.position.x, root.position.z, true);
      root.position.set(snapped.x, 0, snapped.z);
      requestRender();
      syncSelectedReadout(draggedId);
      setAnnouncement(`Moved ${draggedId} on the desk.`);
    }
  };

  const nudgeObject = (dx: number, dz: number) => {
    const objs = objectsRef.current;
    if (!objs) return;
    const root = objs[selectedId].root;
    const resolved = clampAndResolvePosition(selectedId, root.position.x + dx, root.position.z + dz, false);
    root.position.set(resolved.x, 0, resolved.z);
    root.userData.userMoved = true;
    requestRender();
    syncSelectedReadout(selectedId);
  };

  const rotateSelected = (dYaw: number) => {
    const objs = objectsRef.current;
    if (!objs) return;
    const root = objs[selectedId].root;
    root.rotation.y += dYaw;
    requestRender();
    syncSelectedReadout(selectedId);
  };

  const adjustZoom = (delta: number) => {
    inspectZoomRef.current = Math.max(0.7, Math.min(1.8, inspectZoomRef.current + delta));
    positionCamera();
    syncSelectedReadout(selectedId);
  };

  const resetDesk = useCallback(() => {
    inspectZoomRef.current = 1;
    setInspectMode(false);
    setWallMode(false);
    setSelectedFrame(null);
    setScreenExpanded(false);
    setLaptopLidOpen(false);
    setArabicFixed(false);
    setProcessorBatch(1);
    setFlippedCards({});
    setLayersSeparated(false);
    setNotebookOpen(false);
    setAwardLidTilted(false);
    layoutDeskObjects(expandedRef.current, true);
    setAnnouncement('Studio desk, gallery wall, and camera reset.');
  }, [layoutDeskObjects]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screenExpanded) {
          setScreenExpanded(false);
        } else if (inspectModeRef.current) {
          setInspectMode(false);
          setTimeout(() => inspectTriggerRef.current?.focus(), 0);
        } else if (wallModeRef.current) {
          setWallMode(false);
          setSelectedFrame(null);
          setTimeout(() => wallTriggerRef.current?.focus(), 0);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screenExpanded]);

  const stepStory = (dir: -1 | 1) => {
    const list = visibleStories;
    const idx = list.findIndex((s) => s.id === selectedId);
    const nextIdx = idx === -1 ? 0 : (idx + dir + list.length) % list.length;
    setWallMode(false);
    setSelectedFrame(null);
    setSelectedId(list[nextIdx].id);
    setAnnouncement(`Chapter ${list[nextIdx].chapterNumber}: ${list[nextIdx].shortLabel}.`);
  };

  return (
    <div
      id="research-desk"
      data-desk-mode={renderMode}
      data-wall-mode={String(wallMode)}
      data-selected-object={selectedId}
      data-selected-frame={selectedFrame || ''}
      data-inspect-mode={String(inspectMode)}
      data-triangles={perfStats.triangles}
      data-draw-calls={perfStats.calls}
      data-obj-x={activeCoords.x}
      data-obj-z={activeCoords.z}
      data-obj-roty={activeCoords.rotY}
      data-transform-tick={transformTick}
      className="surface-card overflow-hidden"
    >
      {/* Top Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="eyebrow m-0">Language AI Studio</span>
          <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
            · {wallMode ? 'Portrait & Research Wall' : expanded ? '7 Desk Objects' : 'Laptop + Awards + CPU'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            ref={wallTriggerRef}
            type="button"
            onClick={() => {
              const next = !wallMode;
              setWallMode(next);
              setInspectMode(false);
              setSelectedFrame(next ? 'portrait' : null);
              setAnnouncement(next ? 'Viewing portrait and research gallery wall.' : 'Returned to desk view.');
            }}
            aria-pressed={wallMode}
            className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
              wallMode
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white dark:text-slate-950'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            {wallMode ? 'Return to desk' : 'Explore the wall'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !expanded;
              setWallMode(false);
              setSelectedFrame(null);
              setExpanded(next);
              if (!next && !selectedStory.initialOnHero) setSelectedId('laptop');
              setAnnouncement(next ? 'Expanded to full 7-object workbench.' : 'Compact studio view.');
            }}
            aria-expanded={expanded}
            className="rounded border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
          >
            {expanded ? 'Compact Desk' : 'Explore my desk'}
          </button>

          <button
            type="button"
            onClick={() => toggleRenderMode(renderMode === '3d' ? 'static' : '3d')}
            aria-pressed={renderMode === 'static'}
            className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {renderMode === '3d' ? 'Static View' : 'Enable 3D'}
          </button>

          <button
            type="button"
            onClick={resetDesk}
            className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            Reset desk
          </button>
        </div>
      </div>

      {/* Viewport: Three.js Studio or Accessible Static Gallery Fallback */}
      <div className="relative">
        {renderMode === '3d' ? (
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full select-none bg-[var(--surface-subtle)] ${
              expanded || wallMode ? 'h-[380px] sm:h-[440px]' : 'h-[330px] sm:h-[370px]'
            } ${inspectMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
          >
            <div ref={canvasWrapRef} className="absolute inset-0 h-full w-full" />

            {!webglReady && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 p-4">
                <img
                  src={resolvePath(basePath, '/images/awards/award-deans-list-trophy.jpg')}
                  alt="SUTECH Top Academic Achiever Dean's List crystal trophy on emerald glass base"
                  width="220"
                  height="282"
                  className="max-h-full w-auto rounded border border-[var(--border)] object-contain"
                />
                <span className="font-mono text-xs text-[var(--text-muted)]">Loading 3D studio…</span>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[var(--surface-subtle)] p-5">
            <div className="grid items-center gap-4 sm:grid-cols-3">
              <img
                src={resolvePath(basePath, '/images/bakhom-ramzy-portrait.webp')}
                alt="Bakhom Ramzy"
                width="136"
                height="137"
                className="mx-auto h-28 w-28 rounded-lg border border-[var(--border-strong)] object-cover object-top"
              />
              <img
                src={resolvePath(basePath, '/images/awards/award-deans-list-trophy.jpg')}
                alt="Top Academic Achiever Dean's List crystal trophy"
                width="220"
                height="282"
                className="mx-auto h-36 w-auto rounded border border-[var(--border)] bg-[var(--surface)] object-contain p-1"
              />
              <img
                src={resolvePath(basePath, '/images/awards/award-excellence-case.jpg')}
                alt="Award of Excellence crystal plaque in navy case"
                width="220"
                height="227"
                className="mx-auto h-36 w-auto rounded border border-[var(--border)] bg-[var(--surface)] object-contain p-1"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <p className="m-0">
                <strong>Static Studio Gallery:</strong> All interactive labs, research chapters, and
                wall captions remain fully accessible below without WebGL.
              </p>
              {webglError && <span className="font-mono text-[11px] text-[var(--text-muted)]">{webglError}</span>}
              <button type="button" onClick={() => toggleRenderMode('3d')} className="btn-secondary px-3 py-1 text-xs">
                Switch to Interactive 3D
              </button>
            </div>
          </div>
        )}

        {/* Selector Strip: Either Desk Objects OR Gallery Wall Frames */}
        {!wallMode ? (
          <div
            role="group"
            aria-label="Select a desk object"
            className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2"
          >
            {visibleStories.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setAnnouncement(`Selected ${item.shortLabel}.`);
                  }}
                  aria-pressed={active}
                  className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="font-mono text-[10px]">{item.chapterNumber}.</span> {item.shortLabel}
                </button>
              );
            })}
          </div>
        ) : (
          <div
            role="group"
            aria-label="Select a gallery wall frame"
            className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2"
          >
            {wallFrameStories.map((frame) => {
              const active = frame.id === selectedFrame;
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => {
                    setSelectedFrame(frame.id);
                    setAnnouncement(`Viewing wall frame: ${frame.title}.`);
                  }}
                  aria-pressed={active}
                  className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {frame.title.split('—')[0].trim()}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Inspect / Move / Rotate / Zoom Controls Bar */}
      {renderMode === '3d' && !wallMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              ref={inspectTriggerRef}
              type="button"
              onClick={() => setInspectMode((prev) => !prev)}
              aria-pressed={inspectMode}
              className={`rounded border px-2.5 py-1 font-medium ${
                inspectMode
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white dark:text-slate-950'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]'
              }`}
            >
              {inspectMode ? 'Exit Inspect (Esc)' : 'Inspect Object'}
            </button>

            {!inspectMode ? (
              <>
                <button type="button" onClick={() => nudgeObject(-0.4, 0)} aria-label="Move object left" className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  ← Move
                </button>
                <button type="button" onClick={() => nudgeObject(0.4, 0)} aria-label="Move object right" className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  Move →
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => rotateSelected(-0.45)} aria-label="Rotate object left" className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  ↺ Rotate
                </button>
                <button type="button" onClick={() => rotateSelected(0.45)} aria-label="Rotate object right" className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  Rotate ↻
                </button>
                <button type="button" onClick={() => adjustZoom(0.2)} aria-label="Zoom in" className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  Zoom +
                </button>
                <button type="button" onClick={() => adjustZoom(-0.2)} aria-label="Zoom out" className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                  Zoom −
                </button>
              </>
            )}
          </div>

          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {inspectMode ? 'Drag to rotate · Esc to exit' : 'Drag desk objects · Click tiles or frames'}
          </span>
        </div>
      )}

      {/* Synchronized Detail Panel: Wall Frame Story OR Desk Object + Interactive Labs */}
      {wallMode ? (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                Studio Gallery Wall
              </span>
              <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-[var(--text-primary)]">
                {activeFrameStory.title}
              </h2>
              <p className="m-0 mt-0.5 text-xs text-[var(--text-muted)]">{activeFrameStory.caption}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWallMode(false);
                setSelectedFrame(null);
              }}
              className="btn-secondary px-3 py-1 text-xs"
            >
              ← Return to Desk
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {activeFrameStory.story}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <a
              href={resolvePath(basePath, activeFrameStory.destinationHref)}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              {activeFrameStory.destinationLabel} →
            </a>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Move pointer to gently tilt selected frame · Esc to return
            </span>
          </div>
        </div>
      ) : (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                Chapter {selectedStory.chapterNumber} · {selectedStory.period}
              </span>
              <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-[var(--text-primary)]">
                {selectedStory.title}
              </h2>
              <p className="m-0 mt-0.5 text-xs text-[var(--text-muted)]">{selectedStory.roleOrContext}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepStory(-1)}
                className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => stepStory(1)}
                className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                Next →
              </button>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {selectedStory.story}
          </p>

          {/* CHAPTER 1: INTERACTIVE LAPTOP LANGUAGE LAB (Arabic NLP / Encoder Inference / Retrieval) */}
          {selectedId === 'laptop' && (
            <div className="mt-4 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div role="tablist" aria-label="Laptop screen research demos" className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'arabic', label: 'Arabic NLP' },
                      { id: 'inference', label: 'Encoder Inference' },
                      { id: 'retrieval', label: 'Retrieval' },
                    ] as Array<{ id: LaptopTab; label: string }>
                  ).map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      type="button"
                      aria-selected={laptopTab === t.id}
                      onClick={() => setLaptopTab(t.id)}
                      className={`rounded border px-2.5 py-1 text-xs font-medium ${
                        laptopTab === t.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLaptopLidOpen((v) => !v)}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                  >
                    {laptopLidOpen ? 'Standard Lid' : 'Tilt Lid'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreenExpanded((v) => !v)}
                    aria-expanded={screenExpanded}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] text-[var(--accent)]"
                  >
                    {screenExpanded ? 'Close Screen View' : 'Enlarge Screen'}
                  </button>
                </div>
              </div>

              {/* Tab 1: Arabic NLP Illustrative Alignment Exercise */}
              {laptopTab === 'arabic' && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <p className="m-0 font-mono text-[11px] text-[var(--text-muted)]">
                    Illustrative bilingual exercise (not a recorded REGLAT prediction or real model tokenization)
                  </p>
                  <p
                    className="arabic-sample m-0 rounded border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-lg text-[var(--text-primary)]"
                    lang="ar"
                    dir="rtl"
                  >
                    الكتاب على{' '}
                    <span
                      className={
                        arabicFixed
                          ? 'rounded bg-emerald-200/70 px-1.5 font-semibold text-slate-950 dark:bg-emerald-500/30 dark:text-emerald-100'
                          : 'rounded bg-amber-200/70 px-1.5 font-semibold text-slate-950 dark:bg-amber-400/30 dark:text-amber-100'
                      }
                    >
                      الطاولة
                    </span>
                  </p>
                  <p className="m-0 text-sm text-[var(--text-primary)]">
                    English: “The book is on the{' '}
                    <strong className={arabicFixed ? 'text-[var(--accent-secondary)]' : 'text-[var(--chart-warn)]'}>
                      {arabicFixed ? 'table' : 'chair'}
                    </strong>
                    .”
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setArabicFixed((v) => !v)}
                      className="btn-secondary px-3 py-1 text-xs"
                    >
                      {arabicFixed
                        ? 'Reset Mismatch ("chair")'
                        : 'Pick "chair" & Slide "table" into Place'}
                    </button>
                    <a
                      href={resolvePath(basePath, '/research/arabic-machine-translation')}
                      className="text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      Read REGLAT ACL Paper Case Study →
                    </a>
                  </div>
                </div>
              )}

              {/* Tab 2: Encoder Inference (Discrete Batch 1 vs 64) */}
              {laptopTab === 'inference' && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <p className="m-0 font-mono text-[11px] text-[var(--text-muted)]">
                    DistilBERT Encoder Benchmark (96-core CPU, ICAAD 2026) — distinct from generative LLMs
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setProcessorBatch(1)}
                      aria-pressed={processorBatch === 1}
                      className={`rounded border px-2.5 py-1 font-mono text-xs ${
                        processorBatch === 1
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Batch 1 → 5.04×
                    </button>
                    <button
                      type="button"
                      onClick={() => setProcessorBatch(64)}
                      aria-pressed={processorBatch === 64}
                      className={`rounded border px-2.5 py-1 font-mono text-xs ${
                        processorBatch === 64
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Batch 64 → 0.86×
                    </button>
                    <span className="tabular-nums font-mono font-semibold text-[var(--text-primary)]">
                      {processorBatch === 1
                        ? '17.29 vs. 3.43 samples/s (CPU FP32 = 1.00×)'
                        : '54.31 vs. 63.32 samples/s (CPU FP32 = 1.00×)'}
                    </span>
                  </div>
                </div>
              )}

              {/* Tab 3: CloudPilot Post-Leakage Retrieval Evidence Cards */}
              {laptopTab === 'retrieval' && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <p className="m-0 font-mono text-[11px] text-[var(--text-muted)]">
                    CloudPilot Study C (200-query benchmark after title-leakage removal; distinct from Policy Assistant)
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {RETRIEVAL_CARDS.map((card) => {
                      const flipped = !!flippedCards[card.id];
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() =>
                            setFlippedCards((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                          }
                          aria-pressed={flipped}
                          className="rounded border border-[var(--border)] bg-[var(--surface)] p-3 text-left transition-colors hover:border-[var(--accent)]"
                        >
                          <p className="m-0 font-mono text-[10px] uppercase text-[var(--accent-secondary)]">
                            {flipped ? card.rank : 'Flip Evidence Card'}
                          </p>
                          <p className="m-0 mt-1 font-semibold text-[var(--text-primary)]">{card.name}</p>
                          {flipped ? (
                            <>
                              <p className="tabular-nums m-0 mt-1 font-mono text-sm font-bold text-[var(--accent)]">
                                {card.score}
                              </p>
                              <p className="m-0 mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                                {card.explanation}
                              </p>
                            </>
                          ) : (
                            <p className="m-0 mt-1 text-[11px] text-[var(--text-muted)]">
                              Click to reveal post-leakage nDCG@10
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Other Object-Specific Controls */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {selectedId === 'processor' && (
              <div className="flex flex-wrap items-center gap-2 rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs">
                <span className="font-mono text-[11px] text-[var(--text-muted)]">CPU INT8 vs. FP32 (1.00× baseline):</span>
                <button
                  type="button"
                  onClick={() => {
                    setProcessorBatch(1);
                    setLaptopTab('inference');
                  }}
                  aria-pressed={processorBatch === 1}
                  className={`rounded border px-2 py-0.5 font-mono text-xs ${
                    processorBatch === 1
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  Batch 1 → 5.04×
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProcessorBatch(64);
                    setLaptopTab('inference');
                  }}
                  aria-pressed={processorBatch === 64}
                  className={`rounded border px-2 py-0.5 font-mono text-xs ${
                    processorBatch === 64
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  Batch 64 → 0.86×
                </button>
                <span className="tabular-nums font-mono font-semibold text-[var(--text-primary)]">
                  {processorBatch === 1
                    ? '17.29 vs. 3.43 samples/s'
                    : '54.31 vs. 63.32 samples/s'}
                </span>
              </div>
            )}

            {selectedId === 'cloudpilot-layers' && (
              <button
                type="button"
                onClick={() => setLayersSeparated((v) => !v)}
                className="btn-secondary px-3 py-1 text-xs"
              >
                {layersSeparated ? 'Reassemble Layers' : 'Separate Repository Layers'}
              </button>
            )}

            {selectedId === 'hkust-notebook' && (
              <button
                type="button"
                onClick={() => setNotebookOpen((v) => !v)}
                className="btn-secondary px-3 py-1 text-xs"
              >
                {notebookOpen ? 'Close Course Notebook' : 'Open to Course Pages'}
              </button>
            )}

            {selectedId === 'awards' && (
              <>
                <button
                  type="button"
                  onClick={() => setAwardLidTilted((v) => !v)}
                  className="btn-secondary px-3 py-1 text-xs"
                >
                  {awardLidTilted ? 'Reset Case Lid Tilt' : 'Tilt Presentation Lid'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHonorsPhotos((v) => !v)}
                  aria-expanded={showHonorsPhotos}
                  className="btn-secondary px-3 py-1 text-xs"
                >
                  {showHonorsPhotos ? 'Hide Real Award Photos' : 'View Real Award Photos'}
                </button>
              </>
            )}
          </div>

          {selectedId === 'awards' && showHonorsPhotos && (
            <div className="mt-4 grid gap-3 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 sm:grid-cols-2">
              <figure className="m-0">
                <img
                  src={resolvePath(basePath, '/images/awards/award-deans-list-trophy.jpg')}
                  alt="Tilted oval Top Academic Achiever Dean's List crystal trophy on emerald glass base"
                  loading="lazy"
                  className="h-44 w-full rounded border border-[var(--border)] bg-[var(--surface)] object-contain p-1"
                />
                <figcaption className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                  Top Academic Achiever (Dean’s List) crystal trophy on emerald glass base.
                </figcaption>
              </figure>
              <figure className="m-0">
                <img
                  src={resolvePath(basePath, '/images/awards/award-excellence-case.jpg')}
                  alt="Polygonal Award of Excellence crystal plaque in gold-trimmed navy presentation case"
                  loading="lazy"
                  className="h-44 w-full rounded border border-[var(--border)] bg-[var(--surface)] object-contain p-1"
                />
                <figcaption className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                  Award of Excellence crystal plaque in gold-trimmed navy presentation case.
                </figcaption>
              </figure>
            </div>
          )}

          <div className="mt-3.5 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Evidence:</strong> {selectedStory.evidence}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <a
              href={resolvePath(basePath, selectedStory.destinationHref)}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              {selectedStory.destinationLabel} →
            </a>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {selectedStory.interactionHint}
            </span>
          </div>
        </div>
      )}

      {/* Enlarged Accessible Laptop Screen View Modal */}
      {screenExpanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged Laptop Research Demo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-[2px]"
          onClick={() => setScreenExpanded(false)}
        >
          <div
            className="surface-card w-full max-w-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="m-0 font-serif text-lg font-semibold text-[var(--text-primary)]">
                Studio Laptop — Expanded Research View
              </h3>
              <button
                type="button"
                onClick={() => setScreenExpanded(false)}
                className="btn-secondary px-2.5 py-1 text-xs"
              >
                Close (Esc)
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              <p className="m-0">
                <strong>Arabic NLP (Illustrative):</strong>{' '}
                <span className="arabic-sample font-semibold text-[var(--text-primary)]" lang="ar" dir="rtl">
                  الكتاب على الطاولة
                </span>{' '}
                ↔ “The book is on the <strong>{arabicFixed ? 'table' : 'chair'}</strong>.”
              </p>
              <p className="m-0">
                <strong>DistilBERT Encoder (96-core CPU, ICAAD 2026):</strong> Batch 1 ={' '}
                <strong>5.04×</strong> FP32 (17.29 vs. 3.43 samples/s); Batch 64 ={' '}
                <strong>0.86×</strong> FP32 (54.31 vs. 63.32 samples/s); IMDb accuracy 87.16% vs. 87.02%.
              </p>
              <p className="m-0">
                <strong>CloudPilot Retrieval (Study C, 200 queries post-leakage):</strong> Dense{' '}
                <strong>0.414</strong>, RRF <strong>0.334</strong>, BM25 <strong>0.244</strong> nDCG@10.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
