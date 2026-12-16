"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Eye,
  Footprints,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/formatters";

export interface WalkoverRoom {
  id: string;
  name: string;
  dimensions: string;
  areaSqFt: number;
  cameraPos: [number, number, number];
  lookYaw: number;
  lookPitch: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export function getLayoutVariant(unitNumber: string, projectId: string): number {
  const seed = `${projectId}-${unitNumber}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % 4;
}

const VARIANT_PALETTES = [
  { name: "Lakefront Classic", sofa: "#223452", accent: "#D4AF37", wood: "#4D3321", wall: "#F3EFE7" },
  { name: "Mirrored Vastu Wing", sofa: "#1F3A3D", accent: "#C99A3B", wood: "#5C3D28", wall: "#F5F0E6" },
  { name: "Charcoal & Brass Loft", sofa: "#27272A", accent: "#E2BE67", wood: "#3B281B", wall: "#ECE8DF" },
  { name: "Emerald Champagne Suite", sofa: "#1A382E", accent: "#D4AF37", wood: "#68482F", wall: "#F7F3EA" },
];

export function getWalkoverRooms(bhk: string, variant = 0): WalkoverRoom[] {
  const mirrorX = variant % 2 === 1 ? -1 : 1;
  const mx = (x: number) => Number((x * mirrorX).toFixed(2));
  const swapBoundsX = (minX: number, maxX: number) =>
    mirrorX === 1 ? { minX, maxX } : { minX: -maxX, maxX: -minX };
  const myaw = (y: number) => (mirrorX === 1 ? y : -y);

  const base: WalkoverRoom[] = [
    {
      id: "living",
      name: variant === 2 ? "Open Loft Living" : "Living & Dining",
      dimensions: bhk.includes("3") ? "21'0\" × 12'6\"" : "18'6\" × 11'0\"",
      areaSqFt: bhk.includes("3") ? 262 : 204,
      cameraPos: [mx(-3.9), 1.62, variant === 3 ? -1.4 : -2.4],
      lookYaw: myaw(-0.58),
      lookPitch: -0.06,
      bounds: { ...swapBoundsX(-5.5, 1.0), minZ: -3.5, maxZ: 2.5 },
    },
    {
      id: "balcony",
      name: variant === 3 ? "Skyline Deck" : "Lakefront Balcony",
      dimensions: bhk.includes("3") ? "14'0\" × 5'6\"" : "11'0\" × 4'8\"",
      areaSqFt: bhk.includes("3") ? 77 : 51,
      cameraPos: [mx(-2.3), 1.62, 3.25],
      lookYaw: myaw(0.05),
      lookPitch: -0.02,
      bounds: { ...swapBoundsX(-5.5, 0.6), minZ: 2.5, maxZ: 4.3 },
    },
    {
      id: "kitchen",
      name: variant === 2 ? "Island Kitchen" : "Modular Kitchen",
      dimensions: bhk.includes("3") ? "11'6\" × 8'6\"" : "10'6\" × 8'0\"",
      areaSqFt: bhk.includes("3") ? 98 : 84,
      cameraPos: [mx(2.1), 1.62, -1.7],
      lookYaw: myaw(-1.42),
      lookPitch: -0.08,
      bounds: { ...swapBoundsX(1.0, 5.5), minZ: -3.5, maxZ: -0.1 },
    },
    {
      id: "master",
      name: "Master Suite",
      dimensions: bhk.includes("3") ? "14'6\" × 11'6\"" : "13'0\" × 10'8\"",
      areaSqFt: bhk.includes("3") ? 167 : 139,
      cameraPos: [mx(1.9), 1.62, 1.85],
      lookYaw: myaw(-1.45),
      lookPitch: -0.08,
      bounds: { ...swapBoundsX(1.0, 5.5), minZ: 0.1, maxZ: 4.3 },
    },
  ];

  if (!bhk.includes("1")) {
    base.push({
      id: "bed2",
      name: variant === 2 ? "Study / Bedroom 2" : "Bedroom 2",
      dimensions: "11'6\" × 10'0\"",
      areaSqFt: 115,
      cameraPos: [mx(-2.9), 1.62, -4.4],
      lookYaw: myaw(2.85),
      lookPitch: -0.08,
      bounds: { ...swapBoundsX(-5.5, -0.8), minZ: -6.6, maxZ: -3.5 },
    });
  }

  if (bhk.includes("3")) {
    base.push({
      id: "bed3",
      name: "Bedroom 3 (Guest)",
      dimensions: "12'0\" × 10'0\"",
      areaSqFt: 120,
      cameraPos: [mx(2.3), 1.62, -4.4],
      lookYaw: myaw(-2.65),
      lookPitch: -0.08,
      bounds: { ...swapBoundsX(-0.8, 5.5), minZ: -6.6, maxZ: -3.5 },
    });
  }

  return base;
}

// === PROCEDURAL ARCHITECTURAL TEXTURES ===
function createMarbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#EFEAE0";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veins
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.strokeStyle = i % 3 === 0 ? "rgba(180, 155, 110, 0.16)" : "rgba(140, 145, 155, 0.14)";
    ctx.lineWidth = 1 + (i % 3);
    let x = (i * 53) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < 512) {
      y += 24;
      x += Math.sin(y * 0.03 + i) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Tile grout lines (2x2 large-format slabs)
  ctx.strokeStyle = "rgba(160, 152, 138, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(256, 1, 255, 254);
  ctx.strokeRect(1, 256, 254, 255);
  ctx.strokeRect(256, 256, 255, 255);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOakPlankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#9C734B";
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const shade = (row % 3) * 7 - 7;
    ctx.fillStyle = `rgb(${152 + shade}, ${112 + shade}, ${74 + shade})`;
    ctx.fillRect(0, row * plankH, 512, plankH - 2);
    // Wood grain streaks
    for (let g = 0; g < 16; g++) {
      ctx.fillStyle = "rgba(65, 40, 20, 0.09)";
      ctx.fillRect(0, row * plankH + g * 4, 512, 1.5);
    }
    // Plank seam
    ctx.fillStyle = "rgba(45, 28, 14, 0.45)";
    ctx.fillRect(0, row * plankH + plankH - 2, 512, 2);
    const jointX = ((row * 173) % 400) + 50;
    ctx.fillRect(jointX, row * plankH, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFlutedWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = "#4B3322";
    ctx.fillRect(x, 0, 5, 256);
    ctx.fillStyle = "#2A1B11";
    ctx.fillRect(x + 5, 0, 3, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricTexture(baseHex: string, weaveHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = weaveHex;
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 4) {
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTvArtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#0F172A");
  grad.addColorStop(0.55, "#1E3A5F");
  grad.addColorStop(1, "#D4AF37");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "600 26px Georgia, serif";
  ctx.fillText("HOMEVILLA SIGNATURE RESIDENCE", 32, 130);
  ctx.fillStyle = "#F3D58D";
  ctx.font = "400 14px sans-serif";
  ctx.fillText("Architectural Living · Vastu Compliant · Lakefront View", 32, 160);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ThreeFlatWalkover({
  bhk,
  locality,
  unitNumber = "A-101",
  projectId = "PR-101",
  onRoomChange,
}: {
  bhk: string;
  locality: string;
  unitNumber?: string;
  projectId?: string;
  onRoomChange?: (room: WalkoverRoom) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const variant = useMemo(() => getLayoutVariant(unitNumber, projectId), [unitNumber, projectId]);
  const palette = VARIANT_PALETTES[variant];
  const mirrorX = variant % 2 === 1 ? -1 : 1;
  const rooms = useMemo(() => getWalkoverRooms(bhk, variant), [bhk, variant]);

  const [activeRoomId, setActiveRoomId] = useState<string>(rooms[0]?.id ?? "living");
  const [autoWalk, setAutoWalk] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [playerRadar, setPlayerRadar] = useState({ x: -3.9, z: -2.4, yaw: -0.58 });

  const keysRef = useRef<Record<string, boolean>>({});
  const targetGlideRef = useRef<{
    pos: THREE.Vector3;
    yaw: number;
    pitch: number;
  } | null>(null);
  const autoWalkRef = useRef(false);
  autoWalkRef.current = autoWalk;

  const walkToRoom = (room: WalkoverRoom) => {
    setAutoWalk(false);
    setActiveRoomId(room.id);
    onRoomChange?.(room);
    targetGlideRef.current = {
      pos: new THREE.Vector3(...room.cameraPos),
      yaw: room.lookYaw,
      pitch: room.lookPitch,
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebglError("3D WebGL context unavailable on this device.");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // PMREM Real-World Environment Reflections (makes marble, brass, glass & quartz gleam!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;

    // Golden-hour / Twilight Sky Dome
    const skyGeo = new THREE.SphereGeometry(55, 24, 16);
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 128;
    skyCanvas.height = 128;
    const sCtx = skyCanvas.getContext("2d")!;
    const sGrad = sCtx.createLinearGradient(0, 0, 0, 128);
    sGrad.addColorStop(0, "#0A1429");
    sGrad.addColorStop(0.45, "#1E2D4D");
    sGrad.addColorStop(0.75, "#8C584C");
    sGrad.addColorStop(1, "#E8A864");
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 128, 128);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyDome = new THREE.Mesh(
      skyGeo,
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    );
    scene.add(skyDome);

    const camera = new THREE.PerspectiveCamera(
      66,
      container.clientWidth / container.clientHeight,
      0.1,
      90
    );
    const startRoom = rooms[0];
    camera.position.set(...startRoom.cameraPos);
    let yaw = startRoom.lookYaw;
    let pitch = startRoom.lookPitch;

    // Warm Architectural Lighting
    scene.add(new THREE.HemisphereLight("#FFF7E6", "#1E293B", 0.75));
    const sunLight = new THREE.DirectionalLight("#FFD9A0", 1.6);
    sunLight.position.set(-6, 5, 12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    scene.add(sunLight);

    const addWarmSpot = (x: number, y: number, z: number, intensity = 2.6, dist = 10) => {
      const l = new THREE.PointLight("#FFE7C2", intensity, dist, 1.5);
      l.position.set(x, y, z);
      scene.add(l);
      // Recessed ceiling downlight trim
      const fixture = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16),
        new THREE.MeshBasicMaterial({ color: "#FFF8E7" })
      );
      fixture.position.set(x, 2.98, z);
      scene.add(fixture);
    };

    addWarmSpot(-3.4, 2.8, -1.6, 2.8, 11);
    addWarmSpot(-2.2, 2.8, 0.8, 2.8, 11);
    addWarmSpot(3.2, 2.8, -1.8, 2.6, 9);
    addWarmSpot(3.2, 2.8, 2.0, 2.6, 9);
    if (!bhk.includes("1")) addWarmSpot(-3.0, 2.8, -5.0, 2.2, 9);
    if (bhk.includes("3")) addWarmSpot(2.4, 2.8, -5.0, 2.2, 9);

    // Textures & Materials
    const marbleTex = createMarbleTexture();
    const oakTex = createOakPlankTexture();
    const flutedTex = createFlutedWoodTexture();
    const rugTex = createFabricTexture("#D9D1C3", "rgba(120,110,95,0.22)");
    const sofaTex = createFabricTexture(palette.sofa, "rgba(255,255,255,0.06)");
    const linenTex = createFabricTexture("#F5F1E8", "rgba(180,170,155,0.12)");
    const tvArtTex = createTvArtTexture();

    const marbleFloorMat = new THREE.MeshPhysicalMaterial({
      map: marbleTex,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
    });
    const oakFloorMat = new THREE.MeshStandardMaterial({
      map: oakTex,
      roughness: 0.42,
      metalness: 0.02,
    });
    const balconyDeckMat = new THREE.MeshStandardMaterial({
      map: oakTex,
      color: "#8E6F52",
      roughness: 0.65,
    });
    const wallMat = new THREE.MeshStandardMaterial({ color: palette.wall, roughness: 0.85 });
    const baseboardMat = new THREE.MeshStandardMaterial({ color: "#3A281A", roughness: 0.5 });
    const flutedWallMat = new THREE.MeshStandardMaterial({ map: flutedTex, roughness: 0.52 });
    const brassMat = new THREE.MeshStandardMaterial({
      color: palette.accent,
      roughness: 0.22,
      metalness: 0.88,
    });
    const walnutMat = new THREE.MeshStandardMaterial({ color: palette.wood, roughness: 0.42 });
    const sofaMat = new THREE.MeshStandardMaterial({ map: sofaTex, roughness: 0.88 });
    const linenMat = new THREE.MeshStandardMaterial({ map: linenTex, roughness: 0.92 });
    const quartzMat = new THREE.MeshPhysicalMaterial({
      color: "#F8FAFC",
      roughness: 0.14,
      clearcoat: 0.5,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#BAE6FD",
      transparent: true,
      opacity: 0.26,
      roughness: 0.05,
      metalness: 0.1,
      transmission: 0.35,
    });
    const coveGlowMat = new THREE.MeshBasicMaterial({ color: "#FFE8BA" });

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      castShadow = false
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x * mirrorX, y, z);
      m.receiveShadow = true;
      m.castShadow = castShadow;
      scene.add(m);
      return m;
    };

    const minZFloor = bhk.includes("1") ? -3.6 : -6.8;

    // Floors
    addBox(6.8, 0.1, 6.2, -2.2, -0.05, -0.5, marbleFloorMat);
    addBox(4.8, 0.1, 3.6, 3.2, -0.05, -1.8, marbleFloorMat);
    addBox(4.8, 0.1, 4.4, 3.2, -0.05, 2.2, oakFloorMat);
    addBox(6.6, 0.1, 2.0, -2.3, -0.06, 3.5, balconyDeckMat);
    if (!bhk.includes("1")) addBox(4.8, 0.1, 3.3, -3.2, -0.05, -5.15, oakFloorMat);
    if (bhk.includes("3")) addBox(6.4, 0.1, 3.3, 2.4, -0.05, -5.15, oakFloorMat);

    // Ceiling + Warm Cove Lighting Strip in Living Room
    const ceilingMat = new THREE.MeshStandardMaterial({ color: "#FAF8F4", roughness: 0.9 });
    addBox(11.4, 0.12, 2.6 - minZFloor, 0, 3.06, (2.6 + minZFloor) / 2, ceilingMat);
    addBox(5.2, 0.03, 0.06, -2.3, 2.98, -2.8, coveGlowMat);
    addBox(5.2, 0.03, 0.06, -2.3, 2.98, 2.0, coveGlowMat);
    addBox(0.06, 0.03, 4.8, -4.9, 2.98, -0.4, coveGlowMat);
    addBox(0.06, 0.03, 4.8, 0.3, 2.98, -0.4, coveGlowMat);

    // Perimeter Walls + Wooden Skirting
    const H = 3.0;
    addBox(0.16, H, 4.5 - minZFloor, -5.6, H / 2, (4.5 + minZFloor) / 2, wallMat);
    addBox(0.18, 0.1, 4.5 - minZFloor, -5.58, 0.05, (4.5 + minZFloor) / 2, baseboardMat);
    addBox(0.16, H, 4.5 - minZFloor, 5.6, H / 2, (4.5 + minZFloor) / 2, wallMat);
    addBox(0.18, 0.1, 4.5 - minZFloor, 5.58, 0.05, (4.5 + minZFloor) / 2, baseboardMat);
    addBox(11.3, H, 0.16, 0, H / 2, minZFloor, wallMat);
    addBox(4.9, H, 0.16, 3.2, H / 2, 4.4, wallMat);

    // Balcony Glass Railing & Brass Handrail
    addBox(6.6, 1.05, 0.05, -2.3, 0.52, 4.45, glassMat);
    addBox(6.6, 0.05, 0.08, -2.3, 1.06, 4.45, brassMat);

    // Sliding Glass Doors + Velvet Curtain Drapes
    addBox(1.8, H, 0.06, -4.7, H / 2, 2.5, glassMat);
    addBox(1.8, H, 0.06, 0.1, H / 2, 2.5, glassMat);
    addBox(6.6, 0.3, 0.12, -2.3, H - 0.15, 2.5, wallMat);
    // Curtain pleats left & right
    for (let c = 0; c < 4; c++) {
      addBox(0.16, 2.85, 0.22, -5.3 + c * 0.18, 1.42, 2.38, sofaMat, true);
      addBox(0.16, 2.85, 0.22, 0.6 - c * 0.18, 1.42, 2.38, sofaMat, true);
    }

    // Interior Partitions with Doorways
    addBox(0.14, H, 1.2, 1.0, H / 2, -3.0, wallMat);
    addBox(0.14, H, 1.3, 1.0, H / 2, 0.1, wallMat);
    addBox(0.14, H, 1.2, 1.0, H / 2, 3.8, wallMat);
    addBox(0.14, 0.6, 8.0, 1.0, H - 0.3, 0.4, wallMat);
    addBox(4.6, H, 0.14, 3.3, H / 2, 0.0, wallMat);

    if (!bhk.includes("1")) {
      addBox(2.4, H, 0.14, -4.4, H / 2, -3.5, wallMat);
      addBox(1.6, H, 0.14, -1.2, H / 2, -3.5, wallMat);
      addBox(0.14, H, 3.3, -0.8, H / 2, -5.15, wallMat);
      if (bhk.includes("3")) {
        addBox(2.0, H, 0.14, 0.2, H / 2, -3.5, wallMat);
        addBox(2.2, H, 0.14, 4.5, H / 2, -3.5, wallMat);
      }
    }

    // === DETAILED ARCHITECTURAL FURNITURE ===
    // 1. Living Room: Fluted Walnut TV Wall + 65" OLED + Floating Console + Multi-Cushion L-Sofa + Marble Coffee Table
    addBox(3.6, 2.85, 0.06, -5.49, 1.45, -0.1, flutedWallMat);
    addBox(2.05, 1.15, 0.05, -5.42, 1.55, -0.1, new THREE.MeshStandardMaterial({ color: "#0B1120", roughness: 0.2 }));
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.94, 1.04),
      new THREE.MeshBasicMaterial({ map: tvArtTex })
    );
    tvScreen.rotation.y = mirrorX === 1 ? Math.PI / 2 : -Math.PI / 2;
    tvScreen.position.set(-5.39 * mirrorX, 1.55, -0.1);
    scene.add(tvScreen);
    addBox(2.8, 0.36, 0.46, -5.25, 0.36, -0.1, walnutMat, true);
    addBox(2.8, 0.04, 0.48, -5.25, 0.56, -0.1, quartzMat);

    // Woven Area Rug
    addBox(3.4, 0.02, 2.5, -3.2, 0.01, -0.1, new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }));

    // L-Sofa with individual cushions & brass legs
    addBox(0.9, 0.22, 2.5, -2.05, 0.24, -0.1, sofaMat, true);
    addBox(0.24, 0.72, 2.5, -1.7, 0.48, -0.1, sofaMat, true);
    for (let c = 0; c < 3; c++) {
      addBox(0.74, 0.14, 0.78, -2.12, 0.41, -0.9 + c * 0.8, sofaMat, true); // seat cushions
      addBox(0.18, 0.38, 0.72, -1.85, 0.66, -0.9 + c * 0.8, linenMat, true); // back pillows
    }
    addBox(1.3, 0.22, 0.9, -2.7, 0.24, 0.7, sofaMat, true); // chaise
    addBox(1.2, 0.14, 0.84, -2.7, 0.41, 0.7, sofaMat, true);
    // Coffee Table + Brass Tray + Ceramic Vase
    addBox(1.15, 0.05, 0.68, -3.35, 0.38, -0.2, marbleFloorMat, true);
    addBox(1.05, 0.35, 0.04, -3.35, 0.18, -0.2, brassMat);
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 16), brassMat);
    vase.position.set(-3.35 * mirrorX, 0.52, -0.2);
    scene.add(vase);

    // Dining Table + 4 Chairs + Warm Globe Chandelier
    addBox(1.8, 0.06, 1.0, -2.4, 0.76, -2.3, quartzMat, true);
    addBox(0.12, 0.74, 0.5, -2.9, 0.37, -2.3, walnutMat);
    addBox(0.12, 0.74, 0.5, -1.9, 0.37, -2.3, walnutMat);
    const chairPositions: [number, number][] = [
      [-2.8, -2.95], [-2.0, -2.95], [-2.8, -1.65], [-2.0, -1.65],
    ];
    for (const [cx, cz] of chairPositions) {
      addBox(0.46, 0.06, 0.46, cx, 0.46, cz, sofaMat, true);
      addBox(0.46, 0.44, 0.06, cx, 0.68, cz + (cz < -2.3 ? -0.2 : 0.2), sofaMat, true);
      addBox(0.04, 0.44, 0.04, cx - 0.19, 0.22, cz - 0.19, brassMat);
      addBox(0.04, 0.44, 0.04, cx + 0.19, 0.22, cz - 0.19, brassMat);
      addBox(0.04, 0.44, 0.04, cx - 0.19, 0.22, cz + 0.19, brassMat);
      addBox(0.04, 0.44, 0.04, cx + 0.19, 0.22, cz + 0.19, brassMat);
    }
    // Pendant Globes over dining
    for (let g = -1; g <= 1; g++) {
      addBox(0.02, 0.55, 0.02, -2.4 + g * 0.45, 2.7, -2.3, brassMat);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), coveGlowMat);
      globe.position.set((-2.4 + g * 0.45) * mirrorX, 2.38, -2.3);
      scene.add(globe);
    }

    // 2. Balcony Lounge + Multi-Sphere Palm Plant
    addBox(0.75, 0.36, 0.75, -4.1, 0.22, 3.55, walnutMat, true);
    addBox(0.68, 0.12, 0.68, -4.1, 0.44, 3.55, linenMat, true);
    addBox(0.75, 0.36, 0.75, -0.9, 0.22, 3.55, walnutMat, true);
    addBox(0.68, 0.12, 0.68, -0.9, 0.44, 3.55, linenMat, true);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.42, 16), walnutMat);
    pot.position.set(-4.95 * mirrorX, 0.21, 3.85);
    scene.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: "#1E6B3A", roughness: 0.65 });
    for (let p = 0; p < 5; p++) {
      const frond = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), leafMat);
      frond.position.set((-4.95 + (p - 2) * 0.11) * mirrorX, 0.65 + (p % 2) * 0.18, 3.85 + ((p % 3) - 1) * 0.1);
      scene.add(frond);
    }

    // 3. Modular Kitchen (Quartz Counter + Under-cabinet Warm LED + Hob + Chimney + Fridge)
    addBox(3.6, 0.88, 0.7, 3.6, 0.44, -3.15, walnutMat, true);
    addBox(3.6, 0.06, 0.74, 3.6, 0.9, -3.15, quartzMat);
    addBox(0.7, 0.88, 2.2, 5.15, 0.44, -1.7, walnutMat, true);
    addBox(0.74, 0.06, 2.2, 5.15, 0.9, -1.7, quartzMat);
    addBox(3.4, 0.75, 0.38, 3.6, 2.25, -3.3, linenMat);
    addBox(3.3, 0.03, 0.04, 3.6, 1.86, -3.15, coveGlowMat); // Under-cabinet LED!
    addBox(0.75, 0.04, 0.52, 3.8, 0.95, -3.15, new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.1 })); // Glass hob
    addBox(0.8, 0.55, 0.48, 3.8, 2.25, -3.15, new THREE.MeshStandardMaterial({ color: "#94A3B8", metalness: 0.7, roughness: 0.25 })); // Chimney
    addBox(0.85, 1.98, 0.75, 1.55, 0.99, -3.1, new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.6, roughness: 0.25 }), true);

    // 4. Master Suite (Fluted Headboard + Layered King Bed + Pillows + Glowing Lamps + Wardrobe)
    addBox(0.08, 1.5, 2.3, 5.48, 0.85, 2.1, flutedWallMat);
    addBox(2.15, 0.32, 2.2, 4.3, 0.22, 2.1, walnutMat, true);
    addBox(2.0, 0.24, 2.04, 4.3, 0.48, 2.1, linenMat, true);
    addBox(1.3, 0.08, 2.06, 3.9, 0.61, 2.1, sofaMat, true); // Folded navy throw
    addBox(0.45, 0.16, 0.72, 5.05, 0.64, 1.6, linenMat, true); // Pillow 1
    addBox(0.45, 0.16, 0.72, 5.05, 0.64, 2.6, linenMat, true); // Pillow 2
    // Bedside tables + glowing lamps
    for (const lz of [0.75, 3.45]) {
      addBox(0.5, 0.44, 0.5, 5.18, 0.22, lz, walnutMat);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.22, 16), coveGlowMat);
      lampShade.position.set(5.18 * mirrorX, 0.68, lz);
      scene.add(lampShade);
    }
    addBox(0.65, 2.45, 2.2, 1.45, 1.22, 3.15, walnutMat, true);
    addBox(0.02, 2.35, 1.0, 1.79, 1.22, 2.65, brassMat);

    // 5. Bedroom 2 & 3
    if (!bhk.includes("1")) {
      addBox(1.8, 0.3, 2.05, -3.8, 0.2, -5.5, walnutMat, true);
      addBox(1.68, 0.22, 1.95, -3.8, 0.44, -5.5, linenMat, true);
      addBox(0.42, 0.14, 0.65, -3.8, 0.58, -6.15, linenMat, true);
      addBox(1.3, 0.06, 0.6, -1.6, 0.74, -6.2, quartzMat, true);
      addBox(0.06, 0.72, 0.55, -2.18, 0.36, -6.2, brassMat);
      addBox(0.06, 0.72, 0.55, -1.02, 0.36, -6.2, brassMat);
      addBox(0.6, 2.35, 1.6, -5.2, 1.18, -4.6, walnutMat, true);
    }
    if (bhk.includes("3")) {
      addBox(1.8, 0.3, 2.05, 3.6, 0.2, -5.5, walnutMat, true);
      addBox(1.68, 0.22, 1.95, 3.6, 0.44, -5.5, linenMat, true);
      addBox(0.6, 2.35, 1.6, 0.1, 1.18, -5.5, walnutMat, true);
    }

    // Lake & Golden-Hour City Skyline
    const lake = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 40),
      new THREE.MeshPhysicalMaterial({
        color: "#0E294B",
        roughness: 0.08,
        metalness: 0.85,
        clearcoat: 1.0,
      })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(0, -2.0, 24);
    scene.add(lake);

    const bldgMat = new THREE.MeshStandardMaterial({ color: "#121E36", roughness: 0.55 });
    for (let i = 0; i < 16; i++) {
      const bx = -26 + i * 3.5;
      const bh = 9 + ((i * 7) % 15);
      const bz = 28 + (i % 3) * 4;
      addBox(2.3, bh, 2.3, bx, bh / 2 - 2, bz, bldgMat);
      addBox(1.4, 0.14, 2.34, bx, bh - 2.5, bz, coveGlowMat);
      addBox(1.4, 0.14, 2.34, bx, bh - 4.5, bz, coveGlowMat);
    }

    // Controls
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      targetGlideRef.current = null;
      setAutoWalk(false);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      yaw += dx * 0.0045;
      pitch = Math.max(-0.55, Math.min(0.55, pitch + dy * 0.0035));
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysRef.current[k] = true;
        targetGlideRef.current = null;
        setAutoWalk(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    let autoStepIdx = 0;
    let autoTimer = 0;
    let radarTick = 0;
    let lastTime = performance.now();
    let raf = 0;

    const clampPosition = (pos: THREE.Vector3) => {
      pos.x = Math.max(-5.15, Math.min(5.15, pos.x));
      pos.z = Math.max(bhk.includes("1") ? -3.1 : -6.15, Math.min(4.05, pos.z));
      pos.y = 1.62;
    };

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoWalkRef.current) {
        autoTimer += dt;
        const wp = rooms[autoStepIdx % rooms.length];
        if (!targetGlideRef.current) {
          targetGlideRef.current = {
            pos: new THREE.Vector3(...wp.cameraPos),
            yaw: wp.lookYaw,
            pitch: wp.lookPitch,
          };
        }
        if (autoTimer > 4.2) {
          autoTimer = 0;
          autoStepIdx = (autoStepIdx + 1) % rooms.length;
          const nextWp = rooms[autoStepIdx];
          setActiveRoomId(nextWp.id);
          onRoomChange?.(nextWp);
          targetGlideRef.current = {
            pos: new THREE.Vector3(...nextWp.cameraPos),
            yaw: nextWp.lookYaw,
            pitch: nextWp.lookPitch,
          };
        }
      }

      if (targetGlideRef.current) {
        const g = targetGlideRef.current;
        camera.position.lerp(g.pos, Math.min(1, dt * 3.2));
        yaw = yaw + (g.yaw - yaw) * Math.min(1, dt * 3.5);
        pitch = pitch + (g.pitch - pitch) * Math.min(1, dt * 3.5);
        if (camera.position.distanceTo(g.pos) < 0.04 && Math.abs(g.yaw - yaw) < 0.02) {
          if (!autoWalkRef.current) targetGlideRef.current = null;
        }
      } else {
        const speed = 3.2 * dt;
        const turnSpeed = 1.8 * dt;
        const k = keysRef.current;
        if (k["arrowleft"] || k["turnleft"]) yaw += turnSpeed;
        if (k["arrowright"] || k["turnright"]) yaw -= turnSpeed;

        const forward = new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
        const right = new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw));

        if (k["w"] || k["arrowup"] || k["walkforward"]) {
          camera.position.addScaledVector(forward, speed);
        }
        if (k["s"] || k["arrowdown"] || k["walkback"]) {
          camera.position.addScaledVector(forward, -speed);
        }
        if (k["a"]) camera.position.addScaledVector(right, speed);
        if (k["d"]) camera.position.addScaledVector(right, -speed);
        clampPosition(camera.position);
      }

      const lookDir = new THREE.Vector3(
        -Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch)
      );
      camera.lookAt(camera.position.clone().add(lookDir));

      radarTick += dt;
      if (radarTick > 0.1) {
        radarTick = 0;
        setPlayerRadar({ x: camera.position.x, z: camera.position.z, yaw });
        const found = rooms.find(
          (r) =>
            camera.position.x >= r.bounds.minX &&
            camera.position.x <= r.bounds.maxX &&
            camera.position.z >= r.bounds.minZ &&
            camera.position.z <= r.bounds.maxZ
        );
        if (found && found.id !== activeRoomId && !targetGlideRef.current) {
          setActiveRoomId(found.id);
          onRoomChange?.(found);
        }
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bhk, variant]);

  const currentRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];

  const holdKey = (key: string, down: boolean) => {
    keysRef.current[key] = down;
    if (down) {
      targetGlideRef.current = null;
      setAutoWalk(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/35 bg-[#070D19] h-[280px] sm:h-[360px] md:h-[410px]">
        {webglError ? (
          <div className="h-full flex items-center justify-center p-6 text-center text-xs text-[#94A3B8]">
            {webglError}
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
          />
        )}

        {/* Top-Left Live Room HUD */}
        <div className="absolute top-3 left-3 pointer-events-none flex flex-col gap-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#070D19]/80 backdrop-blur-md border border-[#D4AF37]/35 text-xs text-[#F7F4EC]">
            <Footprints className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span className="font-semibold">{currentRoom?.name}</span>
            <span className="text-[#94A3B8] tabular-nums">
              {currentRoom?.dimensions} · {palette.name}
            </span>
          </div>
          <span className="text-[10px] text-[#F3D58D]/90 bg-[#070D19]/75 px-2.5 py-0.5 rounded-lg w-fit">
            Drag to look 360° · W/A/S/D or arrows to walk · {locality} golden-hour view
          </span>
        </div>

        {/* Top-Right Mini-Map Radar */}
        <div className="hidden sm:block absolute top-3 right-3 p-2 rounded-xl bg-[#070D19]/85 backdrop-blur-md border border-[#D4AF37]/30">
          <svg viewBox="-6 -7 12 12" className="w-20 h-20">
            <rect x="-5.6" y="-6.6" width="11.2" height="11.0" fill="none" stroke="#94A3B8" strokeOpacity="0.4" strokeWidth="0.2" />
            <line x1="1.0" y1="-3.5" x2="1.0" y2="4.4" stroke="#94A3B8" strokeOpacity="0.35" strokeWidth="0.15" />
            <line x1="-5.6" y1="2.5" x2="1.0" y2="2.5" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="0.2" />
            <circle cx={playerRadar.x} cy={playerRadar.z} r="0.45" fill="#D4AF37" />
            <line
              x1={playerRadar.x}
              y1={playerRadar.z}
              x2={playerRadar.x - Math.sin(playerRadar.yaw) * 1.4}
              y2={playerRadar.z + Math.cos(playerRadar.yaw) * 1.4}
              stroke="#F3D58D"
              strokeWidth="0.25"
            />
          </svg>
        </div>

        {/* Bottom-Left Auto-Walkover & Reset */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoWalk((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D4AF37] text-[#070D19] text-xs font-semibold shadow-lg hover:brightness-110 transition"
          >
            {autoWalk ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause 3D Walkover
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> Auto-Walkover
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => walkToRoom(rooms[0])}
            title="Reset to entrance"
            className="p-2 rounded-xl bg-[#070D19]/85 text-[#F7F4EC] border border-white/15 hover:border-[#D4AF37]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom-Right On-Screen Walk D-Pad */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-[#070D19]/80 backdrop-blur-md p-1.5 rounded-xl border border-white/15 touch-none select-none">
          <button
            type="button"
            aria-label="Turn left"
            onPointerDown={() => holdKey("turnleft", true)}
            onPointerUp={() => holdKey("turnleft", false)}
            onPointerLeave={() => holdKey("turnleft", false)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-[#D4AF37]/30 text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              aria-label="Walk forward"
              onPointerDown={() => holdKey("walkforward", true)}
              onPointerUp={() => holdKey("walkforward", false)}
              onPointerLeave={() => holdKey("walkforward", false)}
              className="p-1.5 rounded-lg bg-[#D4AF37]/25 hover:bg-[#D4AF37]/50 text-[#F3D58D]"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Walk backward"
              onPointerDown={() => holdKey("walkback", true)}
              onPointerUp={() => holdKey("walkback", false)}
              onPointerLeave={() => holdKey("walkback", false)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-[#D4AF37]/30 text-white"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Turn right"
            onPointerDown={() => holdKey("turnright", true)}
            onPointerUp={() => holdKey("turnright", false)}
            onPointerLeave={() => holdKey("turnright", false)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-[#D4AF37]/30 text-white"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <span className="text-[11px] font-medium text-[var(--text-muted)] shrink-0 inline-flex items-center gap-1 mr-1">
          <Eye className="w-3.5 h-3.5 text-[var(--accent-gold)]" /> Walk to:
        </span>
        {rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            onClick={() => walkToRoom(room)}
            className={cn(
              "shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border transition",
              activeRoomId === room.id
                ? "bg-[var(--accent-gold)] text-[#070D19] border-[var(--accent-gold)] font-semibold"
                : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
            )}
          >
            {room.name}
          </button>
        ))}
        <span className="ml-auto shrink-0 hidden md:inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          <Compass className="w-3.5 h-3.5 text-[var(--accent-gold)]" /> Real-time 3D WebGL
        </span>
      </div>
    </div>
  );
}
