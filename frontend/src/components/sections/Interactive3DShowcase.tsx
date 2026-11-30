"use client";

import { useState, useCallback, useId } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowDownRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const AtelierScene = dynamic(
  () => import("@/components/3d/AtelierScene").then((m) => m.AtelierScene),
  {
    ssr: false,
    loading: () => <Loading3DFallback label="Loading ShiftDesk 3D Studio…" />,
  }
);

const MobileHolderScene = dynamic(
  () => import("@/components/3d/MobileHolderScene").then((m) => m.MobileHolderScene),
  {
    ssr: false,
    loading: () => <Loading3DFallback label="Loading 3D Mobile Stand…" />,
  }
);

const TabletStandScene = dynamic(
  () => import("@/components/3d/TabletStandScene").then((m) => m.TabletStandScene),
  {
    ssr: false,
    loading: () => <Loading3DFallback label="Loading 3D Tablet Stand…" />,
  }
);

const DropzoneScene = dynamic(
  () => import("@/components/3d/DropzoneScene").then((m) => m.DropzoneScene),
  {
    ssr: false,
    loading: () => <Loading3DFallback label="Loading 3D Dropzone…" />,
  }
);

const CustomCaddyScene = dynamic(
  () => import("@/components/3d/CustomCaddyScene").then((m) => m.CustomCaddyScene),
  {
    ssr: false,
    loading: () => <Loading3DFallback label="Loading Bespoke 3D Piece…" />,
  }
);

const CableHolderScene = dynamic(
  () => import("@/components/3d/CableHolderScene").then((m) => m.CableHolderScene),
  {
    ssr: false,
    loading: () => <Loading3DFallback label="Loading 3D Cable Holder…" />,
  }
);

function Loading3DFallback({ label }: { label: string }) {
  return (
    <div className="w-full h-full min-h-[500px] flex items-center justify-center bg-[#ebdfcb]/50 backdrop-blur-xs">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#123526]/30 border-t-[#123526] animate-spin" />
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#123526]/60">
          {label}
        </span>
      </div>
    </div>
  );
}

interface ShowcaseSlide {
  id: string;
  slug: string;
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  italicHighlight?: boolean;
  description: string;
  caption: string;
  gradientBg: string;
  rightBg: string;
  ctaText: string;
  isCustom?: boolean;
  specs?: { label: string; val: string }[];
  Scene: React.ComponentType;
}

const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: "shiftdesk-stand",
    slug: "shiftdesk-stand",
    eyebrow: "ShiftDesk Stand — 3D Preview",
    headingLine1: "Made to shift",
    headingLine2: "with your day.",
    italicHighlight: false,
    description:
      "An interactive model shaped from the photographed adjustable stand: its wide base, angled board, carved openings and front retaining blocks. Drag to view it from every side.",
    caption: "A rotating form study — drag to take a closer look",
    gradientBg: "radial-gradient(circle at 50% 42%, #f9f1e3 0, #e2c8a6 55%, #c99163 120%)",
    rightBg: "#fbf9f1",
    ctaText: "Meet the collection",
    Scene: AtelierScene,
  },
  {
    id: "mobile-stand",
    slug: "mobile-stand",
    eyebrow: "Mobile Holder — 3D Preview",
    headingLine1: "Two pieces.",
    headingLine2: "One easy perch.",
    italicHighlight: true,
    description:
      "A compact mobile holder assembled through its precision cut joints: a rounded upright backrest locks into the low wooden cradle, with sculpted front rests to hold a phone securely.",
    caption: "An interlocking form study — drag to take a closer look",
    gradientBg: "radial-gradient(circle at 50% 42%, #fff7e8 0, #e9cfaa 56%, #cb9361 120%)",
    rightBg: "#faf6ed",
    ctaText: "Meet the collection",
    Scene: MobileHolderScene,
  },
  {
    id: "laptop-stand",
    slug: "laptop-stand",
    eyebrow: "Laptop & Tablet Riser — 3D Preview",
    headingLine1: "Slotted elevation",
    headingLine2: "for modern desks.",
    italicHighlight: true,
    description:
      "An architectural laptop riser carved with multi-angle slots: two interlocking side supports, precision angle adjustment, and open ventilation channels.",
    caption: "A multi-angle riser study — drag to take a closer look",
    gradientBg: "radial-gradient(circle at 50% 42%, #fff7e8 0, #e9cfaa 56%, #cb9361 120%)",
    rightBg: "#faf6ed",
    ctaText: "Meet the collection",
    Scene: TabletStandScene,
  },
  {
    id: "dropzone",
    slug: "dropzone",
    eyebrow: "Dropzone Dock — 3D Preview",
    headingLine1: "Dual-purpose anchor",
    headingLine2: "for headphone & phone.",
    italicHighlight: true,
    description:
      "Engineered from solid Kashmiri pine: a tall vertical headphone pillar perched over a curved phone groove and catchall tray.",
    caption: "A dual-dock form study — drag to take a closer look",
    gradientBg: "radial-gradient(circle at 50% 42%, #fff8eb 0, #ebd1ac 56%, #c8905d 120%)",
    rightBg: "#faf7ee",
    ctaText: "Meet the collection",
    Scene: DropzoneScene,
  },
  {
    id: "cable-holder",
    slug: "cable-holder",
    eyebrow: "Cable Holder — 3D Preview",
    headingLine1: "Route clean.",
    headingLine2: "Work clear.",
    italicHighlight: true,
    description:
      "A handcrafted Kashmir pine cable organizer with 4 precision-routed pass-through channels. Weighted solid wood block keeps power cords, braided laptop cables, and phone chargers neatly anchored without desk clutter.",
    caption: "A cable organizer study — drag to take a closer look",
    gradientBg: "radial-gradient(circle at 50% 42%, #fff8eb 0, #ebd1ac 56%, #c8905d 120%)",
    rightBg: "#faf7ee",
    ctaText: "Meet the collection",
    Scene: CableHolderScene,
  },
  {
    id: "custom-artisan-desk-caddy",
    slug: "custom-artisan-desk-caddy",
    eyebrow: "Bespoke Woodcraft — Made to Order",
    headingLine1: "Carved for",
    headingLine2: "your ritual.",
    italicHighlight: true,
    description:
      "A bespoke desk sculpture crafted from seasoned solid pine: a hollowed semi-cylinder tray with an inward-carved sculpted end, paired with a hollow cylinder resting on its right surface area featuring a signature top aperture hole and natural knothole grain.",
    caption: "Custom Commission — 3D Model",
    gradientBg: "radial-gradient(circle at 50% 42%, #fff5e3 0, #e8cfa8 56%, #c58d59 120%)",
    rightBg: "#faf6ee",
    ctaText: "Explore Custom Product",
    isCustom: true,
    specs: [
      { label: "Hollow Semi-Cylinder", val: "24 × 9.5 × 6.5 cm" },
      { label: "Side Hollow Cylinder", val: "Ø 6.2 cm with Top Hole" },
      { label: "Opposite End Detail", val: "Sculpted Inward-Carved Cove" },
      { label: "Artisan Polish", val: "Warm Amber Linseed & Wax" },
    ],
    Scene: CustomCaddyScene,
  },
];

export function Interactive3DShowcase() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? SHOWCASE_SLIDES.length - 1 : prev - 1));
  }, []);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev === SHOWCASE_SLIDES.length - 1 ? 0 : prev + 1));
  }, []);

  const slide = SHOWCASE_SLIDES[currentIndex];
  const ActiveScene = slide.Scene;

  return (
    <section
      id="3d-showcase"
      className="relative w-full border-t border-warmgrey/50 overflow-hidden bg-[#ebdfcb] select-none"
      aria-label="Interactive 3D Product Showcase"
    >
      {/* ── Left Navigation Arrow ── */}
      <button
        onClick={prevSlide}
        aria-label="Previous 3D Model"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 border-[#123526]/50 bg-white/90 backdrop-blur-md text-[#123526] hover:bg-[#123526] hover:text-[#fbf9f1] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center shadow-lg cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7 stroke-[2.5]" />
      </button>

      {/* ── Right Navigation Arrow ── */}
      <button
        onClick={nextSlide}
        aria-label="Next 3D Model"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 border-[#123526]/50 bg-white/90 backdrop-blur-md text-[#123526] hover:bg-[#123526] hover:text-[#fbf9f1] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center shadow-lg cursor-pointer"
      >
        <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7 stroke-[2.5]" />
      </button>

      {/* ── Slide Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] min-h-[660px] lg:min-h-[720px]">
        {/* Left: Interactive 3D Canvas */}
        <div
          key={`canvas-${slide.id}`}
          className="relative min-h-[460px] sm:min-h-[540px] lg:min-h-[720px] overflow-hidden transition-colors duration-500"
          style={{ background: slide.gradientBg }}
        >
          {/* Inset border outline */}
          <div className="absolute inset-4 sm:inset-5 z-10 border border-[#13261d]/15 rounded-2xl pointer-events-none" />

          {/* Caption / Badge */}
          {slide.isCustom ? (
            <div className="absolute z-20 top-7 left-7 sm:top-9 sm:left-9 flex items-center gap-2 px-3 py-1.5 bg-[#123526]/90 backdrop-blur-md text-[#fbf9f1] rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-widest shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#dfa663]" />
              {slide.caption}
            </div>
          ) : (
            <span className="absolute z-20 top-7 left-7 sm:top-9 sm:left-9 max-w-[14rem] text-[#123526] text-[10px] sm:text-[11px] font-black uppercase tracking-[0.1em] leading-relaxed select-none pointer-events-none">
              {slide.caption}
            </span>
          )}

          {/* 3D Scene Viewport */}
          <div className="w-full h-full absolute inset-0">
            <ActiveScene />
          </div>

          {/* Star note at the bottom of the 3D model canvas */}
          <div className="absolute z-20 bottom-7 left-7 right-7 sm:bottom-9 sm:left-9 sm:right-9 pointer-events-none">
            <span className="text-[10px] sm:text-[11px] text-[#123526]/70 italic block select-none">
              *Note: 3D model colors may slightly differ from actual handcrafted pine finish.
            </span>
          </div>
        </div>

        {/* Right: Editorial Details & CTA */}
        <div
          key={`content-${slide.id}`}
          className="flex flex-col items-start justify-center p-8 sm:p-14 lg:p-20 transition-colors duration-500"
          style={{ backgroundColor: slide.rightBg }}
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-4">
            <span className="block w-8 h-px bg-[#9a6039]" />
            <span className="text-[#9a6039] text-[11px] font-black uppercase tracking-[0.17em]">
              {slide.eyebrow}
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-serif font-normal text-[#123526] tracking-[-0.06em] leading-[0.88] mb-5 text-[clamp(2.8rem,5vw,5.5rem)]">
            {slide.headingLine1}
            <br />
            {slide.italicHighlight ? (
              <span className="italic font-light text-[#c28959]">{slide.headingLine2}</span>
            ) : (
              slide.headingLine2
            )}
          </h2>

          {/* Description */}
          <p className="max-w-[28rem] text-[#13261d]/70 text-sm sm:text-base leading-relaxed mb-6">
            {slide.description}
          </p>

          {/* Custom Specification Pills (when on bespoke caddy slide) */}
          {slide.specs && (
            <div className="space-y-2.5 w-full max-w-[28rem] mb-6">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {slide.specs.map((spec, sIdx) => (
                  <div key={sIdx} className="p-3 bg-[#123526]/5 rounded-xl border border-[#123526]/10">
                    <span className="block font-bold text-[#123526] uppercase tracking-wider text-[10px]">
                      {spec.label}
                    </span>
                    <span className="text-[#13261d]/80 font-mono text-[11px]">{spec.val}</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#13261d]/65 italic leading-snug">
                *Dimensions and weight shown above are for this displayed model. Custom orders are shaped to your specific workstation dimensions.
              </p>
            </div>
          )}

          {/* CTA & Slide Indicators */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 w-full">
            <Link
              href={`/products/${slide.slug}`}
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#123526] text-[#fbf9f1] font-bold text-xs uppercase tracking-widest rounded-full hover:bg-[#6d4024] hover:-translate-y-0.5 transition-all duration-300 shadow-medium w-fit cursor-pointer"
            >
              {slide.ctaText}
              <ArrowDownRight className="w-4 h-4" />
            </Link>

            {/* Slide Index Counter & Dot Indicators */}
            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="flex items-center gap-1.5">
                {SHOWCASE_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setDirection(idx > currentIndex ? 1 : -1);
                      setCurrentIndex(idx);
                    }}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      currentIndex === idx
                        ? "w-7 bg-[#123526]"
                        : "w-2 bg-[#123526]/20 hover:bg-[#123526]/50"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-mono font-bold text-[#123526]/60">
                0{currentIndex + 1} / 0{SHOWCASE_SLIDES.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
