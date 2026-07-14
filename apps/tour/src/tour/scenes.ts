import type { EquirectangularTilesPanorama } from "@photo-sphere-viewer/equirectangular-tiles-adapter";
import type { VirtualTourNode } from "@photo-sphere-viewer/virtual-tour-plugin";

const TILE_ROWS = 8;
const TILE_COLS = 16;
const PANORAMA_WIDTH = 8192;

function tilesFor(sceneId: string): EquirectangularTilesPanorama {
  const base = `/tour/${sceneId}`;
  return {
    width: PANORAMA_WIDTH,
    cols: TILE_COLS,
    rows: TILE_ROWS,
    baseUrl: `${base}/base.webp`,
    tileUrl: (col, row) => `${base}/tiles/${row}_${col}.webp`,
  };
}

// yaw/pitch below are best-effort estimates read off the source panoramas
// (yaw maps linearly from image x, pitch from image y — exact for
// equirectangular projections). Sanity-check live and nudge as needed;
// clicking anywhere in the viewer logs the exact position to the console
// via the dev calibration helper in TourViewer.
export const scenes: VirtualTourNode[] = [
  {
    id: "entrance",
    name: "Entrada",
    panorama: tilesFor("entrance"),
    links: [
      { nodeId: "kitchen-dining", position: { yaw: "11.2deg", pitch: "-17.3deg" } },
      { nodeId: "exterior", position: { yaw: "166.8deg", pitch: "-2.6deg" } },
    ],
  },
  {
    id: "kitchen-dining",
    name: "Cocina y Comedor",
    panorama: tilesFor("kitchen-dining"),
    links: [
      { nodeId: "entrance", position: { yaw: "149.7deg", pitch: "-2.5deg" } },
      { nodeId: "hallway", position: { yaw: "95.5deg", pitch: "-0.2deg" } },
    ],
  },
  {
    id: "hallway",
    name: "Pasillo",
    panorama: tilesFor("hallway"),
    links: [
      { nodeId: "kitchen-dining", position: { yaw: "245.8deg", pitch: "-24.5deg" } },
      { nodeId: "bedroom-1", position: { yaw: "336.0deg", pitch: "18.2deg" } },
      { nodeId: "bedroom-2", position: { yaw: "160deg", pitch: "0deg" } },
      { nodeId: "primary-bedroom", position: { yaw: "100deg", pitch: "0deg" } },
      { nodeId: "primary-bathroom", position: { yaw: "28.7deg", pitch: "-8.3deg" } },
    ],
  },
  {
    id: "bedroom-1",
    name: "Dormitorio 1",
    panorama: tilesFor("bedroom-1"),
    links: [{ nodeId: "hallway", position: { yaw: "144deg", pitch: "0deg" } }],
  },
  {
    id: "bedroom-2",
    name: "Dormitorio 2",
    panorama: tilesFor("bedroom-2"),
    links: [{ nodeId: "hallway", position: { yaw: "-135deg", pitch: "0deg" } }],
  },
  {
    id: "primary-bedroom",
    name: "Dormitorio Principal",
    panorama: tilesFor("primary-bedroom"),
    links: [
      { nodeId: "hallway", position: { yaw: "148deg", pitch: "0deg" } },
      { nodeId: "primary-bathroom", position: { yaw: "95deg", pitch: "-2deg" } },
    ],
  },
  {
    id: "primary-bathroom",
    name: "Baño Principal",
    panorama: tilesFor("primary-bathroom"),
    links: [{ nodeId: "primary-bedroom", position: { yaw: "-14deg", pitch: "0deg" } }],
  },
  {
    id: "exterior",
    name: "Exterior",
    panorama: tilesFor("exterior"),
    links: [{ nodeId: "entrance", position: { yaw: "8.5deg", pitch: "-0.2deg" } }],
  },
];

export const START_NODE_ID = "entrance";
