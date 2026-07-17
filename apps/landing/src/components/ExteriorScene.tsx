"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MenuDrawer } from "@/components/MenuDrawer";
import { PlantaModal } from "@/components/PlantaModal";
import { UbicacionModal } from "@/components/UbicacionModal";
import { useObjectCoverPosition } from "@/hooks/useObjectCoverPosition";

const TOUR_URL = "https://forma-tour.vercel.app";
const EXIT_DURATION_MS = 400;

// facade-day.webp is 3840x2581 (same dimensions as the original facade-day.png); the door pixel below was calibrated by eye on that image.
const IMAGE_NATURAL_SIZE = { width: 3840, height: 2581 };
const DOOR_PIXEL = { x: 2200, y: 1722 };

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 13 5 8l5-5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 4h14M1 8h14M1 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function DoorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3" y="1.5" width="10" height="13" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10.4" cy="8" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function ExteriorScene() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinMenuOpen, setPinMenuOpen] = useState(false);
  const [plantaOpen, setPlantaOpen] = useState(false);
  const [ubicacionOpen, setUbicacionOpen] = useState(false);
  const pinPosition = useObjectCoverPosition(sectionRef, DOOR_PIXEL, IMAGE_NATURAL_SIZE);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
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

  function handleBack(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => router.push("/"), EXIT_DURATION_MS);
  }

  function handleTourFromPin() {
    setPinMenuOpen(false);
    window.location.href = TOUR_URL;
  }

  function handleVerPorPiso() {
    setPinMenuOpen(false);
    setPlantaOpen(true);
  }

  const shown = visible && !exiting;

  return (
    <section ref={sectionRef} className="relative h-screen w-full overflow-hidden bg-black">
      <div
        className="absolute inset-0 transition-opacity"
        style={{
          opacity: exiting ? 0 : 1,
          transitionDuration: `${EXIT_DURATION_MS}ms`,
        }}
      >
        <Image
          src="/images/facade-day.webp"
          alt="Fachada del proyecto"
          fill
          priority
          className="object-cover"
        />
      </div>

      <button
        onClick={() => setMenuOpen(true)}
        aria-label="Abrir menú"
        className={`absolute left-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#081428]/90 text-white backdrop-blur-sm transition-all duration-500 ease-out hover:scale-105 sm:left-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <MenuIcon />
      </button>

      <a
        href="/"
        onClick={handleBack}
        className={`absolute right-6 top-6 z-10 flex h-11 items-center gap-2 rounded-full bg-[#081428]/90 px-5 text-sm font-medium text-white backdrop-blur-sm transition-all duration-500 ease-out hover:scale-105 sm:right-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <BackIcon />
        Volver
      </a>

      {pinMenuOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setPinMenuOpen(false)} />
      )}

      <div
        className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ease-out ${
          shown ? "opacity-100" : "opacity-0"
        }`}
        style={pinPosition}
      >
        <button
          onClick={() => setPinMenuOpen((v) => !v)}
          aria-label="Ingresar por la puerta principal"
          className="group relative block"
        >
          <span className="pointer-events-none absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-amber-300/60" />
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#081428] text-white shadow-md transition-transform duration-300 ease-out group-hover:scale-110">
            <DoorIcon />
          </span>
        </button>

        <div
          className="absolute left-1/2 top-full z-20 mt-3 flex items-center gap-2 transition-all ease-out"
          style={{
            opacity: pinMenuOpen ? 1 : 0,
            transform: pinMenuOpen ? "translate(-50%, 0)" : "translate(-50%, -8px)",
            pointerEvents: pinMenuOpen ? "auto" : "none",
            transitionDuration: "200ms",
          }}
        >
          <button
            onClick={handleTourFromPin}
            className="whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#081428] shadow-lg transition-transform duration-200 ease-out hover:scale-105"
          >
            Tour 360°
          </button>
          <button
            onClick={handleVerPorPiso}
            className="whitespace-nowrap rounded-full bg-[#081428] px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-transform duration-200 ease-out hover:scale-105"
          >
            Ver por Piso
          </button>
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
