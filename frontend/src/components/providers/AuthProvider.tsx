"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { api } from "@/lib/api";
import type { User } from "@/types/user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    // Silent pre-warming ping to wake up backend (e.g. Render free tier cold-start) proactively on visit
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      fetch(`${apiBase}/api/health`, { method: "GET", keepalive: true }).catch(() => {});
    } catch {
      // Ignore background wake-up errors
    }

    const supabase = createClient();

    const handleSessionChange = async (session: any) => {
      if (session?.user) {
        const prevUser = useAuthStore.getState().user;
        const currentEmail = session.user.email?.trim().toLowerCase();
        const prevEmail = prevUser?.email?.trim().toLowerCase();

        // Only clear cart if a genuinely DIFFERENT user account signed in
        if (prevUser && prevEmail && currentEmail && prevEmail !== currentEmail) {
          useCartStore.getState().clearCart();
        }

        const appRole = (session.user.app_metadata?.role as "admin" | "customer") || "customer";

        setUser({
          id: session.user.id,
          email: session.user.email || "",
          full_name:
            session.user.user_metadata?.full_name ||
            session.user.email?.split("@")[0] ||
            "User",
          phone: session.user.user_metadata?.phone || session.user.phone || null,
          role: appRole,
          created_at: session.user.created_at,
        });

        // Sync with backend profile (authoritative source of truth for DB role & active status)
        try {
          const profile = await api.get<User>("/api/auth/me", {
            token: session.access_token,
          });
          if (profile) {
            setUser(profile);
          }
        } catch (err: any) {
          // If backend returns 401/403/404 (e.g. account deleted or deactivated), sign out immediately
          if (
            err?.status === 401 ||
            err?.status === 403 ||
            err?.status === 404 ||
            err?.message?.includes("no longer exists")
          ) {
            await supabase.auth.signOut().catch(() => {});
            useAuthStore.getState().logout();
            setUser(null);
            return;
          }
        }

        // Resume pending Add to Cart action once if one exists
        const pending = useAuthStore.getState().consumePendingCartItem();
        if (pending) {
          useCartStore.getState().addItem(pending);
          useCartStore.getState().openCart();
          useAuthStore.getState().closeAuthModal();
        }
      } else {
        // If session is null/logged out, clear auth user state only.
        setUser(null);
      }
      setLoading(false);
    };

    // Consolidated active account validation (checks if user was deleted or session revoked)
    const verifyActiveSession = async () => {
      const currentUser = useAuthStore.getState().user;
      if (!currentUser) return;

      try {
        // Single consolidated check: verifies Supabase token & database role/status in one trip
        await api.get<User>("/api/auth/me");
      } catch (err: any) {
        if (
          err?.status === 401 ||
          err?.status === 403 ||
          err?.status === 404 ||
          err?.message?.includes("no longer exists")
        ) {
          await supabase.auth.signOut().catch(() => {});
          useAuthStore.getState().logout();
          setUser(null);
          if (
            window.location.pathname.startsWith("/profile") ||
            window.location.pathname.startsWith("/admin")
          ) {
            window.location.href =
              "/login?redirect=" + encodeURIComponent(window.location.pathname);
          }
        }
      }
    };

    // Check when tab becomes visible with a 5-minute cooldown (prevents rapid DevTools/tab switching spam)
    let lastVerified = Date.now();
    const handleVisibility = () => {
      const now = Date.now();
      if (
        document.visibilityState === "visible" &&
        now - lastVerified > 5 * 60 * 1000 &&
        useAuthStore.getState().user
      ) {
        lastVerified = now;
        verifyActiveSession();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    supabase.auth.getSession().then(({ data: { session } }) => {
      handleSessionChange(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSessionChange(session);
    });

    return () => {
      subscription.unsubscribe();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [setUser, setLoading]);

  return <>{children}</>;
}
