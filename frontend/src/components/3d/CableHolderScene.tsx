"use client";

import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { BufferGeometry, ExtrudeGeometry, Shape } from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  type FinishOption,
  WOOD_FINISH_THEMES,
  STUDIO_3D_ENV,
} from "./woodMaterials";

export type { FinishOption };

// Outer dimensions of the solid Kashmir pine Cable Holder block
const HALF_W = 2.0;          // Total width = 4.0 (-2.0 to +2.0)
const HALF_D = 1.1;          // Total depth = 2.2 (-1.1 to +1.1)
const CORNER_R = 0.42;       // Plan-view corner radius (X-Z)
const BEVEL = 0.035;         // Artisan hand-sanded edge bevel

const W_INNER = HALF_W - CORNER_R; // 1.58 (flat front/back straight transition X)
const D_INNER = HALF_D - CORNER_R; // 0.68
const X_CORE = HALF_W - BEVEL;     // 1.965
const Z_CORE_DEPTH = (HALF_D - BEVEL) * 2; // 2.13

/**
 * Generates sample X-coordinates spanning the rounded corner zone [W_INNER, X_CORE]
 * so front-to-back extrusions curve seamlessly around the rounded X-Z end walls.
 */
function getCornerSamples(): number[] {
  const pts: number[] = [];
  const maxAngle = Math.asin(Math.min(1, (X_CORE - W_INNER) / CORNER_R));
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * maxAngle;
    pts.push(W_INNER + CORNER_R * Math.sin(a));
  }
  return pts;
}

/**
 * Curves the left and right outer vertical zones of an X-Y ExtrudeGeometry
 * to match the exact plan-view rounded-rectangle silhouette (HALF_W x HALF_D, radius CORNER_R).
 */
function applyPlanViewCornerRounding(geometry: BufferGeometry): BufferGeometry {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const ax = Math.abs(x);
    if (ax > W_INNER) {
      const dx = Math.min(CORNER_R, ax - W_INNER);
      const zLimit = D_INNER + Math.sqrt(Math.max(0, CORNER_R * CORNER_R - dx * dx));
      pos.setZ(i, z * (zLimit / HALF_D));
    }
  }
  pos.needsUpdate = true;
  return toCreasedNormals(geometry, Math.PI / 4);
}

/**
 * Main Artisan Wood Body of the Cable Holder:
 * Solid handcrafted Kashmir pine block with:
 * - Enclosed, seamlessly rounded solid left and right ends
 * - Four precision-routed pass-through cable channels cut into the lower base
 * - Matching softly pillowed solid top lid resting cleanly along the horizontal seam
 */
function CableHolderBody({ finish = "transparent" }: { finish?: FinishOption }) {
  const theme = WOOD_FINISH_THEMES[finish] || WOOD_FINISH_THEMES.transparent;

  // ── Lower Slotted Base (Single unified wood block with 4 channels & enclosed ends) ──
  const lowerBaseGeometry = useMemo(() => {
    const shape = new Shape();
    const cornerXs = getCornerSamples();
    const yBottom = BEVEL;
    const yTop = 0.795;       // Finished top with +BEVEL = 0.83
    const ySlotFloor = 0.305; // Finished slot bottom with +BEVEL = 0.34
    const slotR = 0.045;      // Gently rounded router bottom corners

    // Bottom edge: left -> right
    shape.moveTo(-X_CORE, yBottom);
    for (let i = cornerXs.length - 2; i >= 0; i--) {
      shape.lineTo(-cornerXs[i], yBottom);
    }
    for (let i = 0; i < cornerXs.length; i++) {
      shape.lineTo(cornerXs[i], yBottom);
    }

    // Right outer edge up to top of lower block
    shape.lineTo(X_CORE, yTop);

    // Top-right curved end zone -> right enclosed solid end wall
    for (let i = cornerXs.length - 2; i >= 0; i--) {
      shape.lineTo(cornerXs[i], yTop);
    }

    // 4 symmetrical pass-through cable channels across [-1.125, +1.125]
    // Core slot width = 0.33 (finished clear channel = 0.26 after bevel)
    // Core pillar width = 0.31 (finished divider = 0.38 after bevel)
    const slotCenters = [0.96, 0.32, -0.32, -0.96];
    const halfSlotCore = 0.165;

    for (const cx of slotCenters) {
      const rightEdge = cx + halfSlotCore;
      const leftEdge = cx - halfSlotCore;

      shape.lineTo(rightEdge, yTop);
      shape.lineTo(rightEdge, ySlotFloor + slotR);
      shape.quadraticCurveTo(rightEdge, ySlotFloor, rightEdge - slotR, ySlotFloor);
      shape.lineTo(leftEdge + slotR, ySlotFloor);
      shape.quadraticCurveTo(leftEdge, ySlotFloor, leftEdge, ySlotFloor + slotR);
      shape.lineTo(leftEdge, yTop);
    }

    // Left enclosed solid end wall -> top-left curved end zone
    for (let i = 0; i < cornerXs.length; i++) {
      shape.lineTo(-cornerXs[i], yTop);
    }
    shape.closePath();

    const raw = new ExtrudeGeometry(shape, {
      depth: Z_CORE_DEPTH,
      steps: 1,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: BEVEL,
      bevelThickness: BEVEL,
    });
    raw.translate(0, 0, -Z_CORE_DEPTH / 2);

    return applyPlanViewCornerRounding(raw);
  }, []);

  // ── Upper Solid Pine Lid Cap (Matches lower footprint with softly rounded top crown) ──
  const topLidGeometry = useMemo(() => {
    const lidBevel = 0.048;
    const wCore = HALF_W - lidBevel;
    const dCore = HALF_D - lidBevel;
    const rCore = Math.max(0.05, CORNER_R - lidBevel);

    const shape = new Shape();
    const rx = wCore - rCore;
    const rz = dCore - rCore;
    shape.moveTo(-rx, -dCore);
    shape.lineTo(rx, -dCore);
    shape.absarc(rx, -rz, rCore, -Math.PI / 2, 0, false);
    shape.lineTo(wCore, rz);
    shape.absarc(rx, rz, rCore, 0, Math.PI / 2, false);
    shape.lineTo(-rx, dCore);
    shape.absarc(-rx, rz, rCore, Math.PI / 2, Math.PI, false);
    shape.lineTo(-wCore, -rz);
    shape.absarc(-rx, -rz, rCore, Math.PI, Math.PI * 1.5, false);
    shape.closePath();

    const raw = new ExtrudeGeometry(shape, {
      depth: 0.39,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: lidBevel,
      bevelThickness: lidBevel,
    });
    // Rotate flat into X-Z plane and place bottom bevel face cleanly at y = 0
    raw.rotateX(-Math.PI / 2);
    raw.translate(0, lidBevel, 0);

    return toCreasedNormals(raw, Math.PI / 4);
  }, []);

  return (
    <group position={[0, -0.58, 0]}>
      {/* Unified lower slotted base with enclosed side ends */}
      <mesh castShadow geometry={lowerBaseGeometry} position={[0, 0, 0]}>
        <meshStandardMaterial
          color={theme.primary}
          roughness={theme.roughness}
          metalness={theme.metalness}
        />
      </mesh>

      {/* Top weighted solid pine lid sitting flush atop the base */}
      <mesh castShadow geometry={topLidGeometry} position={[0, 0.825, 0]}>
        <meshStandardMaterial
          color={theme.primary}
          roughness={theme.roughness}
          metalness={theme.metalness}
        />
      </mesh>
    </group>
  );
}

export function CableHolderScene({ finish = "transparent" }: { finish?: FinishOption }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [4.6, 3.0, 5.4], fov: 36 }}
      aria-label="Interactive 3D model of the Dridha artisan wooden cable holder"
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      <color attach="background" args={[STUDIO_3D_ENV.backgroundColor]} />
      <ambientLight intensity={STUDIO_3D_ENV.ambientIntensity} />
      <hemisphereLight
        args={[
          STUDIO_3D_ENV.hemisphereSky,
          STUDIO_3D_ENV.hemisphereGround,
          STUDIO_3D_ENV.hemisphereIntensity,
        ]}
      />
      <directionalLight
        position={STUDIO_3D_ENV.keyLightPos}
        intensity={STUDIO_3D_ENV.keyLightIntensity}
      />
      <directionalLight
        position={STUDIO_3D_ENV.fillLightPos}
        intensity={STUDIO_3D_ENV.fillLightIntensity}
        color={STUDIO_3D_ENV.fillLightColor}
      />
      <directionalLight
        position={STUDIO_3D_ENV.underLightPos}
        intensity={STUDIO_3D_ENV.underLightIntensity}
        color={STUDIO_3D_ENV.fillLightColor}
      />

      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.15}>
        <CableHolderBody finish={finish} />
      </Float>

      <ContactShadows
        position={[0, -0.92, 0]}
        opacity={0.38}
        scale={8.5}
        blur={2.4}
        far={3.8}
      />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={0.65}
        maxPolarAngle={1.82}
      />
    </Canvas>
  );
}
