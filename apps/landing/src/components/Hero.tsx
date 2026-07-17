"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuDrawer } from "@/components/MenuDrawer";
import { PlantaModal } from "@/components/PlantaModal";
import { UbicacionModal } from "@/components/UbicacionModal";

const TOUR_URL = "https://forma-tour.vercel.app";
const EXTERIOR_URL = "/exterior";
const EXIT_DURATION_MS = 400;

function MenuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 4h14M1 8h14M1 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function QrIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="5" height="5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="12" y="1" width="5" height="5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1" y="12" width="5" height="5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9" y="9" width="2" height="2" fill="currentColor" />
      <rect x="13" y="9" width="4" height="2" fill="currentColor" />
      <rect x="9" y="13" width="2" height="4" fill="currentColor" />
      <rect x="13" y="14" width="4" height="3" fill="currentColor" />
    </svg>
  );
}

function FullscreenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M6 1H1v5M12 1h5v5M12 17h5v-5M6 17H1v-5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExitFullscreenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M1 6h5V1M17 6h-5V1M17 12h-5v5M1 12h5v5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Hero() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [plantaOpen, setPlantaOpen] = useState(false);
  const [ubicacionOpen, setUbicacionOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        setExiting(false);
        setVisible(true);
      }
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  function handleVerExterior(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => router.push(EXTERIOR_URL), EXIT_DURATION_MS);
  }

  function handleTour(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => {
      window.location.href = TOUR_URL;
    }, EXIT_DURATION_MS);
  }

  function handleToggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  const shown = visible && !exiting;

  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      <Image
        src="/images/facade-day.webp"
        alt="Fachada del proyecto"
        fill
        priority
        className="object-cover"
      />

      <div
        className={`absolute left-6 top-6 z-10 flex items-center gap-3 transition-all duration-500 ease-out sm:left-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <button
          onClick={() => setMenuOpen(true)}
          className="flex h-11 items-center gap-2 rounded-full bg-[#081428]/90 px-5 text-sm font-medium text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105"
        >
          <MenuIcon />
          Menú
        </button>
        <button className="flex h-11 w-11 items-center justify-center rounded-full bg-[#081428]/90 text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105">
          <QrIcon />
        </button>
      </div>

      <button
        onClick={handleToggleFullscreen}
        aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
        className={`absolute right-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100/90 text-[#081428] backdrop-blur-sm transition-all duration-500 ease-out hover:scale-105 sm:right-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
      </button>

      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-8 px-6 text-center">
        <div
          className={`relative flex flex-col items-center gap-3 transition-all duration-700 ease-out ${
            shown ? "opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          <div className="absolute -inset-10 -z-10 rounded-full bg-white/80 blur-3xl sm:-inset-14" />
          <Image src="/images/lt-logo.png" alt="LT Desarrollos" width={72} height={105} priority className="h-16 w-auto sm:h-20" />
          <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#081428]">
            LT-Desarrollos
          </span>
        </div>

        <div
          className={`pointer-events-auto flex flex-wrap items-center justify-center gap-4 transition-all duration-700 ease-out ${
            shown ? "opacity-100" : "translate-y-3 opacity-0"
          }`}
          style={{ transitionDelay: shown ? "150ms" : "0ms" }}
        >
          <a
            href={EXTERIOR_URL}
            onClick={handleVerExterior}
            className="rounded-full bg-[#081428] px-8 py-3.5 text-base font-medium text-white shadow-lg transition-all duration-300 ease-out hover:scale-110 hover:bg-[#0f2748]"
          >
            Ver Exterior
          </a>
          <a
            href={TOUR_URL}
            onClick={handleTour}
            className="rounded-full bg-zinc-100 px-8 py-3.5 text-base font-medium text-[#081428] shadow-lg transition-all duration-300 ease-out hover:scale-110 hover:bg-white"
          >
            Tour 360°
          </a>
        </div>
      </div>

      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenPisos={() => setPlantaOpen(true)}
        onOpenUbicacion={() => setUbicacionOpen(true)}
      />
      <PlantaModal open={plantaOpen} onClose={() => setPlantaOpen(false)} />
      <UbicacionModal open={ubicacionOpen} onClose={() => setUbicacionOpen(false)} />
    </section>
  );
}
