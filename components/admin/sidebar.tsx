"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Inicio" },
  { href: "/admin/calendar", label: "Calendario" },
  { href: "/admin/works", label: "Obras" },
  { href: "/admin/collections", label: "Colecciones" },
  { href: "/admin/exhibitions", label: "Exhibiciones" },
  { href: "/admin/events", label: "Eventos" },
  { href: "/admin/orders", label: "Pedidos" },
  { href: "/admin/owners", label: "Coleccionistas" },
  { href: "/admin/allies", label: "Aliados" },
  { href: "/admin/briefs", label: "Briefs" },
  { href: "/admin/penguin", label: "Penguin" },
  { href: "/admin/transfers", label: "Transferencias" },
  { href: "/admin/inquiries", label: "Mensajes" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/chips", label: "Chips / QR", disabled: true, note: "F7" },
  { href: "/admin/settings", label: "Ajustes" },
];

function NavList({
  pathname,
  onClick,
}: {
  pathname: string;
  onClick?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1 text-sm">
      {nav.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        if (item.disabled) {
          return (
            <span
              key={item.href}
              className="flex items-center justify-between rounded-md px-3 py-2 text-neutral-400"
            >
              {item.label}
              <span className="text-[10px] uppercase tracking-wider text-neutral-300">
                {item.note}
              </span>
            </span>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={cn(
              "rounded-md px-3 py-2 transition",
              active
                ? "bg-neutral-900 text-white"
                : "text-neutral-700 hover:bg-neutral-100",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <div className="hidden lg:block">
      <NavList pathname={pathname} />
    </div>
  );
}

export function AdminMobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md p-2 text-neutral-700 hover:bg-neutral-100"
        aria-label="Abrir menú"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 7h16M4 12h16M4 17h16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/30"
          onClick={() => setOpen(false)}
        >
          <aside
            className="absolute left-0 top-0 h-dvh w-64 overflow-y-auto bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold">Menú</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <NavList pathname={pathname} onClick={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </div>
  );
}
