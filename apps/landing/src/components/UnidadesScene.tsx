"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MenuDrawer } from "@/components/MenuDrawer";
import { PlantaModal } from "@/components/PlantaModal";
import { UbicacionModal } from "@/components/UbicacionModal";

const EXIT_DURATION_MS = 400;
const PHOTO_FADE_MS = 220;

type Unidad = {
  id: string;
  address: string;
  subtitle: string;
  status: "disponible" | "vendido";
  ambientes: number;
  m2: number;
  banos: number;
  tags: string[];
  photos: string[];
};

const UNIDADES: Unidad[] = [
  {
    id: "bending-oak",
    address: "166 Bending Oak Ln",
    subtitle: "Livingston, TX",
    status: "disponible",
    ambientes: 4,
    m2: 180.1,
    banos: 2,
    tags: ["Garage", "Lavadero"],
    photos: [
      "/images/facade-day.png",
      "/images/living.png",
      "/images/kitchen.png",
      "/images/primary-bedroom.png",
      "/images/secondary-bedroom.png",
    ],
  },
  {
    id: "autumn-ln",
    address: "142 Autumn Ln",
    subtitle: "Lote 8",
    status: "vendido",
    ambientes: 3,
    m2: 145,
    banos: 2,
    tags: ["Patio"],
    photos: ["/images/facade-day.png"],
  },
  {
    id: "legend-ln",
    address: "58 Legend Ln",
    subtitle: "Lote 15",
    status: "vendido",
    ambientes: 5,
    m2: 210,
    banos: 3,
    tags: ["Garage", "Pileta"],
    photos: ["/images/facade-day.png"],
  },
];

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

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M11 11 15 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 2H2v4M10 2h4v4M10 14h4v-4M6 14H2v-4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BedIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M1.5 13V5.5a1 1 0 0 1 1-1H7a1 1 0 0 1 1 1V9M1.5 9h13v4M14.5 9V6a1 1 0 0 0-1-1H9"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BathIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2 8h12v1.5A3.5 3.5 0 0 1 10.5 13h-5A3.5 3.5 0 0 1 2 9.5V8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M3 8V4a2 2 0 0 1 3.2-1.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M5 15h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UnidadCard({ unidad }: { unidad: Unidad }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const disponible = unidad.status === "disponible";
  const hasMultiplePhotos = unidad.photos.length > 1;
  const [fading, setFading] = useState(false);

  function goToPhoto(newIndex: number) {
    setFading(true);
    setTimeout(() => {
      setPhotoIndex(newIndex);
      requestAnimationFrame(() => setFading(false));
    }, PHOTO_FADE_MS);
  }

  function prevPhoto(e: React.MouseEvent) {
    e.stopPropagation();
    goToPhoto((photoIndex - 1 + unidad.photos.length) % unidad.photos.length);
  }

  function nextPhoto(e: React.MouseEvent) {
    e.stopPropagation();
    goToPhoto((photoIndex + 1) % unidad.photos.length);
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-lg transition-transform duration-300 ease-out hover:-translate-y-1">
      <div className="relative h-56 w-full overflow-hidden bg-zinc-200">
        <Image
          src={unidad.photos[photoIndex]}
          alt={unidad.address}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className={`object-cover transition-opacity ease-in-out ${
            disponible ? "" : "grayscale brightness-75"
          } ${fading ? "opacity-0" : "opacity-100"}`}
          style={{ transitionDuration: `${PHOTO_FADE_MS}ms` }}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />

        <span
          className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium shadow-sm ${
            disponible ? "text-emerald-600" : "text-zinc-500"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${disponible ? "bg-emerald-500" : "bg-red-500"}`} />
          {disponible ? "Disponible" : "Vendido"}
        </span>

        {hasMultiplePhotos && (
          <>
            <button
              onClick={prevPhoto}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#081428] shadow-sm transition-transform duration-200 ease-out hover:scale-110"
            >
              <ChevronLeftIcon />
            </button>
            <button
              onClick={nextPhoto}
              aria-label="Foto siguiente"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#081428] shadow-sm transition-transform duration-200 ease-out hover:scale-110"
            >
              <ChevronRightIcon />
            </button>
            <span className="absolute bottom-2 right-3 rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-medium text-white">
              {photoIndex + 1}/{unidad.photos.length}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div>
          <h3 className="text-base font-semibold text-[#081428]">{unidad.address}</h3>
          <p className="text-sm text-zinc-500">{unidad.subtitle}</p>
        </div>

        <div className="flex items-center gap-4 border-t border-zinc-100 pt-3 text-sm text-zinc-600">
          <span className="flex items-center gap-1.5">
            <ExpandIcon />
            {unidad.m2} m²
          </span>
          <span className="flex items-center gap-1.5">
            <BedIcon />
            {unidad.ambientes} Ambientes
          </span>
          <span className="flex items-center gap-1.5">
            <BathIcon />
            {unidad.banos} Baños
          </span>
        </div>

        {unidad.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {unidad.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function UnidadesScene() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [plantaOpen, setPlantaOpen] = useState(false);
  const [ubicacionOpen, setUbicacionOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [query, setQuery] = useState("");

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

  const shown = visible && !exiting;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return UNIDADES;
    return UNIDADES.filter(
      (u) => u.address.toLowerCase().includes(q) || u.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section className="relative min-h-screen w-full overflow-y-auto bg-zinc-50">
      <div
        className="transition-opacity"
        style={{ opacity: exiting ? 0 : 1, transitionDuration: `${EXIT_DURATION_MS}ms` }}
      >
        <div className="sticky top-0 z-10 overflow-hidden px-6 pb-5 pt-6 sm:px-8 relative">
          <div className="absolute inset-0 -z-10 scale-110">
            <Image
              src="/images/facade-day.png"
              alt=""
              aria-hidden="true"
              fill
              sizes="100vw"
              className="object-cover blur-xl brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/15 to-black/45" />
          </div>

          <div className="relative mb-5 flex items-center justify-between">
            <div
              className={`flex items-center gap-3 transition-all duration-500 ease-out ${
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
              className={`pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 flex items-center transition-all duration-500 ease-out ${
                shown ? "opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              <div className="relative">
                <div className="absolute -inset-4 -z-10 rounded-full bg-white/70 blur-2xl" />
                <Image
                  src="/images/lt-logo.png"
                  alt="LT Desarrollos"
                  width={72}
                  height={105}
                  className="h-9 w-auto sm:h-11"
                />
              </div>
            </div>

            <div
              className={`flex items-center gap-3 transition-all duration-500 ease-out ${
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
          </div>

          <h1 className="text-2xl font-semibold text-white">Unidades</h1>
          <p className="mt-1 text-sm text-white/60">
            Mostrando {filtered.length} de {UNIDADES.length} Unidades
          </p>

          <div className="relative mt-4 max-w-sm">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar unidades..."
              className="h-11 w-full rounded-full bg-white/10 pl-10 pr-4 text-sm text-white placeholder:text-white/50 outline-none ring-1 ring-white/10 transition-shadow focus:ring-2 focus:ring-white/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
          {filtered.map((unidad) => (
            <UnidadCard key={unidad.id} unidad={unidad} />
          ))}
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
