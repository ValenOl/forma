import { useEffect } from "react";

const LANDING_URL = "https://forma-landing-theta.vercel.app";

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

function HomeIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M2 8.5 9 2l7 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 7.5V16h10V7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TourIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M15 9a6 6 0 1 1-2-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M15 2v4h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="4" y="2" width="10" height="14" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M7 5h1M10 5h1M7 8h1M10 8h1M7 11h1M10 11h1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M9 2 2 6l7 4 7-4-7-4Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M2 10l7 4 7-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UnitsIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 2c0 3.5 1.5 5 5 5-3.5 0-5 1.5-5 5 0-3.5-1.5-5-5-5 3.5 0 5-1.5 5-5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 16s6-5.2 6-9.5A6 6 0 0 0 3 6.5C3 10.8 9 16 9 16Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3 4h12v8H7l-4 3V4Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function WalkIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="10" cy="3.2" r="1.4" fill="currentColor" />
      <path
        d="M9.3 6 6.5 8l1.6 1.4-1.3 4.6M9.3 6l3.2.6-.9 3.1M9.3 6l1.2 2.6L8 10.2l2.4 3.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// href navigates to the landing (a separate app); omitting it makes the
// item a placeholder that just closes the menu, matching how the landing's
// own MenuDrawer treats its not-yet-built sections (Amenities, Contacto,
// Peatonal) — kept fully "live" styled, not disabled.
const items: { icon: React.ReactNode; label: string; href?: string }[] = [
  { icon: <HomeIcon />, label: "Inicio", href: LANDING_URL },
  { icon: <TourIcon />, label: "Tour 360°" },
  { icon: <BuildingIcon />, label: "Edificio", href: `${LANDING_URL}/exterior` },
  { icon: <LayersIcon />, label: "Pisos", href: `${LANDING_URL}/pisos` },
  { icon: <UnitsIcon />, label: "Unidades", href: `${LANDING_URL}/unidades` },
  { icon: <SparkleIcon />, label: "Amenities" },
  { icon: <LocationIcon />, label: "Ubicación" },
  { icon: <ContactIcon />, label: "Contacto" },
  { icon: <WalkIcon />, label: "Peatonal" },
];

export function TourMenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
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
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <nav
        aria-label="Menú principal"
        aria-hidden={!open}
        className={`fixed left-4 top-1/2 z-50 flex max-h-[calc(100vh-2rem)] w-[380px] max-w-[88vw] flex-col overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl transition-all duration-500 ease-out sm:left-10 sm:rounded-[32px] ${
          open ? "translate-x-0 -translate-y-1/2 opacity-100" : "-translate-x-6 -translate-y-1/2 opacity-0"
        }`}
        style={{ pointerEvents: open ? "auto" : "none" }}
      >
        <div className="flex items-start justify-between px-1">
          <div className="flex items-center gap-3">
            <img src="/images/lt-logo.png" alt="LT Desarrollos" className="h-7 w-auto" />
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              LT-Desarrollos
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar menú"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors duration-200 ease-out hover:bg-zinc-100 hover:text-[#081428]"
          >
            <CloseIcon />
          </button>
        </div>

        <ul className="mt-4 flex flex-col gap-0.5">
          {items.map((item) =>
            item.href ? (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#081428] transition-colors duration-200 ease-out hover:bg-zinc-100"
                >
                  {item.icon}
                  {item.label}
                </a>
              </li>
            ) : (
              <li key={item.label}>
                <button
                  onClick={onClose}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#081428] transition-colors duration-200 ease-out hover:bg-zinc-100"
                >
                  {item.icon}
                  {item.label}
                </button>
              </li>
            ),
          )}
        </ul>
      </nav>
    </>
  );
}
