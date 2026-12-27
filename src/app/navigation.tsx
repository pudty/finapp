"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import appIcon from "./icon.png";

const ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/glossary", label: "Glossary", icon: "book" },
  { href: "/terminal", label: "Terminal", icon: "terminal" },
] as const;

function NavigationLink({
  href,
  label,
  icon,
  active,
  mobile = false,
  collapsed = false,
}: {
  href: (typeof ITEMS)[number]["href"];
  label: string;
  icon: (typeof ITEMS)[number]["icon"];
  active: boolean;
  mobile?: boolean;
  collapsed?: boolean;
}) {
  const stateClasses = active
    ? "bg-slate-950 text-white shadow-sm"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950";

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${
        mobile
          ? "flex h-full flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold"
          : `flex min-h-12 items-center rounded-xl text-sm font-semibold ${
              collapsed ? "justify-center px-0" : "gap-3 px-4"
            }`
      } ${stateClasses} transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600`}
      title={!mobile && collapsed ? label : undefined}
    >
      <svg
        aria-hidden="true"
        className={mobile ? "size-5" : "size-[1.35rem]"}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        {icon === "home" && (
          <>
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v12h14V9M9 21v-7h6v7" />
          </>
        )}
        {icon === "book" && (
          <>
            <path d="M12 7v14" />
            <path d="M3 18V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16" />
            <path d="M21 18V5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v16" />
            <path d="M3 18a3 3 0 0 1 3-3h6M21 18a3 3 0 0 0-3-3h-6" />
          </>
        )}
        {icon === "terminal" && (
          <>
            <path d="m4 17 6-6-6-6" />
            <path d="M12 19h8" />
          </>
        )}
      </svg>
      <span className={collapsed && !mobile ? "sr-only" : undefined}>{label}</span>
    </Link>
  );
}

export default function Navigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const renderLinks = (mobile = false) =>
    ITEMS.map((item) => {
      const active =
        item.href === "/"
          ? pathname === "/"
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

      return (
        <NavigationLink
          key={item.href}
          {...item}
          active={active}
          mobile={mobile}
          collapsed={collapsed}
        />
      );
    });

  return (
    <div className={collapsed ? "md:pl-24" : "md:pl-64"}>
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-slate-200 bg-white py-7 transition-[width,padding] duration-200 md:flex ${
          collapsed ? "w-24 px-2" : "w-64 px-4"
        }`}
      >
        <div className={`mb-8 flex h-10 items-center ${collapsed ? "" : "gap-2"}`}>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-controls="desktop-navigation"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((current) => !current)}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <Link
            href="/"
            aria-label="Finapp home"
            className={`flex min-w-0 items-center gap-2 ${
              collapsed ? "" : "overflow-hidden"
            }`}
          >
            <Image
              src={appIcon}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-lg object-cover"
            />
            <span
              className={`text-sm font-bold tracking-wide text-slate-700 ${
                collapsed ? "sr-only" : "truncate"
              }`}
            >
              FINAPP
            </span>
          </Link>
        </div>
        <nav
          id="desktop-navigation"
          className="flex flex-col gap-2"
          aria-label="Main navigation"
        >
          {renderLinks()}
        </nav>
      </aside>
      <nav
        className="fixed inset-x-4 bottom-4 z-50 grid h-[4.5rem] grid-cols-3 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-xl shadow-slate-900/10 backdrop-blur md:hidden"
        aria-label="Main navigation"
      >
        {renderLinks(true)}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
