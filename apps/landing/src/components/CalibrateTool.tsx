"use client";

import { useEffect, useRef, useState } from "react";

const IMAGES = [
  { label: "floor-plan.webp", src: "/images/floor-plan.webp" },
  { label: "facade-day.webp", src: "/images/facade-day.webp" },
];

const GROUP_COLORS = ["#f59e0b", "#22c55e", "#3b82f6", "#ec4899", "#a855f7", "#14b8a6"];

type Point = { x: number; y: number };

export function CalibrateTool() {
  const [imageSrc, setImageSrc] = useState(IMAGES[0].src);
  const [groups, setGroups] = useState<Record<string, Point[]>>({});
  const [currentLabel, setCurrentLabel] = useState("cocina");
  const [, forceRender] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    function handleResize() {
      forceRender((n) => n + 1);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function handleImageClick(e: React.MouseEvent<HTMLImageElement>) {
    const img = imgRef.current;
    if (!img || !currentLabel) return;
    const rect = img.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    const x = Math.round(xRatio * img.naturalWidth);
    const y = Math.round(yRatio * img.naturalHeight);

    setGroups((prev) => ({
      ...prev,
      [currentLabel]: [...(prev[currentLabel] ?? []), { x, y }],
    }));
  }

  function undoLast() {
    setGroups((prev) => ({ ...prev, [currentLabel]: (prev[currentLabel] ?? []).slice(0, -1) }));
  }

  function clearGroup() {
    setGroups((prev) => {
      const next = { ...prev };
      delete next[currentLabel];
      return next;
    });
  }

  function clearAll() {
    setGroups({});
  }

  async function copyAll() {
    await navigator.clipboard.writeText(JSON.stringify(groups, null, 2));
  }

  const labels = Object.keys(groups);
  const img = imgRef.current;

  function toDisplay(p: Point) {
    if (!img) return { x: 0, y: 0 };
    return {
      x: (p.x / img.naturalWidth) * img.clientWidth,
      y: (p.y / img.naturalHeight) * img.clientHeight,
    };
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-white lg:flex-row">
      <div className="relative flex-1 overflow-auto">
        <img
          ref={imgRef}
          src={imageSrc}
          alt="Calibración"
          onClick={handleImageClick}
          onLoad={() => forceRender((n) => n + 1)}
          className="block w-full cursor-crosshair select-none"
        />
        <svg
          className="pointer-events-none absolute left-0 top-0"
          width={img?.clientWidth ?? 0}
          height={img?.clientHeight ?? 0}
        >
          {labels.map((label, groupIndex) => {
            const color = GROUP_COLORS[groupIndex % GROUP_COLORS.length];
            const points = groups[label];
            return (
              <g key={label}>
                {points.length > 1 && (
                  <polyline
                    points={points.map((p) => {
                      const d = toDisplay(p);
                      return `${d.x},${d.y}`;
                    }).join(" ")}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                  />
                )}
                {points.map((p, i) => {
                  const d = toDisplay(p);
                  return (
                    <circle key={i} cx={d.x} cy={d.y} r={5} fill={color} stroke="white" strokeWidth={1.5} />
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="w-full shrink-0 border-t border-zinc-700 bg-zinc-900 p-4 lg:w-96 lg:border-l lg:border-t-0">
        <p className="text-xs leading-relaxed text-zinc-400">
          Escribí un nombre y clickeá sobre la imagen. Un solo click = pin puntual. Varios clicks en orden =
          contorno de un ambiente (para el resaltado).
        </p>

        <select
          value={imageSrc}
          onChange={(e) => setImageSrc(e.target.value)}
          className="mt-3 w-full rounded bg-zinc-800 px-2 py-1.5 text-sm"
        >
          {IMAGES.map((image) => (
            <option key={image.src} value={image.src}>
              {image.label}
            </option>
          ))}
        </select>

        <label className="mt-4 block text-xs uppercase tracking-wide text-zinc-400">Nombre actual</label>
        <input
          value={currentLabel}
          onChange={(e) => setCurrentLabel(e.target.value)}
          className="mt-1 w-full rounded bg-zinc-800 px-2 py-1.5 text-sm"
          placeholder="ej: cocina"
        />

        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={undoLast} className="rounded bg-zinc-800 px-3 py-1.5 text-xs hover:bg-zinc-700">
            Deshacer punto
          </button>
          <button onClick={clearGroup} className="rounded bg-zinc-800 px-3 py-1.5 text-xs hover:bg-zinc-700">
            Limpiar grupo
          </button>
          <button onClick={clearAll} className="rounded bg-red-900 px-3 py-1.5 text-xs hover:bg-red-800">
            Limpiar todo
          </button>
        </div>

        <button
          onClick={copyAll}
          className="mt-4 w-full rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-200"
        >
          Copiar todo (JSON)
        </button>

        <pre className="mt-4 max-h-[50vh] overflow-auto whitespace-pre-wrap break-all rounded bg-zinc-800 p-3 text-xs">
          {JSON.stringify(groups, null, 2)}
        </pre>
      </div>
    </div>
  );
}
