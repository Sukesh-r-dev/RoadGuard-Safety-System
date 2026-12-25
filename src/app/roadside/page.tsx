
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Footprints,
  Radio,
  TriangleAlert,
  ShieldCheck,
  Activity,
  Clock,
  Car,
} from "lucide-react";

import { useEvents } from "@/hooks/useEvents";
import type {
  AlertRecord,
  MonitoringState,
  Settings,
} from "@/lib/types";

interface Active {
  ts: number;
  until: number;
  level: string;
  vehicleId?: number;
  pedId?: number;
  test?: boolean;
}

export default function RoadsidePage() {
  const [active, setActive] = useState<Active | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [monitoring, setMonitoring] =
    useState<MonitoringState | null>(null);

  const displayMs = useRef(10000);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s: Settings) => {
        displayMs.current = s.roadsideDisplaySeconds * 1000;

        return fetch("/api/alerts?level=CRITICAL&limit=1")
          .then((r) => r.json());
      })
      .then((r: { items: AlertRecord[] }) => {
        const a = r.items?.[0];

        if (a) {
          const ts = new Date(a.createdAt).getTime();

          if (Date.now() - ts < displayMs.current) {
            setActive({
              ts,
              until: ts + displayMs.current,
              level: a.riskLevel,
              vehicleId: a.vehicleTrackId,
              pedId: a.pedestrianTrackId,
            });
          }
        }
      })
      .catch(() => {});

    fetch("/api/monitoring")
      .then((r) => r.json())
      .then(setMonitoring)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const connected = useEvents(
    {
      alert: (a: AlertRecord) => {
        if (a.riskLevel !== "CRITICAL") return;

        const ts = Date.now();

        setActive({
          ts,
          until: ts + displayMs.current,
          level: a.riskLevel,
          vehicleId: a.vehicleTrackId,
          pedId: a.pedestrianTrackId,
        });
      },

      monitoring: (m: MonitoringState) => {
        setMonitoring(m);
      },

      settings: (s: Settings) => {
        displayMs.current =
          s.roadsideDisplaySeconds * 1000;
      },

      hello: (h: { monitoring: MonitoringState }) => {
        setMonitoring(h.monitoring);
      },
    },
    ["alert", "monitoring", "settings", "hello"],
  );

  const showing =
    active !== null && now < active.until;

  const remaining = showing
    ? Math.ceil((active!.until - now) / 1000)
    : 0;

  const test = () => {
    const ts = Date.now();

    setActive({
      ts,
      until: ts + displayMs.current,
      level: "CRITICAL",
      test: true,
    });
  };

  return (
    <main
      className={`relative flex min-h-screen flex-col overflow-hidden transition-colors duration-700 ${
        showing ? "bg-[#160b04]" : "bg-[#050b18]"
      }`}
    >
      {/* TOP STATUS BAR */}

      <header className="relative z-20 flex flex-wrap items-center gap-4 border-b border-slate-700/60 bg-slate-950/80 px-5 py-4 backdrop-blur-xl">

        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Dashboard
        </Link>

        <span className="rounded-md border border-blue-400/30 bg-blue-500/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-300">
          Roadside Alert Simulator
        </span>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected
                ? "animate-pulse bg-emerald-400"
                : "bg-slate-500"
            }`}
          />
          {connected ? "RoadGuard Connected" : "Connecting..."}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Radio
            size={15}
            className={
              monitoring?.running
                ? "text-emerald-400"
                : "text-slate-500"
            }
          />
          {monitoring?.running
            ? "Monitoring Active"
            : "Monitoring Idle"}
        </div>

        <button
          onClick={test}
          className="ml-auto rounded-lg border border-amber-400/50 bg-amber-400/10 px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400 hover:text-black"
        >
          Show Test Warning
        </button>
      </header>

      {/* MAIN DISPLAY AREA */}

      <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-12">

        {/* Background lighting */}

        <div
          className={`pointer-events-none absolute h-[500px] w-[500px] rounded-full blur-[130px] transition-all duration-700 ${
            showing
              ? "bg-red-600/20"
              : "bg-blue-600/10"
          }`}
        />

        {/* Warning beacons */}

        <div className="absolute left-[5%] top-[20%] flex gap-3">
          <span
            className={`h-5 w-5 rounded-full ${
              showing
                ? "animate-ping bg-red-500"
                : "bg-slate-700"
            }`}
          />
          <span
            className={`h-5 w-5 rounded-full ${
              showing
                ? "animate-pulse bg-amber-400 shadow-[0_0_25px_#fbbf24]"
                : "bg-slate-700"
            }`}
          />
        </div>

        <div className="absolute right-[5%] top-[20%] flex gap-3">
          <span
            className={`h-5 w-5 rounded-full ${
              showing
                ? "animate-pulse bg-amber-400 shadow-[0_0_25px_#fbbf24]"
                : "bg-slate-700"
            }`}
          />
          <span
            className={`h-5 w-5 rounded-full ${
              showing
                ? "animate-ping bg-red-500"
                : "bg-slate-700"
            }`}
          />
        </div>

        {/* Electronic roadside board */}

        <div
          className={`relative z-10 w-full max-w-5xl rounded-[30px] border-[12px] p-5 shadow-2xl transition-all duration-500 md:p-12 ${
            showing
              ? "animate-warning-board border-amber-300 bg-[#ffbf32] text-black shadow-[0_0_100px_rgba(251,191,36,0.35)]"
              : "border-slate-700 bg-[#111c30] text-slate-300 shadow-[0_20px_80px_rgba(0,0,0,0.5)]"
          }`}
        >

          {/* LED dots overlay */}

          <div
            className={`pointer-events-none absolute inset-0 rounded-2xl ${
              showing
                ? "led-pattern-light"
                : "led-pattern-dark"
            }`}
          />

          <div className="relative z-10 text-center">

            {showing ? (
              <div className="animate-warning-content">

                <div className="flex items-center justify-center gap-5">
                  <TriangleAlert
                    size={65}
                    strokeWidth={2.5}
                    className="animate-pulse text-red-700 md:h-24 md:w-24"
                  />

                  <Footprints
                    size={65}
                    strokeWidth={2.5}
                    className="md:h-24 md:w-24"
                  />

                  <TriangleAlert
                    size={65}
                    strokeWidth={2.5}
                    className="animate-pulse text-red-700 md:h-24 md:w-24"
                  />
                </div>

                <div className="mt-7 inline-block rounded-lg bg-red-700 px-6 py-2 text-sm font-black uppercase tracking-[0.3em] text-white shadow-lg">
                  Critical Road Alert
                </div>

                <h1 className="mt-7 text-4xl font-black uppercase leading-tight tracking-tight md:text-7xl">
                  DANGER AHEAD
                </h1>

                <h2 className="mt-3 text-2xl font-black uppercase tracking-wide md:text-5xl">
                  Pedestrian Crossing
                </h2>

                <div className="my-7 overflow-hidden border-y-4 border-black/30 py-4">
                  <div className="animate-road-marquee whitespace-nowrap text-xl font-black uppercase tracking-widest md:text-3xl">
                    ⚠ SLOW DOWN • WATCH FOR PEDESTRIANS • DRIVE SAFELY • ⚠ SLOW DOWN • WATCH FOR PEDESTRIANS •
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">

                  <span className="rounded-lg bg-red-700 px-4 py-3 text-sm font-black text-white">
                    RISK: {active!.level}
                  </span>

                  <span className="rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-amber-300">
                    <Clock className="mr-2 inline" size={15} />
                    {new Date(active!.ts).toLocaleTimeString()}
                  </span>

                  <span className="rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white">
                    Clears in {remaining}s
                  </span>
                </div>

                {active!.test && (
                  <p className="mt-5 text-xs font-black uppercase tracking-[0.25em] text-red-900">
                    Test message — no real event detected
                  </p>
                )}

                {active!.vehicleId !== undefined && (
                  <p className="mt-3 text-xs font-bold">
                    Vehicle #{active!.vehicleId} · Pedestrian #{active!.pedId}
                  </p>
                )}

              </div>
            ) : (

              <div className="py-10 md:py-16">

                <ShieldCheck
                  className="mx-auto h-16 w-16 text-emerald-400 md:h-24 md:w-24"
                  strokeWidth={1.7}
                />

                <h1 className="mt-6 text-4xl font-black uppercase tracking-[0.18em] text-emerald-400 md:text-6xl">
                  ROAD CLEAR
                </h1>

                <p className="mt-5 text-base font-medium text-slate-300 md:text-xl">
                  No critical pedestrian–vehicle interaction.
                </p>

                <div className="mt-8 flex items-center justify-center gap-3 text-sm font-bold text-emerald-400">
                  <Activity size={18} className="animate-pulse" />
                  SYSTEM IN STANDBY
                </div>

                <div className="mt-8 flex justify-center gap-8 text-xs font-semibold text-slate-400">
                  <span className="flex items-center gap-2">
                    <Car size={16} />
                    Vehicle monitoring
                  </span>

                  <span className="flex items-center gap-2">
                    <Footprints size={16} />
                    Pedestrian monitoring
                  </span>
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Sign support */}

        <div className="relative z-0 h-20 w-8 bg-gradient-to-r from-slate-700 via-slate-500 to-slate-700 shadow-lg md:h-28" />

        {/* Road */}

        <div className="absolute inset-x-0 bottom-0 h-24 border-t border-slate-700 bg-[#101827]">
          <div className="absolute inset-x-0 top-1/2 h-1.5 road-lines" />
        </div>

      </section>

      {/* FOOTER */}

      <footer className="relative z-20 border-t border-slate-800 bg-slate-950 px-4 py-4 text-center">

        <p className="text-xs font-medium text-slate-400">
          ROADGUARD AI · INTELLIGENT ROAD SAFETY SYSTEM
        </p>

        <p className="mt-2 text-[10px] text-slate-500">
          Software simulation of a roadside warning display.
          No physical roadside device is deployed.
          Risk warnings are estimates, not confirmed collisions.
        </p>

      </footer>

      <style jsx>{`
        .led-pattern-dark {
          background-image: radial-gradient(
            rgba(148, 163, 184, 0.13) 1px,
            transparent 1px
          );
          background-size: 8px 8px;
        }

        .led-pattern-light {
          background-image: radial-gradient(
            rgba(0, 0, 0, 0.13) 1px,
            transparent 1px
          );
          background-size: 7px 7px;
        }

        .road-lines {
          background: repeating-linear-gradient(
            90deg,
            #f8fafc 0px,
            #f8fafc 48px,
            transparent 48px,
            transparent 95px
          );
          opacity: 0.65;
          animation: roadMove 2s linear infinite;
        }

        .animate-road-marquee {
          animation: marquee 13s linear infinite;
        }

        .animate-warning-board {
          animation: warningGlow 1.2s ease-in-out infinite alternate;
        }

        .animate-warning-content {
          animation: appear 0.5s ease-out;
        }

        @keyframes marquee {
          from {
            transform: translateX(30%);
          }
          to {
            transform: translateX(-30%);
          }
        }

        @keyframes warningGlow {
          from {
            box-shadow: 0 0 35px rgba(251, 191, 36, 0.25);
          }
          to {
            box-shadow: 0 0 90px rgba(251, 191, 36, 0.65);
          }
        }

        @keyframes roadMove {
          from {
            background-position: 0 0;
          }
          to {
            background-position: -95px 0;
          }
        }

        @keyframes appear {
          from {
            opacity: 0;
            transform: scale(0.97);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </main>
  );
}
