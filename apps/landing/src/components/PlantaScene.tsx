"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MenuDrawer } from "@/components/MenuDrawer";
import { UbicacionModal } from "@/components/UbicacionModal";
import { useSmartCoverImageBox, useSmartCoverPositions } from "@/hooks/useObjectCoverPosition";

const EXIT_DURATION_MS = 400;
const CARD_FADE_MS = 400;
const HIGHLIGHT_FADE_MS = 500;
const FLOORS_TOGGLE_MS = 300;

// floor-plan.webp is 3840x2581 (same dimensions as the original floor-plan.png);
// all pixel coordinates below were captured with the /calibrate tool, clicking
// directly on this image. (A sharper 5120x3441 re-render was tried but reverted
// for load-time reasons — see git history if revisiting this.)
const IMAGE_NATURAL_SIZE = { width: 3840, height: 2581 };

// Bounding box of the actual house (walls + driveway + car), excluding the lawn
// margin — calibrated by eye. The smart-cover crop is allowed to eat into the lawn
// but never past this box, so the house and its pins stay visible on any screen.
const SAFE_BOUNDS = { left: 600, top: 40, right: 3460, bottom: 2540 };

type Point = { x: number; y: number };

const COCINA_LIVING_OUTLINE: Point[] = [
  { x: 1308, y: 166 },
  { x: 1456, y: 170 },
  { x: 1439, y: 100 },
  { x: 2119, y: 100 },
  { x: 2128, y: 859 },
  { x: 2664, y: 855 },
  { x: 2677, y: 1033 },
  { x: 2132, y: 1033 },
  { x: 2137, y: 1356 },
  { x: 2651, y: 1343 },
  { x: 2664, y: 1613 },
  { x: 2145, y: 1622 },
  { x: 2163, y: 1975 },
  { x: 1169, y: 1967 },
  { x: 1299, y: 179 },
];

const SECUNDARIO_OUTLINE: Point[] = [
  { x: 581, y: 1074 },
  { x: 1237, y: 1080 },
  { x: 1177, y: 1861 },
  { x: 461, y: 1863 },
  { x: 581, y: 1074 },
];

const PRINCIPAL_OUTLINE: Point[] = [
  { x: 2119, y: 231 },
  { x: 3044, y: 235 },
  { x: 3139, y: 846 },
  { x: 2411, y: 855 },
  { x: 2398, y: 628 },
  { x: 2128, y: 628 },
  { x: 2119, y: 240 },
];

const GARAGE_OUTLINE: Point[] = [
  { x: 2651, y: 1343 },
  { x: 3209, y: 1334 },
  { x: 3388, y: 2481 },
  { x: 2751, y: 2485 },
  { x: 2651, y: 1339 },
];

const LAVADERO_OUTLINE: Point[] = [
  { x: 2712, y: 1339 },
  { x: 2686, y: 1029 },
  { x: 2137, y: 1033 },
  { x: 2137, y: 1195 },
  { x: 2315, y: 1190 },
  { x: 2328, y: 1343 },
  { x: 2712, y: 1334 },
];

const DORMITORIO2_OUTLINE: Point[] = [
  { x: 1256, y: 702 },
  { x: 1304, y: 161 },
  { x: 728, y: 161 },
  { x: 624, y: 815 },
  { x: 1046, y: 820 },
  { x: 1060, y: 711 },
  { x: 1260, y: 702 },
];

const BANIO_SUITE_OUTLINE: Point[] = [
  { x: 2669, y: 855 },
  { x: 2712, y: 1330 },
  { x: 3209, y: 1339 },
  { x: 3144, y: 850 },
  { x: 2677, y: 850 },
];

const BANIO1_OUTLINE: Point[] = [
  { x: 619, y: 815 },
  { x: 1051, y: 815 },
  { x: 1020, y: 1068 },
  { x: 589, y: 1077 },
  { x: 619, y: 820 },
];

type Sector = {
  id: string;
  label: string;
  image?: string;
  pixel: Point;
  outline: Point[];
  contains?: string;
};

const SECTORS: Sector[] = [
  {
    id: "cocina",
    label: "Cocina",
    image: "/images/kitchen.webp",
    pixel: { x: 1653, y: 1208 },
    outline: COCINA_LIVING_OUTLINE,
    contains: "Isla con banqueta para 3, heladera y horno de acero inoxidable, mesada de cuarzo",
  },
  {
    id: "living",
    label: "Living",
    image: "/images/living.webp",
    pixel: { x: 1653, y: 1208 },
    outline: COCINA_LIVING_OUTLINE,
    contains: "Sofá y sillones, mesa ratona, TV y gran ventanal",
  },
  {
    id: "principal",
    label: "Dormitorio Principal",
    image: "/images/primary-bedroom.webp",
    pixel: { x: 2734, y: 558 },
    outline: PRINCIPAL_OUTLINE,
    contains: "Cama queen, dos mesas de luz, cómoda y alfombra circular",
  },
  {
    id: "secundario",
    label: "Dormitorio Secundario",
    image: "/images/secondary-bedroom.webp",
    pixel: { x: 872, y: 1517 },
    outline: SECUNDARIO_OUTLINE,
    contains: "Cama queen, mesa de luz y ventanal con cortinas",
  },
  {
    id: "garage",
    label: "Garage",
    pixel: { x: 3026, y: 1866 },
    outline: GARAGE_OUTLINE,
  },
  {
    id: "lavadero",
    label: "Lavadero",
    pixel: { x: 2424, y: 1203 },
    outline: LAVADERO_OUTLINE,
  },
  {
    id: "dormitorio2",
    label: "Dormitorio 2",
    pixel: { x: 1055, y: 458 },
    outline: DORMITORIO2_OUTLINE,
  },
  {
    id: "banio1",
    label: "Baño",
    pixel: { x: 850, y: 968 },
    outline: BANIO1_OUTLINE,
  },
  {
    id: "banio-suite",
    label: "Baño en Suite",
    pixel: { x: 2882, y: 1108 },
    outline: BANIO_SUITE_OUTLINE,
  },
];

const SECTOR_PIXELS = SECTORS.map((sector) => sector.pixel);

// Decorative only — this house has a single level, but showing a couple of inert
// floors above PB demonstrates the multi-floor navigation pattern for the client
// without inventing real data. They respond to hover but never navigate.
const DECORATIVE_FLOORS = ["3°", "2°", "1°"];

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
      <path d="M10 13 5 8l5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
        d="M1 6h5V1M12 1v5h5M17 12h-5v5M6 17v-5H1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M1 1l12 12M13 1 1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LightIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="6" r="3.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 11v2M3.5 13h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function FloorIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 1.5 1.5 4.5 7 7.5l5.5-3L7 1.5Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M1.5 8 7 11l5.5-3" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ContainsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 3.5h10M2 7h10M2 10.5h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2.5 5 7 9.5 11.5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlantaScene() {
  const router = useRouter();
  const containerRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ubicacionOpen, setUbicacionOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedSectorId, setSelectedSectorId] = useState<string | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [floorsCollapsed, setFloorsCollapsed] = useState(false);
  const [floorPlanLoaded, setFloorPlanLoaded] = useState(false);

  const imageBox = useSmartCoverImageBox(containerRef, SAFE_BOUNDS, IMAGE_NATURAL_SIZE);
  const sectorPositions = useSmartCoverPositions(containerRef, SECTOR_PIXELS, SAFE_BOUNDS, IMAGE_NATURAL_SIZE);
  const selectedSector = SECTORS.find((sector) => sector.id === selectedSectorId) ?? null;
  const highlightedSectorId = hoveredSectorId ?? selectedSectorId;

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

  useEffect(() => {
    if (!selectedSectorId) return;
    const frame = requestAnimationFrame(() => setCardOpen(true));
    return () => cancelAnimationFrame(frame);
  }, [selectedSectorId]);

  function handleBack(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => router.push("/"), EXIT_DURATION_MS);
  }

  function handleToggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  function closeSector() {
    setCardOpen(false);
    setLightboxOpen(false);
    setTimeout(() => setSelectedSectorId(null), CARD_FADE_MS);
  }

  const shown = visible && !exiting;
  const scale = imageBox.width / IMAGE_NATURAL_SIZE.width;

  function outlineToScreenPoints(outline: Point[]) {
    return outline.map((p) => `${imageBox.left + p.x * scale},${imageBox.top + p.y * scale}`).join(" ");
  }

  return (
    <section ref={containerRef} className="relative h-screen w-full overflow-hidden bg-black">
      <div
        className="absolute inset-0 transition-opacity"
        style={{ opacity: exiting ? 0 : 1, transitionDuration: `${EXIT_DURATION_MS}ms` }}
      >
        <div className="absolute inset-0 scale-110">
          {/* Tiny (32px-wide) derivative of floor-plan.webp, CSS-blurred — avoids fetching
              the full 3.7MB image twice just to blur it. Regenerate via sharp if the source changes. */}
          <Image
            src="/images/floor-plan-blur.webp"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            className="object-cover blur-2xl brightness-50"
          />
        </div>

        <div
          className="absolute"
          style={{ left: imageBox.left, top: imageBox.top, width: imageBox.width, height: imageBox.height }}
        >
          <Image
            src="/images/floor-plan.webp"
            alt="Planta de la vivienda"
            fill
            priority
            sizes="100vw"
            className="object-cover transition-opacity duration-500 ease-out"
            style={{ opacity: floorPlanLoaded ? 1 : 0 }}
            onLoad={() => setFloorPlanLoaded(true)}
          />
        </div>

        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out"
          style={{ opacity: floorPlanLoaded ? 1 : 0 }}
        >
          <svg className="pointer-events-auto absolute inset-0 h-full w-full">
            {SECTORS.map((sector) => (
              <polygon
                key={sector.id}
                points={outlineToScreenPoints(sector.outline)}
                className="cursor-pointer transition-opacity ease-in-out"
                style={{
                  opacity: highlightedSectorId === sector.id ? 1 : 0,
                  transitionDuration: `${HIGHLIGHT_FADE_MS}ms`,
                }}
                onMouseEnter={() => setHoveredSectorId(sector.id)}
                onMouseLeave={() => setHoveredSectorId(null)}
                onClick={() => setSelectedSectorId(sector.id)}
                fill={sector.image ? "#10b981" : "#ef4444"}
                fillOpacity={0.3}
                stroke={sector.image ? "#10b981" : "#ef4444"}
                strokeOpacity={0.6}
                strokeWidth={1}
              />
            ))}
          </svg>

          {SECTORS.map((sector, index) => (
            <button
              key={sector.id}
              onClick={() => setSelectedSectorId(sector.id)}
              onMouseEnter={() => setHoveredSectorId(sector.id)}
              onMouseLeave={() => setHoveredSectorId(null)}
              aria-label={sector.label}
              className="pointer-events-auto absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={sectorPositions[index]}
            >
              <span
                className={`block h-4 w-4 rounded-full border-2 border-white shadow-md ring-4 ring-black/10 transition-transform duration-300 ease-out hover:scale-125 ${
                  sector.image ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
              {highlightedSectorId === sector.id && (
                <span className="pointer-events-none absolute left-1/2 top-6 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#081428] shadow-md">
                  <span className={`h-2 w-2 rounded-full ${sector.image ? "bg-emerald-500" : "bg-red-500"}`} />
                  {sector.label}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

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

      <div
        className={`absolute right-6 top-6 z-10 flex items-center gap-3 transition-all duration-500 ease-out sm:right-8 sm:top-8 ${
          shown ? "opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <a
          href="/"
          onClick={handleBack}
          className="flex h-11 items-center gap-2 rounded-full bg-[#081428]/90 px-5 text-sm font-medium text-white backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105"
        >
          <BackIcon />
          Volver
        </a>
        <button
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100/90 text-[#081428] backdrop-blur-sm transition-transform duration-300 ease-out hover:scale-105"
        >
          {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
        </button>
      </div>

      <div className="absolute right-6 top-24 z-10 flex flex-col items-center gap-2 sm:right-8 sm:top-28">
        <div
          className={`flex flex-col items-center gap-1.5 overflow-hidden rounded-[22px] bg-white/15 backdrop-blur-sm transition-all ease-out ${
            floorsCollapsed ? "p-0" : "p-1.5"
          }`}
          style={{
            maxHeight: floorsCollapsed ? 0 : 220,
            opacity: floorsCollapsed ? 0 : 1,
            transitionDuration: `${FLOORS_TOGGLE_MS}ms`,
          }}
        >
          {DECORATIVE_FLOORS.map((floor) => (
            <span
              key={floor}
              className="flex h-9 w-11 shrink-0 cursor-default items-center justify-center rounded-full bg-white text-sm font-medium text-zinc-400 shadow-sm transition-colors duration-200 ease-out hover:text-[#081428]"
            >
              {floor}
            </span>
          ))}
          <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-full bg-[#081428] text-sm font-semibold text-white shadow-md">
            PB
          </span>
        </div>

        <button
          onClick={() => setFloorsCollapsed((v) => !v)}
          aria-label={floorsCollapsed ? "Mostrar pisos" : "Ocultar pisos"}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#081428] shadow-md transition-transform ease-out hover:bg-zinc-100"
          style={{
            transform: floorsCollapsed ? "rotate(180deg)" : "rotate(0deg)",
            transitionDuration: `${FLOORS_TOGGLE_MS}ms`,
          }}
        >
          <ChevronDownIcon />
        </button>
      </div>

      {selectedSector && (
        <div
          className="absolute left-6 top-24 z-20 w-72 overflow-hidden rounded-2xl bg-white shadow-2xl transition-all ease-out sm:left-8 sm:top-28 sm:w-80"
          style={{
            opacity: cardOpen ? 1 : 0,
            transform: cardOpen ? "translateY(0)" : "translateY(8px)",
            transitionDuration: `${CARD_FADE_MS}ms`,
          }}
        >
          {selectedSector.image ? (
            <div className="relative h-36 w-full sm:h-40">
              <Image src={selectedSector.image} alt={selectedSector.label} fill className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent" />
              <button
                onClick={closeSector}
                aria-label="Cerrar"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors duration-200 ease-out hover:bg-black/60"
              >
                <CloseIcon />
              </button>
            </div>
          ) : null}

          <div className="px-5 pb-5 pt-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold text-[#081428]">{selectedSector.label}</h3>
              {!selectedSector.image && (
                <button
                  onClick={closeSector}
                  aria-label="Cerrar"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors duration-200 ease-out hover:bg-zinc-100 hover:text-[#081428]"
                >
                  <CloseIcon />
                </button>
              )}
            </div>

            {selectedSector.image ? (
              <>
                <div className="mt-3 flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-zinc-500">
                      <LightIcon />
                      Iluminación
                    </span>
                    <span className="font-medium text-[#081428]">Natural</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-zinc-500">
                      <FloorIcon />
                      Piso
                    </span>
                    <span className="font-medium text-[#081428]">PB</span>
                  </div>
                  <div className="flex items-start gap-1.5 border-t border-zinc-100 pt-2 text-zinc-500">
                    <span className="mt-0.5 shrink-0">
                      <ContainsIcon />
                    </span>
                    <span className="leading-relaxed text-zinc-600">{selectedSector.contains}</span>
                  </div>
                </div>

                <button
                  onClick={() => setLightboxOpen(true)}
                  className="mt-4 w-full rounded-full bg-[#081428] px-5 py-2.5 text-sm font-medium text-white transition-transform duration-300 ease-out hover:scale-105"
                >
                  Ver Foto
                </button>
              </>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" />
                Contenido no cargado todavía
              </div>
            )}
          </div>
        </div>
      )}

      {lightboxOpen && selectedSector?.image && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 p-6"
        >
          <button
            onClick={() => setLightboxOpen(false)}
            aria-label="Cerrar"
            className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors duration-200 ease-out hover:bg-white/20"
          >
            <CloseIcon />
          </button>
          <div className="relative h-[85%] w-[90%]" onClick={(e) => e.stopPropagation()}>
            <Image src={selectedSector.image} alt={selectedSector.label} fill className="object-contain" />
          </div>
        </div>
      )}

      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenUbicacion={() => setUbicacionOpen(true)}
      />
      <UbicacionModal open={ubicacionOpen} onClose={() => setUbicacionOpen(false)} />
    </section>
  );
}
