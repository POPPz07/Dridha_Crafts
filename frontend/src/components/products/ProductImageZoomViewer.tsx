"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, X, Move } from "lucide-react";
import { getLenis } from "@/hooks/useLenis";

interface ProductImageZoomViewerProps {
  src: string;
  alt: string;
  priority?: boolean;
}

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 3.5;
const ZOOM_STEP = 0.5;

export function ProductImageZoomViewer({ src, alt, priority = false }: ProductImageZoomViewerProps) {
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0, initialPanX: 0, initialPanY: 0 });
  const hasMovedRef = useRef(false);

  // Reset zoom and pan whenever the selected photo changes
  useEffect(() => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  }, [src]);

  // Lock body scroll and pause Lenis while fullscreen lightbox is open
  useEffect(() => {
    if (isFullscreen) {
      const lenis = getLenis();
      lenis?.stop();
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
        lenis?.start();
      };
    }
  }, [isFullscreen]);

  // Helper to clamp pan based on container bounds and current zoom
  const clampPan = useCallback((x: number, y: number, currentZoom: number, container: HTMLElement | null) => {
    if (!container || currentZoom <= 1.0) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    const maxPanX = (rect.width * (currentZoom - 1)) / 2;
    const maxPanY = (rect.height * (currentZoom - 1)) / 2;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  }, []);

  const handleZoomIn = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 10) / 10);
      setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next, containerRef.current));
      return next;
    });
  };

  const handleZoomOut = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 10) / 10);
      if (next <= 1.0) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next, containerRef.current));
      }
      return next;
    });
  };

  const handleResetZoom = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  // Mouse wheel zoom over the image
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = -e.deltaY * 0.0015;
      setZoom((prev) => {
        const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round((prev + zoomFactor) * 100) / 100));
        if (next <= 1.0) {
          setPan({ x: 0, y: 0 });
        } else {
          setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next, el));
        }
        return next;
      });
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, [clampPan]);

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1.0) return;
    setIsDragging(true);
    hasMovedRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      initialPanX: pan.x,
      initialPanY: pan.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoom <= 1.0) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;
    if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
      hasMovedRef.current = true;
    }
    const targetX = dragStartRef.current.initialPanX + deltaX;
    const targetY = dragStartRef.current.initialPanY + deltaY;
    setPan(clampPan(targetX, targetY, zoom, containerRef.current));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Click handler (toggle zoom if user didn't drag)
  const handleClick = (e: React.MouseEvent) => {
    if (hasMovedRef.current) return;
    if (zoom === 1.0) {
      // Zoom into 2.0x centered
      setZoom(2.0);
      setPan({ x: 0, y: 0 });
    } else if (zoom < 3.0) {
      setZoom(3.0);
    } else {
      handleResetZoom();
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        data-lenis-prevent="true"
        className={`relative aspect-[4/3] rounded-3xl overflow-hidden bg-white border border-warmgrey/60 shadow-medium transition-all duration-300 flex items-center justify-center select-none ${
          zoom > 1.0 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"
        }`}
      >
        {/* Scaled & Panned Image */}
        <div
          className="relative w-full h-full will-change-transform"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0px) scale(${zoom})`,
            transition: isDragging ? "none" : "transform 0.25s ease-out",
          }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            className="object-contain p-4 select-none pointer-events-none"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority={priority}
          />
        </div>

        {/* Floating Interactive Zoom & Pan Toolbar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex items-center gap-1 bg-white/90 backdrop-blur-md px-2 py-1.5 rounded-full border border-warmgrey/70 shadow-md text-charcoal select-none"
        >
          {/* Zoom Out (-) */}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1.0}
            aria-label="Zoom Out"
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-stone-200/70 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          {/* Zoom Level Indicator */}
          <span className="text-[11px] font-mono font-bold px-1 min-w-[40px] text-center text-charcoal/80">
            {Math.round(zoom * 100)}%
          </span>

          {/* Zoom In (+) */}
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom In"
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-stone-200/70 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          {/* Reset button (visible when zoomed) */}
          {zoom > 1.0 && (
            <button
              type="button"
              onClick={handleResetZoom}
              title="Reset Zoom"
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-stone-200/70 text-charcoal/70 transition-colors ml-0.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Fullscreen Expand */}
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            title="Expand Fullscreen"
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-stone-200/70 text-charcoal/70 transition-colors border-l border-warmgrey/60 pl-1.5 ml-1 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Free Hand Hint (when zoomed) */}
        {zoom > 1.0 && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex items-center gap-1.5 bg-[#123526]/85 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-medium text-white shadow-sm pointer-events-none">
            <Move className="w-3 h-3 text-brand-gold animate-pulse" />
            <span>Drag freely to explore details · Scroll to zoom</span>
          </div>
        )}
      </div>

      {/* ── Fullscreen Lightbox Modal ── */}
      {isFullscreen && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-[120] bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8 select-none overscroll-contain animate-fade-in"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between z-30">
            <div className="text-white/80 text-xs sm:text-sm font-semibold truncate max-w-md">
              {alt}
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close Fullscreen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Fullscreen Interactive Viewport */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center ${
              zoom > 1.0 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"
            }`}
          >
            <div
              className="relative w-full h-full max-w-6xl max-h-[85vh] will-change-transform"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0px) scale(${zoom})`,
                transition: isDragging ? "none" : "transform 0.25s ease-out",
              }}
            >
              <Image
                src={src}
                alt={alt}
                fill
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                className="object-contain p-2 select-none pointer-events-none"
                sizes="100vw"
                priority
              />
            </div>
          </div>

          {/* Fullscreen Bottom Controls */}
          <div className="flex items-center justify-center gap-3 z-30 pt-2">
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-lg px-4 py-2 rounded-full text-white border border-white/20 shadow-xl">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 1.0}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <span className="text-xs font-mono font-bold px-2 min-w-[50px] text-center">
                {Math.round(zoom * 100)}%
              </span>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              {zoom > 1.0 && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  title="Reset Zoom"
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors ml-1 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
