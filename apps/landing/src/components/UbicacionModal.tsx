"use client";

import { useEffect } from "react";

const MODAL_FADE_MS = 300;

const ADDRESS = "166 Bending Oak Ln, Livingston, TX 77351, EE. UU.";
const MAPS_EMBED_SRC =
  "https://www.google.com/maps?q=30.7038227,-95.0795774&z=16&output=embed";
const MAPS_LINK =
  "https://www.google.com/maps/place/166+Bending+Oak+Ln,+Livingston,+TX+77351,+EE.+UU./@30.7038273,-95.0821523,943m/data=!3m2!1e3!4b1!4m6!3m5!1s0x86477de01684176d:0x4c3f44ae890ccbde!8m2!3d30.7038227!4d-95.0795774!16s%2Fg%2F11xcqvz51q";

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M1 1l12 12M13 1 1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function UbicacionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md transition-opacity ease-out"
        style={{
          opacity: open ? 1 : 0,
          transitionDuration: `${MODAL_FADE_MS}ms`,
          pointerEvents: open ? "auto" : "none",
        }}
      />

      <div
        className="fixed left-1/2 top-1/2 z-50 h-[85vh] w-[92vw] max-w-5xl overflow-hidden rounded-3xl bg-black shadow-2xl transition-all ease-out"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "translate(-50%, -50%) scale(1)" : "translate(-50%, -50%) scale(0.96)",
          transitionDuration: `${MODAL_FADE_MS}ms`,
          pointerEvents: open ? "auto" : "none",
        }}
      >
        <div className="relative h-full w-full overflow-hidden">
          <iframe
            title={`Ubicación en Google Maps: ${ADDRESS}`}
            src={MAPS_EMBED_SRC}
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />

          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute left-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#081428]/90 text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105"
          >
            <CloseIcon />
          </button>

          <a
            href={MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#081428] shadow-md transition-transform duration-300 ease-out hover:scale-105"
          >
            Abrir en Google Maps
          </a>
        </div>
      </div>
    </>
  );
}
