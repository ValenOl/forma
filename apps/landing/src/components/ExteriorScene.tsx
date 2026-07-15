"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const TOUR_URL = "https://forma-tour.vercel.app";
const EXIT_DURATION_MS = 400;

const DOOR_PIN_POSITION = { left: "57.3%", top: "68%" };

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

export function ExteriorScene() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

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

  function handlePin(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => {
      window.location.href = TOUR_URL;
    }, EXIT_DURATION_MS);
  }

  const shown = visible && !exiting;

  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      <Image
        src="/images/facade-day.png"
        alt="Fachada del proyecto"
        fill
        priority
        className="object-cover"
      />

      <a
        href="/"
        onClick={handleBack}
        className={`absolute left-6 top-6 z-10 flex h-11 items-center gap-2 rounded-full bg-[#081428]/90 px-5 text-sm font-medium text-white backdrop-blur-sm transition-all duration-500 ease-out hover:scale-105 sm:left-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <BackIcon />
        Volver
      </a>

      <a
        href={TOUR_URL}
        onClick={handlePin}
        aria-label="Ingresar por la puerta principal"
        className={`group absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ease-out ${
          shown ? "opacity-100" : "opacity-0"
        }`}
        style={DOOR_PIN_POSITION}
      >
        <span className="pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/0 blur-xl transition-all duration-500 ease-out group-hover:h-20 group-hover:w-20 group-hover:bg-amber-300/70" />
        <span className="relative block h-4 w-4 rounded-full border-2 border-white bg-[#081428] shadow-md transition-transform duration-300 ease-out group-hover:scale-125" />
      </a>
    </section>
  );
}
