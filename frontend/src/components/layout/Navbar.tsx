"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, User as UserIcon, X, Heart, Menu, LogOut, Package, Shield } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { PRODUCTS_DATA, BUNDLES_DATA } from "@/lib/products-data";
import { createClient } from "@/lib/supabase";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Our Story", href: "/story" },
  { label: "Help", href: "/help" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      useAuthStore.getState().logout();
      useCartStore.getState().clearCart();
      setUserMenuOpen(false);
      setMobileMenuOpen(false);
    } catch {
      useAuthStore.getState().logout();
      useCartStore.getState().clearCart();
      setUserMenuOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const cartItems = useCartStore((s) => s.items);
  const totalCartItems = useMemo(
    () => cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0),
    [cartItems]
  );
  const toggleCart = useCartStore((s) => s.toggleCart);
  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const productIds = useWishlistStore((s) => s.productIds);
  // Ensure we only count active catalog items
  const wishlistCount = useMemo(
    () => productIds.filter((id) => PRODUCTS_DATA.some((p) => p.id === id)).length,
    [productIds]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prune any legacy test items from local storage that are no longer in catalog
  useEffect(() => {
    if (!mounted) return;
    const validWishlist = productIds.filter((id) => PRODUCTS_DATA.some((p) => p.id === id));
    if (validWishlist.length !== productIds.length) {
      useWishlistStore.getState().setProductIds(validWishlist);
    }

    const validCart = cartItems.filter(
      (item) =>
        item.id?.startsWith("bundle-") ||
        BUNDLES_DATA.some((b) => b.id === item.id || b.id === item.product_id) ||
        PRODUCTS_DATA.some((p) => p.id === item.product_id || p.id === item.id)
    );
    if (validCart.length !== cartItems.length) {
      useCartStore.getState().setItems(validCart);
    }
  }, [mounted, productIds, cartItems]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Solid signature dark-pine green (#0e2a1e) across all pages for 100% visual consistency.
  // On scroll: tighter shadow and crisp border.
  const headerBg = isScrolled
    ? "bg-[#0e2a1e] shadow-[0_4px_20px_rgba(0,0,0,0.18)] border-b border-white/10"
    : "bg-[#0e2a1e] border-b border-white/6";

  const linkClass =
    "text-[13px] font-bold tracking-[0.16em] uppercase text-white/80 hover:text-[#e5c89d] transition-colors duration-200";

  const iconClass =
    "p-2.5 rounded-full text-white/80 hover:text-[#e5c89d] hover:bg-white/10 transition-colors duration-200";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${headerBg} ${
        isScrolled ? "py-2.5" : "py-3.5"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Desktop: Logo LEFT · Nav CENTER · Icons RIGHT ── */}
        <div className="hidden lg:grid grid-cols-3 items-center">

          {/* LEFT — Logo */}
          <Link href="/" className="flex items-center gap-3.5 group w-fit">
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-[#e5c89d]/40 shadow-sm flex-shrink-0">
              <Image
                src="/images/logo.jpg"
                alt="Dridha Crafts Logo"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="48px"
                priority
              />
            </div>
            <div>
              <span className="block font-display text-[20px] sm:text-[21px] font-bold tracking-tight leading-none text-white group-hover:text-[#e5c89d] transition-colors duration-300">
                DRIDHA CRAFTS
              </span>
              <span className="block text-[9.5px] uppercase tracking-[0.24em] text-[#e5c89d]/75 font-semibold mt-1">
                Kashmir Valley
              </span>
            </div>
          </Link>

          {/* CENTER — Navigation */}
          <nav className="flex items-center justify-center gap-7 xl:gap-9">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
          </nav>

          {/* RIGHT — Icons */}
          <div className="flex items-center justify-end gap-1">
            {/* Wishlist */}
            <Link href="/wishlist" className={`relative ${iconClass}`} aria-label="Wishlist">
              <Heart className="w-5 h-5" />
              {mounted && wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#e5c89d] text-[#0e2a1e] text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Account / User Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => {
                  if (user) {
                    setUserMenuOpen(!userMenuOpen);
                  } else {
                    openAuthModal("login");
                  }
                }}
                className={`relative ${iconClass}`}
                aria-label="Account"
              >
                <UserIcon className="w-5 h-5" />
                {mounted && user && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#0e2a1e]" />
                )}
              </button>

              {/* User Dropdown Menu */}
              {mounted && user && userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white border border-warmgrey/80 shadow-elevated py-2 z-50 animate-scale-in text-charcoal">
                  <div className="px-4 py-2.5 border-b border-warmgrey/50">
                    <p className="text-xs font-bold text-brand-green truncate">
                      {user.full_name || "Customer"}
                    </p>
                    <p className="text-[11px] text-charcoal/60 truncate">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal/80 hover:bg-warmgrey/20 hover:text-brand-green transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-brand-gold" />
                      My Profile &amp; Details
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal/80 hover:bg-warmgrey/20 hover:text-brand-green transition-colors"
                    >
                      <Package className="w-3.5 h-3.5 text-brand-gold" />
                      My Orders &amp; Tracking
                    </Link>

                    <Link
                      href="/wishlist"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal/80 hover:bg-warmgrey/20 hover:text-brand-green transition-colors"
                    >
                      <Heart className="w-3.5 h-3.5 text-brand-gold" />
                      Wishlist ({wishlistCount})
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal/80 hover:bg-warmgrey/20 hover:text-brand-green transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-purple-600" />
                        Admin Dashboard
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-warmgrey/50 pt-1 mt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta/10 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cart */}
            <button onClick={toggleCart} className={`relative ${iconClass}`} aria-label="Cart">
              <ShoppingBag className="w-5 h-5" />
              {mounted && totalCartItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-brand-gold text-[#0e2a1e] text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center leading-none animate-scale-in">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile ─────────────────────────────────────────── */}
        <div className="flex lg:hidden items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#e5c89d]/40 flex-shrink-0">
              <Image src="/images/logo.jpg" alt="Dridha Crafts" fill className="object-cover" sizes="40px" priority />
            </div>
            <div>
              <span className="block font-display text-[16px] sm:text-[18px] font-bold tracking-tight text-white leading-none">
                DRIDHA CRAFTS
              </span>
              <span className="block text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-[#e5c89d]/75 font-semibold mt-0.5">
                Kashmir Valley
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-0.5">
            <button onClick={toggleCart} className={`relative ${iconClass}`} aria-label="Cart">
              <ShoppingBag className="w-5 h-5" />
              {mounted && totalCartItems > 0 && (
                <span className="absolute top-1 right-1 bg-brand-gold text-[#0e2a1e] text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={iconClass}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Drawer ─────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0e2a1e]/98 backdrop-blur-lg border-t border-white/10 px-6 py-6 animate-fade-in">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold uppercase tracking-wider text-white/80 hover:text-[#e5c89d] py-3.5 border-b border-white/10 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {mounted && user ? (
              <div className="flex flex-col gap-3 pt-5 border-t border-white/10">
                <div className="text-white/80 text-xs">
                  Signed in as <strong className="text-brand-gold">{user.full_name || user.email}</strong>
                </div>
                <div className="flex flex-col gap-2">
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-white/80 hover:text-[#e5c89d] py-1"
                  >
                    <UserIcon className="w-4 h-4 text-brand-gold" /> My Profile &amp; Details
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-white/80 hover:text-[#e5c89d] py-1"
                  >
                    <Package className="w-4 h-4 text-brand-gold" /> My Orders &amp; Tracking
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-white/80 hover:text-[#e5c89d] py-1"
                  >
                    <Heart className="w-4 h-4 text-brand-gold" /> Wishlist ({wishlistCount})
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200 py-1"
                    >
                      <Shield className="w-4 h-4 text-purple-400" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm text-terracotta hover:text-red-300 py-1 mt-1 text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-5 pt-5 border-t border-white/10">
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm text-white/60 hover:text-[#e5c89d]"
                >
                  <Heart className="w-4 h-4" /> Wishlist
                  {mounted && wishlistCount > 0 && (
                    <span className="bg-[#e5c89d] text-[#0e2a1e] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <button
                  onClick={() => {
                    openAuthModal("login");
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 text-sm text-white/60 hover:text-[#e5c89d] cursor-pointer"
                >
                  <UserIcon className="w-4 h-4" /> Sign In / Register
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
