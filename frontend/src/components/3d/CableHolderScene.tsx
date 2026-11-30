"use client";

import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import {
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  TorusGeometry,
  Vector3,
} from "three";
import {
  type FinishOption,
  WOOD_FINISH_THEMES,
  STUDIO_3D_ENV,
} from "./woodMaterials";

export type { FinishOption };

/**
 * Main Artisan Wood Body of the Cable Holder:
 * Sculpted solid Kashmir pine block with 4 precision-routed cable channels,
 * rounded outer shoulders, and a distinct top lid / cap separation seam.
 */
function CableHolderBody({ finish = "transparent" }: { finish?: FinishOption }) {
  const theme = WOOD_FINISH_THEMES[finish] || WOOD_FINISH_THEMES.transparent;

  // ── Lower Base Body with 4 Routed Cable U-Notches ──
  const baseGeometry = useMemo(() => {
    const shape = new Shape();
    const w = 2.0;    // half-width (-2.0 to +2.0)
    const h = 0.58;   // base height
    const cr = 0.18;  // corner radius

    // Outer perimeter of the base block
    shape.moveTo(-w + cr, 0);
    shape.lineTo(w - cr, 0);
    shape.quadraticCurveTo(w, 0, w, cr);
    shape.lineTo(w, h);
    shape.lineTo(-w, h);
    shape.lineTo(-w, cr);
    shape.quadraticCurveTo(-w, 0, -w + cr, 0);

    return new ExtrudeGeometry(shape, {
      depth: 2.2,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
  }, []);

  // ── Upper Solid Pine Lid Cap with Soft Pillowed Crown ──
  const lidGeometry = useMemo(() => {
    const shape = new Shape();
    const w = 2.0;
    const h = 0.46;
    const cr = 0.22;

    shape.moveTo(-w, 0);
    shape.lineTo(w, 0);
    shape.lineTo(w, h - cr);
    shape.quadraticCurveTo(w, h, w - cr, h);
    shape.lineTo(-w + cr, h);
    shape.quadraticCurveTo(-w, h, -w, h - cr);
    shape.lineTo(-w, 0);

    return new ExtrudeGeometry(shape, {
      depth: 2.2,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
  }, []);

  return (
    <group position={[0, -0.42, 0]}>
      {/* Lower base block */}
      <mesh
        castShadow
        geometry={baseGeometry}
        position={[0, 0, -1.1]}
      >
        <meshStandardMaterial
          color={theme.primary}
          roughness={theme.roughness}
          metalness={theme.metalness}
        />
      </mesh>

      {/* 4 Carved Wooden Channel Dividers / Slot Pillars between base & lid */}
      {[-1.22, -0.42, 0.42, 1.22].map((x, idx) => (
        <group key={idx} position={[x, 0.58, 0]}>
          {/* Inner channel depth slot indicator */}
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.24, 0.28, 2.24]} />
            <meshStandardMaterial
              color={theme.accent}
              roughness={theme.roughness + 0.05}
              metalness={theme.metalness}
            />
          </mesh>
        </group>
      ))}

      {/* Top weighted pine lid cap */}
      <mesh
        castShadow
        geometry={lidGeometry}
        position={[0, 0.86, -1.1]}
      >
        <meshStandardMaterial
          color={theme.primary}
          roughness={theme.roughness}
          metalness={theme.metalness}
        />
      </mesh>

      {/* Subtle hairline shadow seam between base & lid */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[4.02, 0.02, 2.22]} />
        <meshStandardMaterial
          color={theme.detail}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* ── 4 Managed Workstation Cables ── */}

      {/* Cable 1: Phone charging black cable (leftmost) */}
      <group position={[-1.6, 0.72, 0]}>
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 3.2, 16]} />
          <meshStandardMaterial color="#222222" roughness={0.4} metalness={0.1} />
        </mesh>
        {/* Curving lead to front */}
        <mesh position={[0.08, -0.32, 1.8]} rotation={[0.4, 0.2, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 1.2, 16]} />
          <meshStandardMaterial color="#222222" roughness={0.4} metalness={0.1} />
        </mesh>
      </group>

      {/* Cable 2: Braided grey laptop USB-C cable (mid-left) */}
      <group position={[-0.82, 0.72, 0]}>
        <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 3.4, 16]} />
          <meshStandardMaterial color="#6a7280" roughness={0.75} metalness={0.05} />
        </mesh>
      </group>

      {/* Cable 3: Heavy black power cord with authentic 3-pin plug head in front (mid-right) */}
      <group position={[0.02, 0.72, 0]}>
        <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 2.8, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.35} metalness={0.1} />
        </mesh>
        {/* Large 3-pin molded power plug body */}
        <group position={[0.05, -0.15, 1.7]} rotation={[-0.35, 0.15, 0]}>
          {/* Main round cylindrical plug body */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.24, 0.52, 24]} />
            <meshStandardMaterial color="#151515" roughness={0.3} metalness={0.1} />
          </mesh>
          {/* Metal pins: Earth pin (top) */}
          <mesh position={[0, 0.14, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.32, 16]} />
            <meshStandardMaterial color="#d4af37" roughness={0.2} metalness={0.9} />
          </mesh>
          {/* Live & Neutral pins */}
          <mesh position={[-0.11, -0.06, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.038, 0.28, 16]} />
            <meshStandardMaterial color="#d4af37" roughness={0.2} metalness={0.9} />
          </mesh>
          <mesh position={[0.11, -0.06, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.038, 0.28, 16]} />
            <meshStandardMaterial color="#d4af37" roughness={0.2} metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Cable 4: USB-A grey connector cable (rightmost) */}
      <group position={[0.82, 0.72, 0]}>
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 3.2, 16]} />
          <meshStandardMaterial color="#88929e" roughness={0.5} metalness={0.15} />
        </mesh>
        {/* USB rectangular head */}
        <group position={[0.02, -0.05, 1.85]} rotation={[-0.1, 0.1, 0]}>
          <mesh>
            <boxGeometry args={[0.22, 0.12, 0.45]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.2} />
          </mesh>
          {/* Metal USB-A connector tip */}
          <mesh position={[0, 0, 0.28]}>
            <boxGeometry args={[0.18, 0.08, 0.22]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.15} metalness={0.85} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function CableHolderScene({ finish = "transparent" }: { finish?: FinishOption }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [4.8, 3.2, 5.8], fov: 36 }}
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
