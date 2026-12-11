"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { NAV, SITE } from "../lib/config";
import { Bag, Menu, Close } from "./Icons";
import { useCart } from "../lib/cart";

function isActive(pathname: string, href: string): boolean {
  const path = href.split("#")[0];
  if (!path || path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-[#dceae5] bg-[#fbfbfa]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between px-5">
        {/* Brand Logo */}
        <Link href="/" className="inline-flex items-center shrink-0" aria-label={`${SITE.name} — beranda`}>
          <Logo />
        </Link>

        {/* Navigation links - Desktop */}
        <nav
          aria-label="Menu utama"
          className={`${
            open
              ? "absolute inset-x-0 top-[76px] block border-b border-[#dceae5] bg-white p-5 shadow-lg md:relative md:top-0 md:flex md:border-0 md:bg-transparent md:p-0 md:shadow-none"
              : "hidden md:flex"
          } items-center gap-8`}
        >
          <ul className="flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
            {NAV.map((item) => {
              const href = item.label === "Pusat Pelanggan" ? "/pusat-pelanggan" : item.href;
              const active = isActive(pathname, href);
              return (
                <li key={item.href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`relative inline-block py-2 text-[15px] font-medium transition-colors ${
                      active
                        ? "text-[#10302a] font-semibold"
                        : "text-[#52675f] hover:text-[#10302a]"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute bottom-[-6px] left-0 right-0 h-[3px] rounded-full bg-[#17604f]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="/keranjang"
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#cfe3da] bg-[#eef6f2] px-4 py-2 text-sm font-semibold text-[#10302a] md:hidden"
            onClick={() => setOpen(false)}
          >
            <Bag size={16} />
            Keranjang
            {itemCount > 0 && (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#17604f] text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Cart Button Desktop */}
        <div className="hidden md:flex items-center">
          <Link
            href="/keranjang"
            className="inline-flex items-center gap-2 rounded-xl border border-[#cfe3da] bg-[#eef6f2] px-4 py-2 text-sm font-semibold text-[#10302a] hover:bg-[#e2efe8] transition-colors"
          >
            <Bag size={16} />
            Keranjang
            {itemCount > 0 && (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#17604f] text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-[#10302a] hover:bg-black/5 md:hidden"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close /> : <Menu />}
          <span className="sr-only">{open ? "Tutup menu" : "Buka menu"}</span>
        </button>
      </div>
    </header>
  );
}
