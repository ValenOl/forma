import { useEffect, useRef, useState } from "react";
import { createTourViewer } from "../tour/createViewer";
import { TourMenuDrawer } from "./TourMenuDrawer";

import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/virtual-tour-plugin/index.css";
import "../styles/tour.css";

const LANDING_URL = "https://forma-landing-theta.vercel.app";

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

export function TourViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const { viewer } = createTourViewer(containerRef.current);

    return () => {
      viewer.destroy();
    };
  }, []);

  return (
    <div className="tour-viewer">
      <div ref={containerRef} className="tour-viewer__panorama" />

      <div className="absolute left-6 top-6 z-10 flex items-center gap-3 sm:left-8 sm:top-8">
        <button
          onClick={() => setIsMenuOpen(true)}
          aria-label="Abrir menú"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#081428]/90 text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105"
        >
          <MenuIcon />
        </button>
        <button className="flex h-11 w-11 items-center justify-center rounded-full bg-[#081428]/90 text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105">
          <QrIcon />
        </button>
      </div>

      <a
        href={LANDING_URL}
        className="absolute right-6 top-6 z-10 flex h-11 items-center gap-2 rounded-full bg-[#081428]/90 px-5 text-sm font-medium text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105 sm:right-8 sm:top-8"
      >
        <BackIcon />
        Volver
      </a>

      <TourMenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </div>
  );
}
