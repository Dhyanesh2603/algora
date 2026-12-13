import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computeSwapArc,
  detectArrayOriginMap,
  easeInOutCubic,
  easeOutExpo,
  impulseEnvelope,
  lerp,
} from '../engine/motionPhysics';
import {
  ArrayVisualState,
  BitsVisualState,
  BoardVisualState,
  DpGridVisualState,
  GeometryVisualState,
  GraphVisualState,
  HashTableVisualState,
  IntervalsVisualState,
  LinkedListVisualState,
  StackQueueVisualState,
  StringVisualState,
  TraceStep,
  TreeVisualState,
  VisualState,
} from '../engine/types';
import { getStepMotionDuration, springEase } from '../engine/motionPhysics';

export type CameraPreset = 'iso' | 'front' | 'top' | 'hero';

interface Stage3DViewportProps {
  step: TraceStep;
  speed?: number;
  isDark?: boolean;
  cameraPreset: CameraPreset;
  cameraResetNonce: number;
  zoomNonce: { dir: -1 | 1; seq: number };
  canvasRef?: React.MutableRefObject<HTMLCanvasElement | null>;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [7.5, 8.2, 12.6], target: [0, 1.3, 0] },
  front: { pos: [0, 3.8, 14.8], target: [0, 1.6, 0] },
  top: { pos: [0, 15.8, 3.2], target: [0, 0.2, 0] },
  hero: { pos: [-9.2, 4.4, 10.2], target: [0, 1.5, 0] },
};

interface Scene3DPalette {
  isDark: boolean;
  bg: number;
  plinth: number;
  gridMajor: number;
  gridMinor: number;
  slate: number;
  cobalt: number;
  ochre: number;
  vermilion: number;
  viridian: number;
  indigo: number;
  ivory: number;
  darkSlate: number;
  metal: number;
  edgeDefault: number;
  edgeRejected: number;
  stem: number;
  wall: number;
  boardVisited: number;
  boardOdd: number;
  boardEven: number;
  bitOne: number;
  labelBg: string;
  labelBorder: string;
  labelFg: string;
  labelMutedFg: string;
  labelActiveFg: string;
  labelActiveBorder: string;
  labelCompareFg: string;
  labelCompareBorder: string;
  labelSwapFg: string;
  labelSwapBg: string;
  labelSwapBorder: string;
  labelSettledFg: string;
  labelSettledBorder: string;
  labelPivotFg: string;
  labelPivotBorder: string;
  badgeInkOnColor: string;
}

const LIGHT_3D_PALETTE: Scene3DPalette = {
  isDark: false,
  bg: 0xf1f3ee,
  plinth: 0xe6e9e2,
  gridMajor: 0xc9cec4,
  gridMinor: 0xdce0d8,
  slate: 0x2f3640,
  cobalt: 0x1d4ed8,
  ochre: 0xc26b08,
  vermilion: 0xc82829,
  viridian: 0x0d7a68,
  indigo: 0x4338ca,
  ivory: 0xfafbf9,
  darkSlate: 0x1a1e24,
  metal: 0xd9dde3,
  edgeDefault: 0x9aa1a8,
  edgeRejected: 0xd9ddd5,
  stem: 0xc9cec4,
  wall: 0x262b32,
  boardVisited: 0xdce0d8,
  boardOdd: 0xe8ebe4,
  boardEven: 0xfafbf9,
  bitOne: 0x1a1e24,
  labelBg: 'rgba(255,255,255,0.95)',
  labelBorder: '#C9CEC4',
  labelFg: '#16181A',
  labelMutedFg: '#788089',
  labelActiveFg: '#1D4ED8',
  labelActiveBorder: '#1D4ED8',
  labelCompareFg: '#92400E',
  labelCompareBorder: '#C26B08',
  labelSwapFg: '#991B1B',
  labelSwapBg: 'rgba(253,236,236,0.95)',
  labelSwapBorder: '#C82829',
  labelSettledFg: '#0F5C4F',
  labelSettledBorder: '#0D7A68',
  labelPivotFg: '#3730A3',
  labelPivotBorder: '#4338CA',
  badgeInkOnColor: '#FFFFFF',
};

const DARK_3D_PALETTE: Scene3DPalette = {
  isDark: true,
  bg: 0x0d1016,
  plinth: 0x151a23,
  gridMajor: 0x2a3342,
  gridMinor: 0x1a202c,
  slate: 0x5c697d,
  cobalt: 0x5b9bff,
  ochre: 0xf5a623,
  vermilion: 0xf86b6b,
  viridian: 0x2dd4b8,
  indigo: 0x9b8cff,
  ivory: 0x252d3c,
  darkSlate: 0x090b10,
  metal: 0x98a4b8,
  edgeDefault: 0x4e596d,
  edgeRejected: 0x242b38,
  stem: 0x2e3747,
  wall: 0x080a0f,
  boardVisited: 0x1f2633,
  boardOdd: 0x181e29,
  boardEven: 0x232c3b,
  bitOne: 0xdbe3ef,
  labelBg: 'rgba(18,21,26,0.92)',
  labelBorder: '#2C3442',
  labelFg: '#EDF0F5',
  labelMutedFg: '#8B95A6',
  labelActiveFg: '#93C0FF',
  labelActiveBorder: '#5B9BFF',
  labelCompareFg: '#FCD07A',
  labelCompareBorder: '#F5A623',
  labelSwapFg: '#FCA5A5',
  labelSwapBg: 'rgba(51,21,25,0.94)',
  labelSwapBorder: '#F86B6B',
  labelSettledFg: '#6EE7D5',
  labelSettledBorder: '#2DD4B8',
  labelPivotFg: '#C4BAFF',
  labelPivotBorder: '#9B8CFF',
  badgeInkOnColor: '#0B0D10',
};

function get3DPalette(isDark: boolean): Scene3DPalette {
  return isDark ? DARK_3D_PALETTE : LIGHT_3D_PALETTE;
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createLabelSprite(
  text: string,
  fg = '#16181A',
  bg = 'rgba(255,255,255,0.92)',
  border = '#D9DDD5',
  scale = 1.05
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const fontSize = 44;
  const display = text.length > 14 ? `${text.slice(0, 13)}…` : text;
  const padX = 24;
  const w = Math.max(96, Math.min(460, display.length * 28 + padX * 2));
  const h = 76;
  canvas.width = w;
  canvas.height = h;

  if (ctx) {
    const r = 16;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(r, 4);
    ctx.lineTo(w - r, 4);
    ctx.quadraticCurveTo(w - 4, 4, w - 4, r);
    ctx.lineTo(w - 4, h - r);
    ctx.quadraticCurveTo(w - 4, h - 4, w - r, h - 4);
    ctx.lineTo(r, h - 4);
    ctx.quadraticCurveTo(4, h - 4, 4, h - r);
    ctx.lineTo(4, r);
    ctx.quadraticCurveTo(4, 4, r, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = `700 ${fontSize}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(display, w / 2, h / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const aspect = w / h;
  sprite.scale.set(0.68 * aspect * scale, 0.68 * scale, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      }
    }
  });
}

function createCylinderBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  color: number,
  emissive = 0x000000
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(0.001, dir.length());
  const geo = new THREE.CylinderGeometry(radius, radius, len, 12);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: emissive ? 0.35 : 0,
    roughness: 0.32,
    metalness: 0.35,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  return mesh;
}

function makeCompositePillar(
  w: number,
  h: number,
  d: number,
  bodyColor: number,
  emissiveHex: number,
  castShadow: boolean,
  pal: Scene3DPalette
): THREE.Group {
  const group = new THREE.Group();
  const baseH = 0.14;
  const capH = 0.09;
  const shaftH = Math.max(0.16, h - baseH - capH);

  // 1. Machined dark plinth shoe (sits flush at y = 0)
  const baseGeo = new THREE.BoxGeometry(w * 1.06, baseH, d * 1.06);
  const baseMat = new THREE.MeshStandardMaterial({
    color: pal.darkSlate,
    roughness: 0.72,
    metalness: 0.18,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = baseH / 2;
  baseMesh.castShadow = castShadow;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // 2. Main semantic column shaft
  const shaftGeo = new THREE.BoxGeometry(w, shaftH, d);
  const shaftMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    emissive: emissiveHex,
    emissiveIntensity: emissiveHex ? (pal.isDark ? 0.28 : 0.22) : 0,
    roughness: 0.32,
    metalness: 0.14,
  });
  const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
  shaftMesh.position.y = baseH + shaftH / 2;
  shaftMesh.castShadow = castShadow;
  shaftMesh.receiveShadow = true;
  group.add(shaftMesh);

  // 3. Brushed metallic crown bezel
  const capGeo = new THREE.BoxGeometry(w * 0.94, capH, d * 0.94);
  const capMat = new THREE.MeshStandardMaterial({
    color: pal.metal,
    roughness: 0.18,
    metalness: 0.72,
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = baseH + shaftH + capH / 2;
  capMesh.castShadow = castShadow;
  group.add(capMesh);

  return group;
}

function makeCompositeNodeOrb(
  radius: number,
  color: number,
  emissive: number,
  ringColor: number,
  castShadow: boolean,
  pal: Scene3DPalette
): THREE.Group {
  const g = new THREE.Group();

  // 1. Pedestal base ring
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.82, radius * 0.96, 0.12, 20),
    new THREE.MeshStandardMaterial({ color: pal.darkSlate, roughness: 0.65, metalness: 0.25 })
  );
  base.position.y = -radius - 0.08;
  base.receiveShadow = true;
  g.add(base);

  // 2. Core ceramic-gloss sphere
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 18),
    new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: emissive ? (pal.isDark ? 0.3 : 0.26) : 0,
      roughness: 0.22,
      metalness: 0.12,
    })
  );
  orb.castShadow = castShadow;
  orb.receiveShadow = true;
  g.add(orb);

  // 3. Brushed metallic equatorial collar
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.12, radius * 0.09, 10, 28),
    new THREE.MeshStandardMaterial({ color: ringColor, roughness: 0.2, metalness: 0.78 })
  );
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  return g;
}

function buildArray3D(
  root: THREE.Group,
  state: ArrayVisualState,
  prev: ArrayVisualState | null,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const {
    values,
    comparing = [],
    swapping = null,
    sorted = [],
    active = [],
    pivot = null,
    windowRange = null,
    partitionRange = null,
    pointers = {},
    auxArray,
    barMode = true,
  } = state;

  const n = Math.max(values.length, 1);
  const spacing = Math.min(1.38, 12.2 / n);
  const barW = spacing * 0.68;
  const barD = barMode ? Math.min(0.95, barW * 0.92) : 1.05;
  const totalW = (n - 1) * spacing;
  const slotX = (idx: number) => -totalW / 2 + idx * spacing;

  const absMax = Math.max(
    ...values.map((v) => Math.abs(v)),
    ...(prev ? prev.values.map((v) => Math.abs(v)) : []),
    10
  );

  const cmpSet = new Set(comparing);
  const swapSet = new Set(swapping ? [swapping[0], swapping[1]] : []);
  const sortedSet = new Set(sorted);
  const prevSortedSet = new Set(prev?.sorted ?? []);
  const activeSet = new Set(active);
  const originMap = detectArrayOriginMap(prev?.values, values, swapping);
  const pop = impulseEnvelope(t);

  // 3D Stage Rail Track beneath bars
  const track = new THREE.Mesh(
    new THREE.BoxGeometry(totalW + spacing * 1.4, 0.14, 2.2),
    new THREE.MeshStandardMaterial({ color: pal.plinth, roughness: 0.78, metalness: 0.08 })
  );
  track.position.set(0, -0.07, 0);
  track.receiveShadow = true;
  root.add(track);

  // 3D Sliding Window glass enclosure
  if (windowRange) {
    const prevW = prev?.windowRange;
    const x1 = lerp(prevW ? slotX(prevW[0]) : slotX(windowRange[0]), slotX(windowRange[0]), spring);
    const x2 = lerp(prevW ? slotX(prevW[1]) : slotX(windowRange[1]), slotX(windowRange[1]), spring);
    const w = Math.max(spacing, x2 - x1 + spacing * 0.95);
    const winMesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, barMode ? 4.4 : 1.9, 1.85),
      new THREE.MeshStandardMaterial({
        color: pal.cobalt,
        transparent: true,
        opacity: pal.isDark ? 0.18 : 0.14,
        roughness: 0.25,
        depthWrite: false,
      })
    );
    winMesh.position.set((x1 + x2) / 2, barMode ? 2.2 : 0.95, 0);
    root.add(winMesh);
  }

  // 3D Partition Rail Bar
  if (partitionRange) {
    const x1 = slotX(partitionRange[0]) - barW * 0.5;
    const x2 = slotX(partitionRange[1]) + barW * 0.5;
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.4, x2 - x1), 0.1, 0.14),
      new THREE.MeshStandardMaterial({ color: pal.indigo, roughness: 0.3, metalness: 0.4 })
    );
    rail.position.set((x1 + x2) / 2, 0.06, -1.0);
    root.add(rail);
  }

  // Detect swap pair for overhead 3D arc tube + comets
  const swapPair: [number, number] | null =
    swapping && swapping[0] !== swapping[1]
      ? swapping
      : (() => {
          const moved = Object.keys(originMap).map(Number);
          if (moved.length === 2 && originMap[moved[0]] === moved[1]) {
            return [Math.min(moved[0], moved[1]), Math.max(moved[0], moved[1])];
          }
          return null;
        })();

  if (swapPair) {
    const ax = slotX(swapPair[0]);
    const bx = slotX(swapPair[1]);
    const midX = (ax + bx) / 2;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ax, 4.2, 0.4),
      new THREE.Vector3(midX, 5.7, 0.9),
      new THREE.Vector3(bx, 4.2, 0.4)
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.055, 8, false),
      new THREE.MeshStandardMaterial({
        color: pal.vermilion,
        emissive: pal.vermilion,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    );
    root.add(tube);

    if (t < 0.97) {
      const pA = curve.getPoint(easeInOutCubic(t));
      const comet = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: pal.vermilion,
          emissiveIntensity: 0.95,
          roughness: 0.1,
        })
      );
      comet.position.copy(pA);
      root.add(comet);
    }
  }

  // 3D Comparison Caliper Arch
  if (comparing.length === 2 && comparing[0] !== comparing[1] && !swapPair) {
    const ax = slotX(comparing[0]);
    const bx = slotX(comparing[1]);
    const archY = barMode ? 4.85 : 2.55;
    const beam = createCylinderBetween(
      new THREE.Vector3(ax, archY, 0),
      new THREE.Vector3(bx, archY, 0),
      0.045,
      pal.ochre,
      pal.ochre
    );
    root.add(beam);
  }

  // Elements: 3-part Composite Pillars with TRUE 3D X-Y-Z parabolic crossovers!
  values.forEach((val, idx) => {
    const targetX = slotX(idx);
    const originIdx = originMap[idx];
    const isMoving = originIdx !== undefined && originIdx !== idx;
    const isSwapped = swapSet.has(idx);
    const isCompared = cmpSet.has(idx);
    const isPivot = pivot === idx;
    const isActive = activeSet.has(idx);
    const newlySorted = sortedSet.has(idx) && !prevSortedSet.has(idx);

    let color = pal.slate;
    let emissive = 0x000000;
    let textFg = pal.labelFg;
    let borderHex = pal.labelBorder;
    if (isSwapped) {
      color = pal.vermilion;
      emissive = pal.vermilion;
      textFg = pal.labelSwapFg;
      borderHex = pal.labelSwapBorder;
    } else if (isCompared) {
      color = pal.ochre;
      emissive = pal.ochre;
      textFg = pal.labelCompareFg;
      borderHex = pal.labelCompareBorder;
    } else if (isPivot) {
      color = pal.indigo;
      emissive = pal.indigo;
      textFg = pal.labelPivotFg;
      borderHex = pal.labelPivotBorder;
    } else if (isActive) {
      color = pal.cobalt;
      emissive = pal.cobalt;
      textFg = pal.labelActiveFg;
      borderHex = pal.labelActiveBorder;
    } else if (sortedSet.has(idx)) {
      color = pal.viridian;
      textFg = pal.labelSettledFg;
      borderHex = pal.labelSettledBorder;
    }

    const targetH = barMode ? Math.max(0.65, (Math.abs(val) / absMax) * 4.2) : 1.05;
    const prevVal = prev && prev.values.length === values.length ? prev.values[idx] : val;
    const prevH = barMode ? Math.max(0.65, (Math.abs(prevVal) / absMax) * 4.2) : 1.05;
    const h = isMoving ? targetH : lerp(prevH, targetH, spring);

    let x = targetX;
    let y = 0;
    let z = 0;
    let rotZ = 0;

    if (isMoving) {
      const fromX = slotX(originIdx);
      const dir: -1 | 1 = targetX > fromX ? -1 : 1;
      const arc = computeSwapArc(fromX, targetX, t, 1.3, dir);
      x = arc.x;
      y = Math.abs(arc.yOffset) * 0.72;
      z = (targetX > fromX ? 1.15 : -1.15) * Math.sin(Math.PI * t);
      rotZ = (-arc.tiltDeg * Math.PI) / 180;
    } else if (isCompared || isActive) {
      y = 0.24 * pop;
    } else if (isPivot) {
      y = 0.18 * easeOutExpo(t);
    } else if (newlySorted) {
      y = 0.26 * pop;
    }

    const pillar = makeCompositePillar(barW, h, barD, color, emissive, castShadow, pal);
    pillar.position.set(x, y, z);
    pillar.rotation.z = rotZ;
    root.add(pillar);

    // Value label sprite floating above pillar
    const label = createLabelSprite(String(val), textFg, pal.labelBg, borderHex, 0.72);
    label.position.set(x, y + h + 0.45, z);
    root.add(label);

    // Subtle ground settle ring when newly sorted
    if (newlySorted && t < 0.95) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(barW * (0.65 + 0.55 * easeOutExpo(t)), 0.04, 8, 24),
        new THREE.MeshBasicMaterial({ color: pal.viridian, transparent: true, opacity: (1 - t) * 0.75 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(targetX, 0.04, 0);
      root.add(ring);
    }
  });

  // 3D Gliding Pointer Beacons along front track
  const pointerEntries = Object.entries(pointers).filter(([, idx]) => idx >= 0 && idx < n);
  pointerEntries.forEach(([lbl, idx], pi) => {
    const prevIdx = prev?.pointers?.[lbl];
    const startX = prevIdx !== undefined && prevIdx >= 0 && prevIdx < n ? slotX(prevIdx) : slotX(idx);
    const px = lerp(startX, slotX(idx), spring);
    const color = lbl === 'pivot' ? pal.indigo : lbl === 'j' || lbl === 'right' ? pal.ochre : pal.cobalt;

    const beacon = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.45, 4),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    beacon.position.set(px, 0.24, 1.35 + (pi % 2) * 0.55);
    beacon.rotation.x = -Math.PI / 4;
    root.add(beacon);

    const lblSprite = createLabelSprite(
      lbl,
      pal.badgeInkOnColor,
      `#${color.toString(16).padStart(6, '0')}`,
      pal.badgeInkOnColor,
      0.6
    );
    lblSprite.position.set(px, 0.7, 1.48 + (pi % 2) * 0.55);
    root.add(lblSprite);
  });

  // Auxiliary Array tier in front (z = +2.6)
  if (auxArray && auxArray.values.length > 0) {
    const m = auxArray.values.length;
    const auxSp = Math.min(1.1, 11.4 / m);
    const auxStart = -((m - 1) * auxSp) / 2;
    auxArray.values.forEach((v, i) => {
      const isAct = auxArray.activeIndex === i;
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(auxSp * 0.78, isAct ? 0.45 : 0.24, 0.75),
        new THREE.MeshStandardMaterial({
          color: isAct ? pal.cobalt : pal.ivory,
          roughness: 0.4,
          metalness: 0.1,
        })
      );
      tile.position.set(auxStart + i * auxSp, (isAct ? 0.45 : 0.24) / 2, 2.65);
      tile.castShadow = castShadow;
      tile.receiveShadow = true;
      root.add(tile);

      const sp = createLabelSprite(
        String(v),
        isAct ? pal.labelActiveFg : pal.labelFg,
        pal.labelBg,
        isAct ? pal.labelActiveBorder : pal.labelBorder,
        0.55
      );
      sp.position.set(auxStart + i * auxSp, (isAct ? 0.45 : 0.24) + 0.36, 2.65);
      root.add(sp);
    });
  }
}

function buildGraph3D(
  root: THREE.Group,
  state: GraphVisualState,
  prev: GraphVisualState | null,
  t: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { nodes, edges } = state;
  const mapX = (nx: number) => ((nx - 50) / 100) * 11.5;
  const mapZ = (ny: number) => ((ny - 50) / 100) * 7.2;
  const pop = impulseEnvelope(t);

  const prevById = new Map(prev ? prev.nodes.map((n) => [n.id, n]) : []);
  const posById = new Map<string, THREE.Vector3>();

  nodes.forEach((n, idx) => {
    const elev =
      n.state === 'active'
        ? 1.55 + 0.22 * pop
        : n.state === 'path'
        ? 1.35
        : n.state === 'visited'
        ? 1.15
        : n.state === 'frontier'
        ? 0.95
        : 0.72 + (idx % 2) * 0.14;
    posById.set(n.id, new THREE.Vector3(mapX(n.x), elev, mapZ(n.y)));
  });

  // 3D Edges + Traveling Signal Comets
  edges.forEach((e, i) => {
    const a = posById.get(e.from);
    const b = posById.get(e.to);
    if (!a || !b) return;
    const isRelaxed = e.state === 'relaxed' || e.state === 'active';
    const isPath = e.state === 'path' || e.state === 'mst';
    const color =
      e.state === 'relaxed'
        ? pal.vermilion
        : isPath
        ? pal.viridian
        : e.state === 'active'
        ? pal.cobalt
        : e.state === 'rejected'
        ? pal.edgeRejected
        : pal.edgeDefault;
    const rad = isRelaxed || isPath ? 0.085 : 0.045;
    root.add(createCylinderBetween(a, b, rad, color, isRelaxed ? color : 0));

    // Directed arrowhead cone near target
    if (e.directed) {
      const dir = new THREE.Vector3().subVectors(b, a).normalize();
      const arrowPos = new THREE.Vector3().copy(b).addScaledVector(dir, -0.78);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.38, 12),
        new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.4 })
      );
      cone.position.copy(arrowPos);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      root.add(cone);
    }

    // Weight pill sprite at midpoint
    if (e.weight !== undefined) {
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const wSp = createLabelSprite(
        String(e.weight),
        isRelaxed ? pal.labelSwapFg : pal.labelFg,
        isRelaxed ? pal.labelSwapBg : pal.labelBg,
        isRelaxed ? pal.labelSwapBorder : pal.labelBorder,
        0.55
      );
      wSp.position.set(mid.x, mid.y + 0.34, mid.z);
      root.add(wSp);
    }

    // Traveling glowing signal sphere
    const prevE = prev?.edges[i];
    if ((isRelaxed || (isPath && prevE?.state !== e.state)) && t < 0.96) {
      const comet = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: color,
          emissiveIntensity: 0.95,
          roughness: 0.1,
        })
      );
      comet.position.lerpVectors(a, b, easeInOutCubic(t));
      root.add(comet);
    }
  });

  // 3D Vertex Orbs + Pedestals + Sonar Waves
  nodes.forEach((n) => {
    const pos = posById.get(n.id)!;
    const prevN = prevById.get(n.id);
    const distChanged = prevN !== undefined && prevN.dist !== n.dist;

    const color =
      n.state === 'active'
        ? pal.cobalt
        : n.state === 'path'
        ? pal.viridian
        : n.state === 'visited'
        ? pal.indigo
        : n.state === 'frontier'
        ? pal.ochre
        : pal.ivory;
    const emissive = n.state === 'active' ? pal.cobalt : distChanged ? pal.vermilion : 0;

    // Support column down to floor y = 0
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, pos.y, 10),
      new THREE.MeshStandardMaterial({ color: pal.stem, roughness: 0.5, metalness: 0.3 })
    );
    stem.position.set(pos.x, pos.y / 2, pos.z);
    root.add(stem);

    const orbGroup = makeCompositeNodeOrb(0.52, color, emissive, pal.metal, castShadow, pal);
    orbGroup.position.copy(pos);
    const sc = n.state === 'active' || distChanged ? 1 + 0.14 * pop : 1;
    orbGroup.scale.setScalar(sc);
    root.add(orbGroup);

    if ((n.state === 'active' || distChanged) && t < 0.95) {
      const sonar = new THREE.Mesh(
        new THREE.TorusGeometry(0.62 + 0.85 * easeOutExpo(t), 0.04, 8, 28),
        new THREE.MeshBasicMaterial({
          color: distChanged ? pal.vermilion : pal.cobalt,
          transparent: true,
          opacity: (1 - t) * 0.75,
        })
      );
      sonar.rotation.x = Math.PI / 2;
      sonar.position.set(pos.x, 0.05, pos.z);
      root.add(sonar);
    }

    const labelText = n.dist !== undefined ? `${n.label} (${n.dist})` : n.label;
    const sp = createLabelSprite(
      labelText,
      distChanged ? pal.labelSwapFg : pal.labelFg,
      distChanged ? pal.labelSwapBg : pal.labelBg,
      distChanged ? pal.labelSwapBorder : pal.labelBorder,
      0.7
    );
    sp.position.set(pos.x, pos.y + 0.88, pos.z);
    root.add(sp);
  });
}

function buildTree3D(
  root: THREE.Group,
  state: TreeVisualState,
  prev: TreeVisualState | null,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { nodes, highlightPath = [] } = state;
  const prevById = new Map(prev ? prev.nodes.map((n) => [n.id, n]) : []);
  const pathSet = new Set(highlightPath);
  const pop = impulseEnvelope(t);

  const mapX = (nx: number) => ((nx - 50) / 100) * 11.5;
  const mapY = (ny: number) => Math.max(0.7, 5.2 - (ny / 100) * 4.4);

  const posById = new Map<string, THREE.Vector3>();
  nodes.forEach((nd, i) => {
    const tx = mapX(nd.x);
    const ty = mapY(nd.y);
    const tz = Math.sin(i * 1.1) * 0.65;
    const pNode = prevById.get(nd.id);
    if (pNode) {
      posById.set(
        nd.id,
        new THREE.Vector3(lerp(mapX(pNode.x), tx, spring), lerp(mapY(pNode.y), ty, spring), tz)
      );
    } else {
      posById.set(nd.id, new THREE.Vector3(tx, ty, tz));
    }
  });

  // Edges
  nodes.forEach((nd) => {
    if (!nd.parentId) return;
    const p = posById.get(nd.parentId);
    const c = posById.get(nd.id);
    if (!p || !c) return;
    const onPath = pathSet.has(nd.parentId) && pathSet.has(nd.id);
    root.add(createCylinderBetween(p, c, onPath ? 0.08 : 0.045, onPath ? pal.cobalt : pal.edgeDefault, onPath ? pal.cobalt : 0));

    if (onPath && t < 0.96) {
      const comet = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: pal.cobalt, emissiveIntensity: 0.9 })
      );
      comet.position.lerpVectors(p, c, easeInOutCubic(t));
      root.add(comet);
    }
  });

  // Nodes
  nodes.forEach((nd) => {
    const pos = posById.get(nd.id)!;
    const isNew = prev !== null && !prevById.has(nd.id);
    const color =
      nd.state === 'active'
        ? pal.cobalt
        : nd.state === 'comparing'
        ? pal.ochre
        : nd.state === 'done'
        ? pal.viridian
        : nd.state === 'visited'
        ? pal.indigo
        : pal.ivory;
    const orb = makeCompositeNodeOrb(0.46, color, nd.state === 'active' ? pal.cobalt : 0, pal.metal, castShadow, pal);
    orb.position.copy(pos);
    const sc = isNew ? lerp(0.25, 1, spring) : nd.state === 'active' ? 1 + 0.14 * pop : 1;
    orb.scale.setScalar(sc);
    root.add(orb);

    const text = nd.badge ? `${nd.value} [${nd.badge}]` : String(nd.value);
    const sp = createLabelSprite(text, pal.labelFg, pal.labelBg, pal.labelBorder, 0.65);
    sp.position.set(pos.x, pos.y + 0.78, pos.z);
    root.add(sp);
  });
}

function buildDpGrid3D(
  root: THREE.Group,
  state: DpGridVisualState,
  prev: DpGridVisualState | null,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { cells, activeCell, dependencies = [], pathCells = [] } = state;
  const rows = Math.max(cells.length, 1);
  const cols = Math.max(cells[0]?.length ?? 1, 1);
  const step = Math.min(1.25, 10.5 / Math.max(rows, cols));
  const pop = impulseEnvelope(t);

  const flatNums = cells.flat().map((v) => (typeof v === 'number' ? Math.abs(v) : Number(v) || 0));
  const maxVal = Math.max(...flatNums, 1);

  const cellPos = (r: number, c: number) => ({
    x: (c - (cols - 1) / 2) * step,
    z: (r - (rows - 1) / 2) * step,
  });

  const isDep = (r: number, c: number) => dependencies.some(([dr, dc]) => dr === r && dc === c);
  const isPath = (r: number, c: number) => pathCells.some(([pr, pc]) => pr === r && pc === c);

  // Volumetric 3D DP heightfield terrain
  cells.forEach((row, r) => {
    row.forEach((val, c) => {
      const num = typeof val === 'number' ? Math.abs(val) : Number(val) || 0;
      const targetH = 0.28 + (num / maxVal) * 2.6;
      const prevVal = prev?.cells[r]?.[c];
      const prevNum = typeof prevVal === 'number' ? Math.abs(prevVal) : Number(prevVal) || 0;
      const prevH = 0.28 + (prevNum / maxVal) * 2.6;
      const h = lerp(prevH, targetH, spring);

      const act = activeCell && activeCell[0] === r && activeCell[1] === c;
      const dep = isDep(r, c);
      const path = isPath(r, c);
      const color = act ? pal.cobalt : dep ? pal.ochre : path ? pal.viridian : pal.ivory;
      const emissive = act ? pal.cobalt : dep ? pal.ochre : 0;

      const { x, z } = cellPos(r, c);
      const tile = makeCompositePillar(step * 0.86, h, step * 0.86, color, emissive, castShadow, pal);
      tile.position.set(x, act ? 0.14 * pop : 0, z);
      root.add(tile);

      if (val !== null && val !== undefined && String(val) !== '') {
        const sp = createLabelSprite(
          String(val),
          act ? pal.labelActiveFg : dep ? pal.labelCompareFg : path ? pal.labelSettledFg : pal.labelFg,
          pal.labelBg,
          act ? pal.labelActiveBorder : dep ? pal.labelCompareBorder : pal.labelBorder,
          0.52
        );
        sp.position.set(x, h + 0.34, z);
        root.add(sp);
      }
    });
  });

  // Flowing 3D Dependency Arches into active cell
  if (activeCell) {
    const toXZ = cellPos(activeCell[0], activeCell[1]);
    const toVal = cells[activeCell[0]]?.[activeCell[1]];
    const toH = 0.35 + ((typeof toVal === 'number' ? Math.abs(toVal) : Number(toVal) || 0) / maxVal) * 2.6;
    const toVec = new THREE.Vector3(toXZ.x, toH + 0.15, toXZ.z);

    dependencies.forEach(([dr, dc]) => {
      const fromXZ = cellPos(dr, dc);
      const fromVal = cells[dr]?.[dc];
      const fromH = 0.35 + ((typeof fromVal === 'number' ? Math.abs(fromVal) : Number(fromVal) || 0) / maxVal) * 2.6;
      const fromVec = new THREE.Vector3(fromXZ.x, fromH + 0.15, fromXZ.z);
      const mid = new THREE.Vector3().addVectors(fromVec, toVec).multiplyScalar(0.5);
      mid.y = Math.max(fromVec.y, toVec.y) + 1.25;

      const curve = new THREE.QuadraticBezierCurve3(fromVec, mid, toVec);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.05, 8, false),
        new THREE.MeshStandardMaterial({ color: pal.ochre, emissive: pal.ochre, emissiveIntensity: 0.4 })
      );
      root.add(tube);

      if (t < 0.96) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: pal.ochre, emissiveIntensity: 0.95 })
        );
        orb.position.copy(curve.getPoint(easeInOutCubic(t)));
        root.add(orb);
      }
    });
  }
}

function buildBoard3D(
  root: THREE.Group,
  state: BoardVisualState,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { rows, cols, cells } = state;
  const step = Math.min(1.22, 9.6 / Math.max(rows, cols));
  const pop = impulseEnvelope(t);

  // Outer architectural board frame
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(cols * step + 0.5, 0.2, rows * step + 0.5),
    new THREE.MeshStandardMaterial({ color: pal.darkSlate, roughness: 0.65, metalness: 0.25 })
  );
  frame.position.y = -0.1;
  frame.receiveShadow = true;
  root.add(frame);

  cells.forEach((row, r) => {
    row.forEach((cell, c) => {
      const x = (c - (cols - 1) / 2) * step;
      const z = (r - (rows - 1) / 2) * step;
      const parity = (r + c) % 2 === 1;
      const isWall = cell.state === 'wall';
      const isPlaced = cell.state === 'placed' || cell.state === 'path';
      const isConflict = cell.state === 'conflict';
      const isActive = cell.state === 'active';

      const color = isWall
        ? pal.wall
        : isConflict
        ? pal.vermilion
        : isActive
        ? pal.cobalt
        : isPlaced
        ? pal.viridian
        : cell.state === 'visited'
        ? pal.boardVisited
        : parity
        ? pal.boardOdd
        : pal.boardEven;

      const tileH = isWall ? 0.95 : 0.22;
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(step * 0.94, tileH, step * 0.94),
        new THREE.MeshStandardMaterial({ color, roughness: isWall ? 0.6 : 0.35, metalness: 0.1 })
      );
      tile.position.set(x, tileH / 2, z);
      tile.castShadow = castShadow;
      tile.receiveShadow = true;
      root.add(tile);

      // Sculpted 3D Queen / Token Totem when placed or active with symbol
      if (cell.value && (cell.value === 'Q' || cell.value === '♛' || isPlaced || isActive || isConflict)) {
        if (cell.value === 'Q' || cell.value === '♛') {
          const piece = new THREE.Group();
          const pColor = isConflict ? pal.vermilion : pal.viridian;
          const mat = new THREE.MeshStandardMaterial({ color: pColor, roughness: 0.22, metalness: 0.45 });
          const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.22, 16), mat);
          foot.position.y = 0.11;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.72, 16), mat);
          stem.position.y = 0.56;
          const crown = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), new THREE.MeshStandardMaterial({ color: pal.metal, roughness: 0.16, metalness: 0.85 }));
          crown.position.y = 1.02;
          piece.add(foot, stem, crown);
          piece.position.set(x, tileH + (isActive ? 0.18 * pop : 0), z);
          piece.scale.setScalar(lerp(0.5, 1, spring));
          root.add(piece);
        } else if (!isWall) {
          const sp = createLabelSprite(
            cell.value,
            isConflict ? pal.labelSwapFg : pal.labelFg,
            isConflict ? pal.labelSwapBg : pal.labelBg,
            isConflict ? pal.labelSwapBorder : pal.labelBorder,
            0.55
          );
          sp.position.set(x, tileH + 0.42, z);
          root.add(sp);
        }
      }
    });
  });
}

function buildIntervals3D(
  root: THREE.Group,
  state: IntervalsVisualState,
  prev: IntervalsVisualState | null,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { items, merged = [], sweepTime, domainMax } = state;
  const spanW = 11.4;
  const scaleX = (v: number) => -spanW / 2 + (v / Math.max(domainMax, 1)) * spanW;

  items.forEach((it, idx) => {
    const x1 = scaleX(it.start);
    const x2 = scaleX(it.end);
    const w = Math.max(0.45, x2 - x1);
    const z = -2.4 + idx * 0.82;
    const color =
      it.state === 'selected'
        ? pal.viridian
        : it.state === 'active'
        ? pal.cobalt
        : it.state === 'rejected'
        ? pal.vermilion
        : it.state === 'merged'
        ? pal.indigo
        : pal.slate;
    const bar = makeCompositePillar(w, it.state === 'active' ? 0.85 : 0.55, 0.52, color, it.state === 'active' ? color : 0, castShadow, pal);
    bar.position.set((x1 + x2) / 2, 0, z);
    root.add(bar);

    const sp = createLabelSprite(it.label, pal.labelFg, pal.labelBg, pal.labelBorder, 0.55);
    sp.position.set((x1 + x2) / 2, 0.95, z);
    root.add(sp);
  });

  merged.forEach((m) => {
    const x1 = scaleX(m.start);
    const x2 = scaleX(m.end);
    const w = Math.max(0.5, x2 - x1);
    const bar = makeCompositePillar(w, 0.72, 0.65, pal.indigo, pal.indigo, castShadow, pal);
    bar.position.set((x1 + x2) / 2, 0, 2.8);
    root.add(bar);
  });

  if (sweepTime !== null && sweepTime !== undefined) {
    const prevS = prev?.sweepTime ?? sweepTime;
    const sx = lerp(scaleX(prevS), scaleX(sweepTime), spring);
    const plane = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 2.8, 6.8),
      new THREE.MeshStandardMaterial({
        color: pal.ochre,
        emissive: pal.ochre,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.42,
      })
    );
    plane.position.set(sx, 1.4, 0.2);
    root.add(plane);
  }
}

function buildLinkedList3D(
  root: THREE.Group,
  state: LinkedListVisualState,
  prev: LinkedListVisualState | null,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { nodes, pointers, cycleEdge } = state;
  const n = Math.max(nodes.length, 1);
  const sp = Math.min(2.15, 11.4 / n);
  const posById = new Map<string, THREE.Vector3>();

  nodes.forEach((nd, i) => {
    const x = (i - (n - 1) / 2) * sp;
    posById.set(nd.id, new THREE.Vector3(x, 1.1, 0));
  });

  nodes.forEach((nd) => {
    const p = posById.get(nd.id)!;
    const color =
      nd.state === 'active'
        ? pal.cobalt
        : nd.state === 'done'
        ? pal.viridian
        : nd.state === 'cycle'
        ? pal.ochre
        : pal.slate;
    const box = makeCompositePillar(1.2, 0.95, 0.85, color, nd.state === 'active' ? color : 0, castShadow, pal);
    box.position.set(p.x, 0.45, p.z);
    root.add(box);

    const lbl = createLabelSprite(String(nd.value), pal.labelFg, pal.labelBg, pal.labelBorder, 0.68);
    lbl.position.set(p.x, 1.85, p.z);
    root.add(lbl);

    if (nd.nextId && posById.has(nd.nextId)) {
      const to = posById.get(nd.nextId)!;
      if (cycleEdge && cycleEdge[0] === nd.id && cycleEdge[1] === nd.nextId) {
        const mid = new THREE.Vector3((p.x + to.x) / 2, 0.6, 2.8);
        const curve = new THREE.QuadraticBezierCurve3(p, mid, to);
        root.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(curve, 24, 0.07, 8, false),
            new THREE.MeshStandardMaterial({ color: pal.ochre, emissive: pal.ochre, emissiveIntensity: 0.35 })
          )
        );
      } else {
        const goesRight = to.x >= p.x;
        const a = new THREE.Vector3(p.x + (goesRight ? 0.6 : -0.6), 0.95, goesRight ? 0 : 0.45);
        const b = new THREE.Vector3(to.x + (goesRight ? -0.6 : 0.6), 0.95, goesRight ? 0 : 0.45);
        root.add(createCylinderBetween(a, b, 0.055, goesRight ? pal.edgeDefault : pal.viridian));
      }
    }
  });

  Object.entries(pointers).forEach(([lbl, nid], idx) => {
    const target = posById.get(nid);
    if (!target) return;
    const prevNid = prev?.pointers?.[lbl];
    const start = (prevNid && posById.get(prevNid)) || target;
    const x = lerp(start.x, target.x, spring);
    const spLbl = createLabelSprite(
      lbl,
      pal.badgeInkOnColor,
      `#${pal.cobalt.toString(16).padStart(6, '0')}`,
      pal.badgeInkOnColor,
      0.62
    );
    spLbl.position.set(x, 2.65 + (idx % 2) * 0.65, 0);
    root.add(spLbl);
  });

  void t;
}

function buildStackQueue3D(
  root: THREE.Group,
  state: StackQueueVisualState,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { mode, items } = state;
  const pop = impulseEnvelope(t);

  if (mode === 'circular') {
    const r = 3.2;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.08, 12, 48),
      new THREE.MeshStandardMaterial({ color: pal.edgeDefault, roughness: 0.4, metalness: 0.3 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.2;
    root.add(ring);

    const count = Math.max(items.length, 1);
    items.forEach((it, idx) => {
      const ang = (idx / count) * Math.PI * 2;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      const isAct = it.state === 'active';
      const isFilled = it.state === 'highlight' || isAct;
      const color = isAct ? pal.cobalt : isFilled ? pal.viridian : pal.ivory;
      const orb = makeCompositeNodeOrb(0.55, color, isAct ? pal.cobalt : 0, pal.metal, castShadow, pal);
      orb.position.set(x, 0.85 + (isAct ? 0.25 * pop : 0), z);
      root.add(orb);

      const sp = createLabelSprite(String(it.value), pal.labelFg, pal.labelBg, pal.labelBorder, 0.62);
      sp.position.set(x, 1.85, z);
      root.add(sp);
    });
    return;
  }

  if (mode === 'stack') {
    // 4 vertical brass/graphite corner rails
    [
      [-1.3, -0.8],
      [1.3, -0.8],
      [-1.3, 0.8],
      [1.3, 0.8],
    ].forEach(([rx, rz]) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 5.2, 10),
        new THREE.MeshStandardMaterial({ color: pal.isDark ? pal.metal : pal.darkSlate, roughness: 0.35, metalness: 0.6 })
      );
      post.position.set(rx, 2.6, rz);
      root.add(post);
    });

    items.forEach((it, idx) => {
      const isTop = idx === items.length - 1;
      const y = idx * 0.82;
      const block = makeCompositePillar(
        2.3,
        0.68,
        1.3,
        isTop ? pal.cobalt : pal.slate,
        isTop ? pal.cobalt : 0,
        castShadow,
        pal
      );
      block.position.set(0, isTop ? lerp(y + 1.1, y, spring) : y, 0);
      root.add(block);

      const sp = createLabelSprite(
        it.meta ? `${it.value} · ${it.meta}` : String(it.value),
        isTop ? pal.labelActiveFg : pal.labelFg,
        pal.labelBg,
        isTop ? pal.labelActiveBorder : pal.labelBorder,
        0.62
      );
      sp.position.set(2.3, y + 0.38, 0);
      root.add(sp);
    });
    return;
  }

  // Lanes (Queue / Tower of Hanoi)
  items.forEach((it, idx) => {
    const z = (idx - (items.length - 1) / 2) * 1.9;
    const isAct = it.state === 'active';
    const tray = makeCompositePillar(7.4, 0.65, 1.1, isAct ? pal.cobalt : pal.slate, isAct ? pal.cobalt : 0, castShadow, pal);
    tray.position.set(0, isAct ? 0.16 * pop : 0, z);
    root.add(tray);

    const sp = createLabelSprite(`${it.value} ${it.meta ?? ''}`.trim(), pal.labelFg, pal.labelBg, pal.labelBorder, 0.72);
    sp.position.set(0, 1.15, z);
    root.add(sp);
  });
}

function buildHashTable3D(
  root: THREE.Group,
  state: HashTableVisualState,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { buckets, computedHash } = state;
  const n = Math.max(buckets.length, 1);
  const zStep = Math.min(1.15, 7.6 / n);

  buckets.forEach((b, i) => {
    const z = (i - (n - 1) / 2) * zStep;
    const isTarget = computedHash === b.index;
    const slotColor = b.probed ? pal.vermilion : isTarget ? pal.cobalt : pal.slate;
    const head = makeCompositePillar(1.05, 0.8, 0.8, slotColor, isTarget ? slotColor : 0, castShadow, pal);
    head.position.set(-4.2, 0, z);
    root.add(head);

    const idxLbl = createLabelSprite(`[${b.index}]`, pal.labelFg, pal.labelBg, pal.labelBorder, 0.55);
    idxLbl.position.set(-4.2, 1.2, z);
    root.add(idxLbl);

    b.entries.forEach((entry, j) => {
      const targetX = -2.2 + j * 1.65;
      const isAct = entry.state === 'active';
      const isCol = entry.state === 'collision';
      const ex = isAct ? lerp(targetX + 0.6, targetX, spring) : targetX;
      const eColor = isCol ? pal.vermilion : isAct ? pal.cobalt : pal.viridian;
      const node = makeCompositePillar(1.15, 0.72, 0.72, eColor, isAct || isCol ? eColor : 0, castShadow, pal);
      node.position.set(ex, 0, z);
      root.add(node);

      const prevX = j === 0 ? -3.65 : targetX - 1.05;
      root.add(createCylinderBetween(new THREE.Vector3(prevX, 0.4, z), new THREE.Vector3(ex - 0.55, 0.4, z), 0.04, pal.edgeDefault));

      const kLbl = createLabelSprite(String(entry.key), pal.labelFg, pal.labelBg, pal.labelBorder, 0.58);
      kLbl.position.set(ex, 1.12, z);
      root.add(kLbl);
    });
  });

  void t;
}

function buildString3D(
  root: THREE.Group,
  state: StringVisualState,
  prev: StringVisualState | null,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { text, pattern, textOffset, compareIndex, matchIndices = [], mismatchIndex } = state;
  const n = Math.max(text.length, 1);
  const step = Math.min(1.05, 11.8 / n);
  const startX = -((n - 1) * step) / 2;
  const matchSet = new Set(matchIndices);
  const pop = impulseEnvelope(t);

  // Back track: TEXT
  text.split('').forEach((ch, i) => {
    const x = startX + i * step;
    const isMis = mismatchIndex === i;
    const isMat = matchSet.has(i);
    const isCmp = compareIndex === i;
    const color = isMis ? pal.vermilion : isMat ? pal.viridian : isCmp ? pal.cobalt : pal.ivory;
    const tile = makeCompositePillar(step * 0.85, isCmp || isMis ? 0.95 : 0.65, 0.85, color, isCmp || isMis ? color : 0, castShadow, pal);
    tile.position.set(x, isCmp ? 0.16 * pop : 0, -1.1);
    root.add(tile);

    const sp = createLabelSprite(ch, pal.labelFg, pal.labelBg, pal.labelBorder, 0.6);
    sp.position.set(x, 1.32, -1.1);
    root.add(sp);
  });

  // Front sliding track: PATTERN
  const prevOff = prev?.textOffset ?? textOffset;
  const animOff = lerp(prevOff, textOffset, spring);
  pattern.split('').forEach((ch, j) => {
    const x = startX + (animOff + j) * step;
    const pos = textOffset + j;
    const isMis = mismatchIndex === pos;
    const isMat = matchSet.has(pos);
    const color = isMis ? pal.vermilion : isMat ? pal.viridian : pal.cobalt;
    const tile = makeCompositePillar(step * 0.85, 0.78, 0.85, color, color, castShadow, pal);
    tile.position.set(x, 0, 1.1);
    root.add(tile);

    const sp = createLabelSprite(
      ch,
      pal.badgeInkOnColor,
      `#${color.toString(16).padStart(6, '0')}`,
      pal.badgeInkOnColor,
      0.58
    );
    sp.position.set(x, 1.24, 1.1);
    root.add(sp);
  });
}

function buildBits3D(
  root: THREE.Group,
  state: BitsVisualState,
  t: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { registers } = state;
  const step = 1.2;
  const pop = impulseEnvelope(t);

  registers.forEach((reg, rIdx) => {
    const z = (rIdx - (registers.length - 1) / 2) * 2.1;
    const activeSet = new Set(reg.activeBits ?? []);
    const changedSet = new Set(reg.changedBits ?? []);

    const rowLbl = createLabelSprite(`${reg.label} (${reg.decimal})`, pal.labelFg, pal.labelBg, pal.labelBorder, 0.65);
    rowLbl.position.set(-5.9, 1.0, z);
    root.add(rowLbl);

    reg.bits.forEach((b, i) => {
      const x = (i - 3.5) * step;
      const isCh = changedSet.has(i);
      const isAct = activeSet.has(i);
      const color = isCh ? pal.viridian : isAct ? pal.cobalt : b === 1 ? pal.bitOne : pal.ivory;
      const h = b === 1 ? 1.45 : 0.45;
      const block = makeCompositePillar(0.88, h, 0.88, color, isCh || isAct ? color : 0, castShadow, pal);
      block.position.set(x, isAct ? 0.16 * pop : 0, z);
      if (isCh) {
        block.rotation.x = Math.PI * (1 - easeOutExpo(t));
      }
      root.add(block);

      const bLbl = createLabelSprite(
        String(b),
        b === 1 ? pal.labelActiveFg : pal.labelMutedFg,
        pal.labelBg,
        pal.labelBorder,
        0.55
      );
      bLbl.position.set(x, h + 0.42, z);
      root.add(bLbl);
    });
  });
}

function buildGeometry3D(
  root: THREE.Group,
  state: GeometryVisualState,
  t: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  const { points, segments, polygonIds } = state;
  const mapX = (nx: number) => ((nx - 50) / 100) * 11.2;
  const mapZ = (ny: number) => -((ny - 50) / 100) * 7.2;
  const byId = new Map(points.map((p) => [p.id, p]));
  const pop = impulseEnvelope(t);

  // Translucent extruded Hull Polygon Wall when closed
  if (polygonIds && polygonIds.length >= 3) {
    const shape = new THREE.Shape();
    polygonIds.forEach((id, idx) => {
      const p = byId.get(id);
      if (!p) return;
      const x = mapX(p.x);
      const y = -mapZ(p.y);
      if (idx === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();
    const extrude = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    extrude.rotateX(-Math.PI / 2);
    const polyMesh = new THREE.Mesh(
      extrude,
      new THREE.MeshStandardMaterial({
        color: pal.viridian,
        transparent: true,
        opacity: 0.35 * easeOutExpo(t),
        roughness: 0.25,
      })
    );
    polyMesh.position.y = 0.04;
    root.add(polyMesh);
  }

  // 3D Hull / Candidate Segments
  segments.forEach((s) => {
    const a = byId.get(s.from);
    const b = byId.get(s.to);
    if (!a || !b) return;
    const p0 = new THREE.Vector3(mapX(a.x), 0.72, mapZ(a.y));
    const p1 = new THREE.Vector3(mapX(b.x), 0.72, mapZ(b.y));
    const color = s.state === 'hull' ? pal.viridian : pal.cobalt;
    root.add(createCylinderBetween(p0, p1, 0.075, color, color));
  });

  // Survey Pin Vertices
  points.forEach((p) => {
    const x = mapX(p.x);
    const z = mapZ(p.y);
    const isAct = p.state === 'active';
    const isHull = p.state === 'hull';
    const color = isAct ? pal.cobalt : isHull ? pal.viridian : pal.ivory;

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.75, 10),
      new THREE.MeshStandardMaterial({ color: pal.stem, roughness: 0.5, metalness: 0.4 })
    );
    pin.position.set(x, 0.375, z);
    root.add(pin);

    const head = makeCompositeNodeOrb(isAct ? 0.34 : 0.26, color, isAct ? pal.cobalt : 0, pal.metal, castShadow, pal);
    head.position.set(x, 0.85 + (isAct ? 0.2 * pop : 0), z);
    root.add(head);

    const sp = createLabelSprite(p.label, pal.labelFg, pal.labelBg, pal.labelBorder, 0.54);
    sp.position.set(x, 1.5, z);
    root.add(sp);
  });
}

function populateScene(
  root: THREE.Group,
  state: VisualState,
  prevState: VisualState | null,
  t: number,
  spring: number,
  castShadow: boolean,
  pal: Scene3DPalette
) {
  switch (state.kind) {
    case 'array':
      buildArray3D(root, state, prevState?.kind === 'array' ? prevState : null, t, spring, castShadow, pal);
      break;
    case 'graph':
      buildGraph3D(root, state, prevState?.kind === 'graph' ? prevState : null, t, castShadow, pal);
      break;
    case 'tree':
      buildTree3D(root, state, prevState?.kind === 'tree' ? prevState : null, t, spring, castShadow, pal);
      break;
    case 'dpGrid':
      buildDpGrid3D(root, state, prevState?.kind === 'dpGrid' ? prevState : null, t, spring, castShadow, pal);
      break;
    case 'board':
      buildBoard3D(root, state, t, spring, castShadow, pal);
      break;
    case 'intervals':
      buildIntervals3D(root, state, prevState?.kind === 'intervals' ? prevState : null, spring, castShadow, pal);
      break;
    case 'linkedList':
      buildLinkedList3D(root, state, prevState?.kind === 'linkedList' ? prevState : null, t, spring, castShadow, pal);
      break;
    case 'stackQueue':
      buildStackQueue3D(root, state, t, spring, castShadow, pal);
      break;
    case 'hashTable':
      buildHashTable3D(root, state, t, spring, castShadow, pal);
      break;
    case 'string':
      buildString3D(root, state, prevState?.kind === 'string' ? prevState : null, t, spring, castShadow, pal);
      break;
    case 'bits':
      buildBits3D(root, state, t, castShadow, pal);
      break;
    case 'geometry':
      buildGeometry3D(root, state, t, castShadow, pal);
      break;
  }
}

export function Stage3DViewport({
  step,
  speed = 1,
  isDark = false,
  cameraPreset,
  cameraResetNonce,
  zoomNonce,
  canvasRef,
}: Stage3DViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stepRef = useRef<TraceStep>(step);
  const prevStateRef = useRef<VisualState | null>(null);
  const speedRef = useRef<number>(speed);
  speedRef.current = speed;
  const isDarkRef = useRef<boolean>(isDark);
  isDarkRef.current = isDark;

  // Imperative bridge into the mounted Three.js engine
  const engineRef = useRef<{
    triggerStepTransition: (nextStep: TraceStep) => void;
    flyToPreset: (preset: CameraPreset) => void;
    nudgeZoom: (dir: -1 | 1) => void;
    setTheme: (dark: boolean) => void;
  } | null>(null);

  // Mount Three.js WebGLRenderer, Lights, RoomEnvironment, Studio Floor, OrbitControls ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser. Switch back to 2D Drafting view.');
      return;
    }

    const initPal = get3DPalette(isDarkRef.current);
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initPal.isDark ? 1.12 : 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D WebGL Algorithm Stage');

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    if (canvasRef) canvasRef.current = renderer.domElement;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initPal.bg);
    scene.fog = new THREE.Fog(initPal.bg, 22, 54);

    // Procedural Studio Environment Map for authentic PBR specular highlights
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    const initCam = CAMERA_PRESETS.iso;
    camera.position.set(...initCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5.5;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Balanced Warm/Cool 3-Point Architectural Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(
      initPal.isDark ? 0xc8dcff : 0xf6f9ff,
      initPal.isDark ? 0x1c2333 : 0xd4d0c5,
      initPal.isDark ? 0.85 : 0.95
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(
      initPal.isDark ? 0xf4f7ff : 0xfff7ec,
      initPal.isDark ? 1.45 : 1.55
    );
    keyLight.position.set(10, 16, 12);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 42;
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      initPal.isDark ? 0x7bb2ff : 0xdce8ff,
      initPal.isDark ? 0.95 : 0.55
    );
    rimLight.position.set(-12, 8, -10);
    scene.add(rimLight);

    // Grounded Architectural Studio Floor & Drafting Grid
    const floorMat = new THREE.MeshStandardMaterial({ color: initPal.bg, roughness: 0.92, metalness: 0 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(72, 72), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.15;
    floor.receiveShadow = true;
    scene.add(floor);

    const makeStudioGrid = (pal: Scene3DPalette) => {
      const g = new THREE.GridHelper(32, 32, pal.gridMajor, pal.gridMinor);
      g.position.y = -0.13;
      const gMats = Array.isArray(g.material) ? g.material : [g.material];
      gMats.forEach((m) => {
        m.polygonOffset = true;
        m.polygonOffsetFactor = -1;
        m.polygonOffsetUnits = -1;
      });
      return g;
    };

    let grid = makeStudioGrid(initPal);
    scene.add(grid);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    // Animation & On-Demand Render Loop (respects Software-WebGL fence pacing!)
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    let animStart = performance.now();
    let animDuration = 1;
    let animActive = false;

    let camGoalPos: THREE.Vector3 | null = null;
    let camGoalTarget: THREE.Vector3 | null = null;
    let lastTickMs = performance.now();
    const _zoomOffset = new THREE.Vector3();

    const rebuildAtProgress = (t: number) => {
      disposeObject3D(dynamicGroup);
      dynamicGroup.clear();
      populateScene(
        dynamicGroup,
        stepRef.current.state,
        prevStateRef.current,
        t,
        springEase(t),
        !isSoftwareGl,
        get3DPalette(isDarkRef.current)
      );
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.08, Math.max(0.001, (now - lastTickMs) / 1000));
        lastTickMs = now;

        let needsMoreFrames = false;

        if (animActive) {
          const t = Math.min(1, (now - animStart) / animDuration);
          rebuildAtProgress(t);
          if (t < 1) {
            needsMoreFrames = true;
          } else {
            animActive = false;
          }
        }

        if (camGoalPos && camGoalTarget) {
          const lambda = isSoftwareGl ? 18 : 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, lambda, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, lambda, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, lambda, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, lambda, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, lambda, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, lambda, dt);

          if (
            camera.position.distanceTo(camGoalPos) < 0.04 &&
            controls.target.distanceTo(camGoalTarget) < 0.04
          ) {
            camera.position.copy(camGoalPos);
            controls.target.copy(camGoalTarget);
            camGoalPos = null;
            camGoalTarget = null;
          } else {
            needsMoreFrames = true;
          }
        }

        const dampingActive = controls.update();
        if (dampingActive && !isSoftwareGl) needsMoreFrames = true;

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    // Cancel camera preset flight immediately when user starts orbiting manually
    const onControlStart = () => {
      camGoalPos = null;
      camGoalTarget = null;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // ResizeObserver for crisp responsive viewport
    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 320);
        const h = Math.max(Math.floor(entry.contentRect.height), 260);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObs.observe(container);

    // Initial render
    rebuildAtProgress(1);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    engineRef.current = {
      triggerStepTransition(nextStep: TraceStep) {
        const prev = stepRef.current;
        prevStateRef.current = prev.state.kind === nextStep.state.kind ? prev.state : null;
        stepRef.current = nextStep;
        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
          animActive = false;
          rebuildAtProgress(1);
          requestRender();
          return;
        }
        animStart = performance.now();
        animDuration = getStepMotionDuration(nextStep.event, speedRef.current);
        animActive = true;
        rebuildAtProgress(0);
        requestRender();
      },
      flyToPreset(preset: CameraPreset) {
        const cfg = CAMERA_PRESETS[preset] ?? CAMERA_PRESETS.iso;
        camGoalPos = new THREE.Vector3(...cfg.pos);
        camGoalTarget = new THREE.Vector3(...cfg.target);
        lastTickMs = performance.now();
        requestRender();
      },
      nudgeZoom(dir: -1 | 1) {
        camGoalPos = null;
        camGoalTarget = null;
        _zoomOffset.subVectors(camera.position, controls.target);
        const factor = dir > 0 ? 0.84 : 1.18;
        const nextLen = THREE.MathUtils.clamp(_zoomOffset.length() * factor, controls.minDistance, controls.maxDistance);
        _zoomOffset.setLength(nextLen);
        camera.position.copy(controls.target).add(_zoomOffset);
        controls.update();
        requestRender();
      },
      setTheme(dark: boolean) {
        isDarkRef.current = dark;
        const pal = get3DPalette(dark);
        scene.background = new THREE.Color(pal.bg);
        scene.fog = new THREE.Fog(pal.bg, 22, 54);
        floorMat.color.setHex(pal.bg);
        renderer.toneMappingExposure = dark ? 1.12 : 1.08;

        hemi.color.setHex(dark ? 0xc8dcff : 0xf6f9ff);
        hemi.groundColor.setHex(dark ? 0x1c2333 : 0xd4d0c5);
        hemi.intensity = dark ? 0.85 : 0.95;

        keyLight.color.setHex(dark ? 0xf4f7ff : 0xfff7ec);
        keyLight.intensity = dark ? 1.45 : 1.55;

        rimLight.color.setHex(dark ? 0x7bb2ff : 0xdce8ff);
        rimLight.intensity = dark ? 0.95 : 0.55;

        scene.remove(grid);
        disposeObject3D(grid);
        grid = makeStudioGrid(pal);
        scene.add(grid);

        rebuildAtProgress(1);
        requestRender();
      },
    };

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      disposeObject3D(dynamicGroup);
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
      if (canvasRef) canvasRef.current = null;
      engineRef.current = null;
    };
  }, [canvasRef]);

  // Live theme switch without losing WebGL context or user's camera orbit
  const firstThemeEffect = useRef(true);
  useEffect(() => {
    if (firstThemeEffect.current) {
      firstThemeEffect.current = false;
      return;
    }
    engineRef.current?.setTheme(isDark);
  }, [isDark]);

  // Trigger real 3D animated transitions whenever `step` changes
  const firstStepEffect = useRef(true);
  useEffect(() => {
    if (firstStepEffect.current) {
      firstStepEffect.current = false;
      return;
    }
    engineRef.current?.triggerStepTransition(step);
  }, [step]);

  // Fly smoothly to selected camera preset or reset
  const firstPresetEffect = useRef(true);
  useEffect(() => {
    if (firstPresetEffect.current) {
      firstPresetEffect.current = false;
      return;
    }
    engineRef.current?.flyToPreset(cameraPreset);
  }, [cameraPreset, cameraResetNonce]);

  // Nudge camera zoom from toolbar +/- buttons
  useEffect(() => {
    if (zoomNonce.seq > 0) {
      engineRef.current?.nudgeZoom(zoomNonce.dir);
    }
  }, [zoomNonce]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-center text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] bg-[#F1F3EE] dark:bg-[#0D1016]">
        {webglError}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="stage-3d-canvas-host"
      className="w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
}
