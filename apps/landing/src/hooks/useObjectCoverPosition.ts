"use client";

import { useEffect, useState, type RefObject } from "react";

type Pixel = { x: number; y: number };
type Size = { width: number; height: number };
type Position = { left: string; top: string };

function computePosition(pixel: Pixel, natural: Size, cw: number, ch: number): Position {
  const imageAspect = natural.width / natural.height;
  const containerAspect = cw / ch;

  let left: number;
  let top: number;

  if (containerAspect >= imageAspect) {
    const scale = cw / natural.width;
    const visibleHeight = ch / scale;
    const cropTop = (natural.height - visibleHeight) / 2;
    left = (pixel.x / natural.width) * 100;
    top = ((pixel.y - cropTop) / visibleHeight) * 100;
  } else {
    const scale = ch / natural.height;
    const visibleWidth = cw / scale;
    const cropLeft = (natural.width - visibleWidth) / 2;
    top = (pixel.y / natural.height) * 100;
    left = ((pixel.x - cropLeft) / visibleWidth) * 100;
  }

  return { left: `${left}%`, top: `${top}%` };
}

// The image renders with object-cover, so the visible crop (and therefore a pin's
// on-screen position) depends on the container's aspect ratio — recomputed on
// resize instead of a hardcoded percentage, which breaks on mobile portrait.
export function useObjectCoverPosition(
  containerRef: RefObject<HTMLElement | null>,
  pixel: Pixel,
  natural: Size,
): Position {
  const [position, setPosition] = useState<Position>({ left: "50%", top: "50%" });

  useEffect(() => {
    function update() {
      const el = containerRef.current;
      if (!el || !el.clientWidth || !el.clientHeight) return;
      setPosition(computePosition(pixel, natural, el.clientWidth, el.clientHeight));
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [containerRef, pixel, natural]);

  return position;
}

// Same as useObjectCoverPosition but resolves several pins off a single resize listener.
export function useObjectCoverPositions(
  containerRef: RefObject<HTMLElement | null>,
  pixels: Pixel[],
  natural: Size,
): Position[] {
  const [positions, setPositions] = useState<Position[]>(() =>
    pixels.map(() => ({ left: "50%", top: "50%" })),
  );

  useEffect(() => {
    function update() {
      const el = containerRef.current;
      if (!el || !el.clientWidth || !el.clientHeight) return;
      setPositions(pixels.map((pixel) => computePosition(pixel, natural, el.clientWidth, el.clientHeight)));
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [containerRef, pixels, natural]);

  return positions;
}

function computeContainPosition(pixel: Pixel, natural: Size, cw: number, ch: number): Position {
  const scale = Math.min(cw / natural.width, ch / natural.height);
  const offsetX = (cw - natural.width * scale) / 2;
  const offsetY = (ch - natural.height * scale) / 2;

  const left = ((offsetX + pixel.x * scale) / cw) * 100;
  const top = ((offsetY + pixel.y * scale) / ch) * 100;

  return { left: `${left}%`, top: `${top}%` };
}

// For images rendered with object-contain, so nothing is ever cropped off-screen —
// used where pins must always stay visible regardless of viewport aspect ratio.
export function useObjectContainPositions(
  containerRef: RefObject<HTMLElement | null>,
  pixels: Pixel[],
  natural: Size,
): Position[] {
  const [positions, setPositions] = useState<Position[]>(() =>
    pixels.map(() => ({ left: "50%", top: "50%" })),
  );

  useEffect(() => {
    function update() {
      const el = containerRef.current;
      if (!el || !el.clientWidth || !el.clientHeight) return;
      setPositions(
        pixels.map((pixel) => computeContainPosition(pixel, natural, el.clientWidth, el.clientHeight)),
      );
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [containerRef, pixels, natural]);

  return positions;
}

export type Bounds = { left: number; top: number; right: number; bottom: number };
type ImageBox = { left: number; top: number; width: number; height: number };

// Fills the container edge-to-edge like object-cover (no bars) in the common case,
// but the crop is clamped so `safeBounds` (the real content, e.g. the house minus its
// lawn margin) is never cut off — only the margin outside it may be cropped. Only in
// extreme aspect ratios, where covering would have to cut into safeBounds itself, does
// it fall back to leaving a small margin instead of cropping real content.
function computeSmartCoverBox(safeBounds: Bounds, natural: Size, cw: number, ch: number) {
  const coverScale = Math.max(cw / natural.width, ch / natural.height);
  const safeWidth = safeBounds.right - safeBounds.left;
  const safeHeight = safeBounds.bottom - safeBounds.top;
  const safeScale = Math.min(cw / safeWidth, ch / safeHeight);
  const scale = Math.min(coverScale, safeScale);

  const safeCenterX = (safeBounds.left + safeBounds.right) / 2;
  const safeCenterY = (safeBounds.top + safeBounds.bottom) / 2;

  return {
    scale,
    left: cw / 2 - safeCenterX * scale,
    top: ch / 2 - safeCenterY * scale,
    width: natural.width * scale,
    height: natural.height * scale,
  };
}

export function useSmartCoverImageBox(
  containerRef: RefObject<HTMLElement | null>,
  safeBounds: Bounds,
  natural: Size,
): ImageBox {
  const [box, setBox] = useState<ImageBox>({ left: 0, top: 0, width: 0, height: 0 });

  useEffect(() => {
    function update() {
      const el = containerRef.current;
      if (!el || !el.clientWidth || !el.clientHeight) return;
      const { left, top, width, height } = computeSmartCoverBox(
        safeBounds,
        natural,
        el.clientWidth,
        el.clientHeight,
      );
      setBox({ left, top, width, height });
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [containerRef, safeBounds, natural]);

  return box;
}

export function useSmartCoverPositions(
  containerRef: RefObject<HTMLElement | null>,
  pixels: Pixel[],
  safeBounds: Bounds,
  natural: Size,
): Position[] {
  const [positions, setPositions] = useState<Position[]>(() =>
    pixels.map(() => ({ left: "50%", top: "50%" })),
  );

  useEffect(() => {
    function update() {
      const el = containerRef.current;
      if (!el || !el.clientWidth || !el.clientHeight) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const { scale, left, top } = computeSmartCoverBox(safeBounds, natural, cw, ch);
      setPositions(
        pixels.map((pixel) => ({
          left: `${((left + pixel.x * scale) / cw) * 100}%`,
          top: `${((top + pixel.y * scale) / ch) * 100}%`,
        })),
      );
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [containerRef, pixels, safeBounds, natural]);

  return positions;
}
