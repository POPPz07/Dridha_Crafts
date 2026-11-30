"use client";

import { type ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLenis, getLenis } from "@/hooks/useLenis";

export function LenisProvider({ children }: { children: ReactNode }) {
  useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if URL has a hash target
    const hash = window.location.hash;
    if (hash) {
      try {
        const el = document.querySelector(hash);
        if (el) {
          const lenis = getLenis();
          if (lenis) {
            lenis.scrollTo(el as HTMLElement, { immediate: true });
          } else {
            el.scrollIntoView();
          }
          return;
        }
      } catch {
        // Fallback to top if invalid selector
      }
    }

    // Scroll to top immediately on route change
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return <>{children}</>;
}
