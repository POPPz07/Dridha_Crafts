"use client";

export type FinishOption = "transparent" | "brown" | "unpolished";

export interface WoodColorTheme {
  primary: string;   // Main body / deck / column
  accent: string;    // Stopper / raised lip / secondary rail
  detail: string;    // Dowel pins / joint accents / edges
  roughness: number; // Surface polish level
  metalness: number;
}

/**
 * Single source of truth for Dridha Crafts 3D materials.
 * Two signature finishes:
 * 1. Classic Natural Polish (Signature Kashmir blonde pine with protective clear sheen)
 * 2. Rich Brown Polish (Deep rich artisan warm brown pine stain)
 */
export const WOOD_FINISH_THEMES: Record<string, WoodColorTheme> = {
  transparent: {
    primary: "#c58847", // Classic Natural Polish: Warm natural Kashmir pine wood brown with clear sheen
    accent: "#aa6d31",
    detail: "#b87a3d",
    roughness: 0.36,
    metalness: 0.02,
  },
  brown: {
    primary: "#b86a2a", // Rich Brown Polish: Deep rich artisan warm brown pine polish
    accent: "#964f19",
    detail: "#a55c20",
    roughness: 0.42,
    metalness: 0.02,
  },
  // Fallback alias for safety (maps to Classic Natural Polish)
  unpolished: {
    primary: "#c58847",
    accent: "#aa6d31",
    detail: "#b87a3d",
    roughness: 0.36,
    metalness: 0.02,
  },
};

/**
 * Unified Studio Lighting Environment for all product 3D viewports.
 */
export const STUDIO_3D_ENV = {
  backgroundColor: "#eedfc8",
  hemisphereSky: "#fff8ec",
  hemisphereGround: "#fff0dc", // Warm bright pine bounce so underside matches top and front color
  hemisphereIntensity: 2.2,
  ambientIntensity: 1.4,
  keyLightPos: [5, 7.5, 4.5] as [number, number, number],
  keyLightIntensity: 1.4,
  fillLightPos: [-4.5, 2.5, -3] as [number, number, number],
  fillLightColor: "#fff3e3",
  fillLightIntensity: 1.2,
  underLightPos: [0, -4, 2] as [number, number, number],
  underLightIntensity: 0.9,
};
