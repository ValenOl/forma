"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuDrawer } from "@/components/MenuDrawer";

const EXIT_DURATION_MS = 400;
const ARRIVE_DURATION_MS = 400;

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

export function PlantaScene() {
  const router = useRouter();
  const [arrived, setArrived] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setArrived(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        setExiting(false);
        setArrived(true);
      }
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  function handleBack(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => router.push("/exterior"), EXIT_DURATION_MS);
  }

  const shown = arrived && !exiting;

  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      <div
        className="absolute inset-0 transition-opacity"
        style={{
          opacity: shown ? 1 : 0,
          transitionDuration: `${ARRIVE_DURATION_MS}ms`,
        }}
      >
        <Image
          src="/images/floor-plan.png"
          alt="Planta de la vivienda"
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
        href="/exterior"
        onClick={handleBack}
        className={`absolute right-6 top-6 z-10 flex h-11 items-center gap-2 rounded-full bg-[#081428]/90 px-5 text-sm font-medium text-white backdrop-blur-sm transition-all duration-500 ease-out hover:scale-105 sm:right-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <BackIcon />
        Volver
      </a>

      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </section>
  );
}
