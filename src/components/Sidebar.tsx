"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  History,
  LayoutDashboard,
  MonitorPlay,
  Settings,
  ShieldAlert,
  TrafficCone,
} from "lucide-react";

const items = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/live", label: "Live Monitoring", icon: Activity },
  { href: "/history", label: "Alert History", icon: History },
  {
    href: "/roadside",
    label: "Roadside Simulator",
    icon: TrafficCone,
    external: true,
  },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">

        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-6">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 text-black shadow-sm">
            <ShieldAlert size={23} />
          </div>

          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
              RoadGuard AI
            </h1>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Pedestrian Safety
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          <nav className="space-y-1">
            {items.map(({ href, label, icon: Icon, external }) => {
              const active =
                href === "/" ? path === "/" : path.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.4 : 1.8}
                  />

                  <span>{label}</span>

                  {external && (
                    <MonitorPlay
                      size={14}
                      className="ml-auto text-slate-400"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Information Card */}
        <div className="mt-auto p-4">
          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="mb-2 flex items-center gap-2">
              <ShieldAlert size={17} className="text-blue-600" />
              <span className="text-xs font-bold text-slate-800">
                Safety Information
              </span>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-600">
              Risk levels are estimates from video analysis. They are not
              confirmed collisions, and the system does not guarantee
              collision prevention.
            </p>
          </div>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            RoadGuard AI • Intelligent Road Safety
          </p>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white md:hidden">

        <div className="flex items-center gap-2 px-4 py-3">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-black">
            <ShieldAlert size={19} />
          </div>

          <span className="text-base font-bold text-slate-900">
            RoadGuard AI
          </span>
        </div>

        <nav className="flex gap-2 overflow-x-auto px-3 pb-3">
          {items.map(({ href, label, icon: Icon, external }) => {
            const active =
              href === "/" ? path === "/" : path.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                  active
                    ? "bg-blue-600 text-black"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}