import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as THREE from 'three';
import { deskStories, type DeskObjectId, type DeskStoryItem } from '@data/desk-stories';
import type { BuiltDeskObject } from '@/lib/desk/objects';

interface Props {
  basePath: string;
}

const DESK_BOUNDS = { minX: -4.2, maxX: 4.2, minZ: -1.8, maxZ: 1.7 };
const DRAG_THRESHOLD_PX = 6;
const MODE_STORAGE_KEY = 'br-desk-mode';

function resolvePath(basePath: string, target: string) {
  const cleanBase = basePath.replace(/\/+$/, '');
  const cleanTarget = target.startsWith('/') ? target : `/${target}`;
  return cleanBase ? `${cleanBase}${cleanTarget}` : cleanTarget;
}

export default function ResearchDeskIsland({ basePath }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<DeskObjectId>('awards');
  const [inspectMode, setInspectMode] = useState(false);
  const [renderMode, setRenderMode] = useState<'3d' | 'static'>('3d');
  const [webglReady, setWebglReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  // Story-specific interactive states
  const [processorBatch, setProcessorBatch] = useState<1 | 64>(1);
  const [posScreenPivoted, setPosScreenPivoted] = useState(false);
  const [layersSeparated, setLayersSeparated] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [awardLidTilted, setAwardLidTilted] = useState(false);
  const [showHonorsPhotos, setShowHonorsPhotos] = useState(false);

  // Telemetry & transform readouts for transparency and E2E testing
  const [perfStats, setPerfStats] = useState({ triangles: 0, calls: 0 });
  const [transformTick, setTransformTick] = useState(0);
  const [activeCoords, setActiveCoords] = useState({ x: 0, z: 0, rotY: 0, zoom: 1 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const inspectTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Three.js scene refs (single renderer + shared object registry)
  const threeRef = useRef<typeof THREE | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const objectsRef = useRef<Record<DeskObjectId, BuiltDeskObject> | null>(null);
  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    key: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    tableMat: THREE.MeshStandardMaterial;
  } | null>(null);
  const isVisibleRef = useRef(true);
  const inspectZoomRef = useRef(1);
  const inspectModeRef = useRef(false);
  const selectedIdRef = useRef<DeskObjectId>('awards');
  const expandedRef = useRef(false);

  // Pointer drag state refs
  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    movedPx: number;
    draggedId: DeskObjectId | null;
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

  // Keep refs in sync
  useEffect(() => {
    inspectModeRef.current = inspectMode;
    selectedIdRef.current = selectedId;
    expandedRef.current = expanded;
  }, [inspectMode, selectedId, expanded]);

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
      if (prefersReduced) {
        setRenderMode('static');
      }
    } catch {
      // keep default
    }
  }, []);

  const toggleRenderMode = (next: '3d' | 'static') => {
    setRenderMode(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {}
    setAnnouncement(next === '3d' ? 'Interactive 3D research desk enabled.' : 'Static gallery view enabled.');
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

  // On-demand single frame renderer (stops drawing at rest, offscreen, or hidden tab!)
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
    const T = threeRef.current;
    if (!lights || !scene || !T) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      scene.background = new T.Color(0x0d1526);
      lights.tableMat.color.setHex(0x162238);
      lights.ambient.intensity = 0.65;
      lights.key.color.setHex(0xe2e8f0);
      lights.key.intensity = 1.45;
      lights.rim.color.setHex(0xf59e0b); // Warm rim lighting in dark mode
      lights.rim.intensity = 1.35;
    } else {
      scene.background = new T.Color(0xeef2f6);
      lights.tableMat.color.setHex(0xdbe3ec); // Matte slate surface
      lights.ambient.intensity = 0.95;
      lights.key.color.setHex(0xfffcf5); // Soft daylight
      lights.key.intensity = 1.65;
      lights.rim.color.setHex(0x93c5fd);
      lights.rim.intensity = 0.65;
    }
    requestRender();
  }, [requestRender]);

  const positionCamera = useCallback(() => {
    const camera = cameraRef.current;
    const objs = objectsRef.current;
    if (!camera || !objs) return;

    if (inspectModeRef.current) {
      const target = objs[selectedIdRef.current].root.position;
      const dist = 3.1 / inspectZoomRef.current;
      camera.position.set(target.x, 1.55 / inspectZoomRef.current + 0.55, target.z + dist);
      camera.lookAt(target.x, 0.45, target.z);
    } else if (expandedRef.current) {
      camera.position.set(0, 5.5, 7.6);
      camera.lookAt(0, 0.1, 0);
    } else {
      camera.position.set(0, 3.35, 4.85);
      camera.lookAt(0, 0.35, 0.1);
    }
    requestRender();
  }, [requestRender]);

  const layoutDeskObjects = useCallback(
    (isExpanded: boolean, resetTransforms = false) => {
      const objs = objectsRef.current;
      if (!objs) return;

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
      positionCamera();
      syncSelectedReadout(selectedIdRef.current);
    },
    [positionCamera, syncSelectedReadout]
  );

  // Lazy-load Three.js inside client island when 3D mode is active
  useEffect(() => {
    if (renderMode !== '3d') return;
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let domEl: HTMLCanvasElement | null = null;

    const handleVisibility = () => {
      if (!document.hidden) requestRender();
    };

    async function initThree() {
      const host = canvasWrapRef.current;
      if (!host) return;

      try {
        const [T, { buildAllDeskObjects }] = await Promise.all([
          import('three'),
          import('@/lib/desk/objects'),
        ]);
        if (cancelled) return;

        threeRef.current = T;
        const width = Math.max(host.clientWidth, 300);
        const height = Math.max(host.clientHeight, 320);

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

        domEl = renderer.domElement;
        domEl.style.width = '100%';
        domEl.style.height = '100%';
        domEl.style.display = 'block';
        domEl.style.touchAction = 'pan-y';
        domEl.setAttribute('aria-label', 'Interactive 3D research desk canvas');
        domEl.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          setWebglError('WebGL context lost — switched to static fallback.');
          setRenderMode('static');
        });

        host.innerHTML = '';
        host.appendChild(domEl);

        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(38, width / height, 0.1, 40);

        // Lighting
        const ambient = new T.AmbientLight(0xffffff, 0.9);
        scene.add(ambient);

        const key = new T.DirectionalLight(0xfffcf5, 1.65);
        key.position.set(4.5, 8.5, 5.5);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.near = 1;
        key.shadow.camera.far = 22;
        key.shadow.camera.left = -6.5;
        key.shadow.camera.right = 6.5;
        key.shadow.camera.top = 5;
        key.shadow.camera.bottom = -5;
        key.shadow.bias = -0.0005;
        scene.add(key);

        const rim = new T.DirectionalLight(0x93c5fd, 0.65);
        rim.position.set(-5.5, 4.5, -4.5);
        scene.add(rim);

        // Matte slate tabletop with grounded shadows
        const tableMat = new T.MeshStandardMaterial({
          color: 0xdbe3ec,
          roughness: 0.88,
          metalness: 0.04,
        });
        const tableGeo = new T.BoxGeometry(11.5, 0.24, 5.6);
        const table = new T.Mesh(tableGeo, tableMat);
        table.position.set(0, -0.12, 0);
        table.receiveShadow = true;
        table.name = 'desk-surface';
        scene.add(table);

        // Subtle brass front edge rail on the desk
        const rail = new T.Mesh(
          new T.BoxGeometry(11.5, 0.04, 0.05),
          new T.MeshStandardMaterial({ color: 0xcfa45a, roughness: 0.3, metalness: 0.8 })
        );
        rail.position.set(0, -0.02, 2.81);
        scene.add(rail);

        // Build all 7 objects once and register in shared registry
        const built = buildAllDeskObjects(T);
        for (const obj of Object.values(built)) {
          scene.add(obj.root);
        }

        rendererRef.current = renderer;
        sceneRef.current = scene;
        cameraRef.current = camera;
        objectsRef.current = built;
        lightsRef.current = { ambient, key, rim, tableMat };

        applyThemeLighting();
        layoutDeskObjects(expandedRef.current, true);
        setWebglReady(true);
        setWebglError(null);

        // Theme watcher
        themeObserver = new MutationObserver(() => applyThemeLighting());
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });

        // Offscreen pause
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            isVisibleRef.current = entries[0]?.isIntersecting ?? true;
            if (isVisibleRef.current) requestRender();
          },
          { threshold: 0.05 }
        );
        intersectionObserver.observe(host);
        document.addEventListener('visibilitychange', handleVisibility);

        // Responsive resize
        resizeObserver = new ResizeObserver(() => {
          if (!rendererRef.current || !cameraRef.current || !canvasWrapRef.current) return;
          const w = Math.max(canvasWrapRef.current.clientWidth, 280);
          const h = Math.max(canvasWrapRef.current.clientHeight, 300);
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

      // Dispose all Three.js geometries, materials, textures, and renderer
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
      objectsRef.current = null;
      setWebglReady(false);
    };
  }, [renderMode, applyThemeLighting, layoutDeskObjects, requestRender]);

  // Sync expanded mode & camera
  useEffect(() => {
    if (!webglReady) return;
    layoutDeskObjects(expanded, false);
  }, [expanded, webglReady, layoutDeskObjects]);

  useEffect(() => {
    if (!webglReady) return;
    positionCamera();
    syncSelectedReadout(selectedId);
  }, [inspectMode, selectedId, webglReady, positionCamera, syncSelectedReadout]);

  // Sync story-specific 3D mechanical states
  useEffect(() => {
    const objs = objectsRef.current;
    if (!objs) return;

    // 1. POS screen pivot
    const posPivot = objs.pos.parts?.posScreenPivot;
    if (posPivot) posPivot.rotation.x = posScreenPivoted ? -0.62 : -0.25;

    // 2. Award case lid subtle tilt (never closes through tray)
    const lid = objs.awards.parts?.awardLid;
    if (lid) lid.rotation.x = awardLidTilted ? -0.34 : -0.17;

    // 3. Processor Batch 1 vs 64 LED indicator
    const led = objs.processor.parts?.processorLed;
    if (led) {
      const hex = processorBatch === 1 ? 0x0f766e : 0xd97706;
      led.color.setHex(hex);
      led.emissive.setHex(hex);
    }

    // 4. HKUST(GZ) travel notebook open/close
    const hkPivot = objs['hkust-notebook'].parts?.hkustCoverPivot;
    if (hkPivot) hkPivot.rotation.z = notebookOpen ? 2.85 : 0.06;

    // 5. CloudPilot repository stack separation
    const layers = objs['cloudpilot-layers'].parts?.cloudLayers;
    if (layers) {
      const baseHeights = [0.08, 0.25, 0.42, 0.59];
      layers.forEach((layer, idx) => {
        layer.position.y = layersSeparated ? 0.08 + idx * 0.46 : baseHeights[idx];
        layer.position.x = layersSeparated ? (idx - 1.5) * 0.14 : 0;
      });
    }

    requestRender();
  }, [
    posScreenPivoted,
    awardLidTilted,
    processorBatch,
    notebookOpen,
    layersSeparated,
    webglReady,
    requestRender,
  ]);

  // Collision prevention + bounded plane + nearest slot snapping on release
  const clampAndResolvePosition = (id: DeskObjectId, x: number, z: number, snap = false) => {
    const objs = objectsRef.current;
    if (!objs) return { x, z };
    let nx = Math.min(DESK_BOUNDS.maxX, Math.max(DESK_BOUNDS.minX, x));
    let nz = Math.min(DESK_BOUNDS.maxZ, Math.max(DESK_BOUNDS.minZ, z));

    // Prevent overlap against other visible desk objects
    const myRadius = objs[id].radius;
    for (const other of Object.values(objs)) {
      if (other.id === id || !other.root.visible) continue;
      const dx = nx - other.root.position.x;
      const dz = nz - other.root.position.z;
      const dist = Math.hypot(dx, dz);
      const minDist = (myRadius + other.radius) * 0.78;
      if (dist < minDist && dist > 0.0001) {
        const push = (minDist - dist) / dist;
        nx = Math.min(DESK_BOUNDS.maxX, Math.max(DESK_BOUNDS.minX, nx + dx * push));
        nz = Math.min(DESK_BOUNDS.maxZ, Math.max(DESK_BOUNDS.minZ, nz + dz * push));
      }
    }

    // Gentle magnetic snap to clean grid / nearest free desk spot on release
    if (snap) {
      nx = Math.round(nx * 4) / 4;
      nz = Math.round(nz * 4) / 4;
    }

    return { x: nx, z: nz };
  };

  // Pointer handlers on canvas (supports drag-on-desk vs Inspect-mode rotation)
  const getRayIntersections = (clientX: number, clientY: number) => {
    const T = threeRef.current;
    const camera = cameraRef.current;
    const dom = rendererRef.current?.domElement;
    const objs = objectsRef.current;
    if (!T || !camera || !dom || !objs) return null;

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

    const visibleRoots = Object.values(objs)
      .filter((o) => o.root.visible)
      .map((o) => o.root);
    const hits = raycaster.intersectObjects(visibleRoots, true);

    let hitId: DeskObjectId | null = null;
    if (hits.length > 0) {
      let cur: THREE.Object3D | null = hits[0].object;
      while (cur) {
        if (cur.name.startsWith('obj-')) {
          hitId = cur.name.replace('obj-', '') as DeskObjectId;
          break;
        }
        cur = cur.parent;
      }
    }

    return { hitId, planeHit };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (renderMode !== '3d' || !webglReady) return;
    // On touch devices, keep native scroll unless in Inspect mode or tapping an object directly
    const result = getRayIntersections(e.clientX, e.clientY);
    if (!result) return;

    if (inspectModeRef.current) {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        movedPx: 0,
        draggedId: selectedIdRef.current,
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
        grabOffsetX: root.position.x - result.planeHit.x,
        grabOffsetZ: root.position.z - result.planeHit.z,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ps = pointerStateRef.current;
    if (!ps.active || !ps.draggedId || !objectsRef.current) return;

    const dxTotal = e.clientX - ps.startX;
    const dyTotal = e.clientY - ps.startY;
    ps.movedPx = Math.hypot(dxTotal, dyTotal);

    if (inspectModeRef.current) {
      const root = objectsRef.current[ps.draggedId].root;
      const dx = e.clientX - ps.lastX;
      const dy = e.clientY - ps.lastY;
      root.rotation.y += dx * 0.012;
      root.rotation.x = Math.max(-0.8, Math.min(0.8, root.rotation.x + dy * 0.008));
      ps.lastX = e.clientX;
      ps.lastY = e.clientY;
      requestRender();
      syncSelectedReadout(ps.draggedId);
      return;
    }

    // Touch devices should scroll natively unless explicitly using on-screen move/inspect controls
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
    const moved = ps.movedPx;
    pointerStateRef.current.active = false;
    pointerStateRef.current.draggedId = null;

    if (!draggedId || !objectsRef.current) return;

    if (moved <= DRAG_THRESHOLD_PX) {
      // Genuine click/tap: select object & open details
      setSelectedId(draggedId);
      const story = deskStories.find((s) => s.id === draggedId);
      if (story) setAnnouncement(`Selected ${story.shortLabel}.`);
    } else if (!inspectModeRef.current) {
      // Snap to nearest clean spot on release; NEVER activate link
      const root = objectsRef.current[draggedId].root;
      const snapped = clampAndResolvePosition(draggedId, root.position.x, root.position.z, true);
      root.position.set(snapped.x, 0, snapped.z);
      requestRender();
      syncSelectedReadout(draggedId);
      setAnnouncement(`Moved ${draggedId} on the desk.`);
    }
  };

  // Keyboard & on-screen transform controls (equivalent for touch & keyboard users)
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

  const rotateSelected = (dYaw: number, dPitch = 0) => {
    const objs = objectsRef.current;
    if (!objs) return;
    const root = objs[selectedId].root;
    root.rotation.y += dYaw;
    root.rotation.x = Math.max(-0.8, Math.min(0.8, root.rotation.x + dPitch));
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
    setPosScreenPivoted(false);
    setLayersSeparated(false);
    setNotebookOpen(false);
    setAwardLidTilted(false);
    setProcessorBatch(1);
    layoutDeskObjects(expandedRef.current, true);
    setAnnouncement('Desk positions, camera, and object poses reset.');
  }, [layoutDeskObjects]);

  // Escape exits Inspect mode and restores focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inspectModeRef.current) {
        setInspectMode(false);
        setAnnouncement('Exited inspect mode.');
        setTimeout(() => inspectTriggerRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const stepStory = (dir: -1 | 1) => {
    const list = visibleStories;
    const idx = list.findIndex((s) => s.id === selectedId);
    const nextIdx = idx === -1 ? 0 : (idx + dir + list.length) % list.length;
    setSelectedId(list[nextIdx].id);
    setAnnouncement(`Chapter ${list[nextIdx].chapterNumber}: ${list[nextIdx].shortLabel}.`);
  };

  return (
    <div
      ref={containerRef}
      id="research-desk"
      data-desk-mode={renderMode}
      data-selected-object={selectedId}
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
          <span className="eyebrow m-0">Interactive Research Desk</span>
          <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
            · {expanded ? '7 Objects (Full Workbench)' : '3 Featured Objects'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = !expanded;
              setExpanded(next);
              if (!next && !selectedStory.initialOnHero) setSelectedId('awards');
              setAnnouncement(next ? 'Expanded to full 7-object workbench.' : 'Collapsed to 3 featured desk objects.');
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

      {/* Viewport: Three.js Canvas or Static Award Still */}
      <div className="relative">
        {renderMode === '3d' ? (
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full select-none bg-[var(--surface-subtle)] ${
              expanded ? 'h-[360px] sm:h-[420px]' : 'h-[300px] sm:h-[340px]'
            } ${inspectMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
          >
            {/* Dedicated empty mount node for Three.js WebGL canvas (no React children) */}
            <div ref={canvasWrapRef} className="absolute inset-0 h-full w-full" />

            {/* Initial real award still before WebGL mounts (zero CLS) */}
            {!webglReady && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 p-4">
                <img
                  src={resolvePath(basePath, '/images/awards/award-deans-list-trophy.jpg')}
                  alt="SUTECH Top Academic Achiever Dean's List crystal trophy on emerald glass base"
                  width="220"
                  height="282"
                  className="max-h-full w-auto rounded border border-[var(--border)] object-contain shadow-xs"
                />
                <span className="font-mono text-xs text-[var(--text-muted)]">Loading 3D desk…</span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid items-center gap-4 bg-[var(--surface-subtle)] p-5 sm:grid-cols-2">
            <img
              src={resolvePath(basePath, '/images/awards/award-deans-list-trophy.jpg')}
              alt="SUTECH Top Academic Achiever Dean's List crystal trophy on emerald base"
              width="280"
              height="360"
              className="mx-auto max-h-60 w-auto rounded border border-[var(--border)] object-contain"
            />
            <div className="space-y-2 text-xs text-[var(--text-secondary)]">
              <p className="m-0 font-serif text-base font-semibold text-[var(--text-primary)]">
                Static Research Desk Mode
              </p>
              <p className="m-0">
                All seven chapters—from the July 2024 ACT POS internship through HKUST(GZ), SUTECH
                honors, DistilBERT INT8 benchmarking, and CloudPilot—are fully accessible below
                without WebGL.
              </p>
              {webglError && (
                <p className="m-0 font-mono text-[11px] text-[var(--text-muted)]">{webglError}</p>
              )}
              <button
                type="button"
                onClick={() => toggleRenderMode('3d')}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Switch to Interactive 3D
              </button>
            </div>
          </div>
        )}

        {/* Short visible HTML labels / selector strip for visible objects */}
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
                <span className="font-mono text-[10px]">{item.chapterNumber}.</span>{' '}
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inspect / Keyboard / Touch Object Controls Bar (when 3D is active) */}
      {renderMode === '3d' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              ref={inspectTriggerRef}
              type="button"
              onClick={() => {
                setInspectMode((prev) => !prev);
                setAnnouncement(!inspectMode ? `Inspecting ${selectedStory.shortLabel}. Press Escape to close.` : 'Exited inspect mode.');
              }}
              aria-pressed={inspectMode}
              className={`rounded border px-2.5 py-1 font-medium ${
                inspectMode
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white dark:text-slate-950'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]'
              }`}
            >
              {inspectMode ? 'Exit Inspect (Esc)' : 'Inspect Object'}
            </button>

            {/* On-screen & keyboard-accessible Move / Rotate / Zoom controls */}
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
            {inspectMode
              ? 'Drag to rotate · Esc to exit'
              : 'Drag objects on desk · Click to read'}
          </span>
        </div>
      )}

      {/* Synchronized HTML Detail Panel (Readable outside canvas + screen-reader accessible) */}
      <div className="border-t border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
              Chapter {selectedStory.chapterNumber} · {selectedStory.period}
            </span>
            <h2 className="m-0 mt-1 font-serif text-lg font-semibold text-[var(--text-primary)]">
              {selectedStory.title}
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[var(--text-muted)]">
              {selectedStory.roleOrContext}
            </p>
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

        {/* Story-Specific Interactive Controls */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {selectedId === 'pos' && (
            <button
              type="button"
              onClick={() => setPosScreenPivoted((v) => !v)}
              className="btn-secondary px-3 py-1 text-xs"
            >
              {posScreenPivoted ? 'Restore Display Angle' : 'Pivot POS Display'}
            </button>
          )}

          {selectedId === 'processor' && (
            <div className="flex flex-wrap items-center gap-2 rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">Measured CPU INT8 vs. FP32 (1.00× baseline):</span>
              <button
                type="button"
                onClick={() => setProcessorBatch(1)}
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
                onClick={() => setProcessorBatch(64)}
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
                  ? '17.29 vs. 3.43 samples/s (CPU FP32 = 1.00×)'
                  : '54.31 vs. 63.32 samples/s (CPU FP32 = 1.00×)'}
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

        {/* Optional Honors Gallery (only the 2 approved extracted trophy photos) */}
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
            Interpretive 3D studio model · {selectedStory.interactionHint}
          </span>
        </div>
      </div>

      {/* Live region for sparse accessibility announcements */}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
