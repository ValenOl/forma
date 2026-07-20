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
      {
        nodeId: "kitchen-dining",
        position: { yaw: "2.2deg", pitch: "-35.8deg" },
        data: { arrivalView: { yaw: "350.8deg", pitch: "2.6deg" } },
      },
      {
        nodeId: "exterior",
        position: { yaw: "281.6deg", pitch: "-71.9deg" },
        data: { arrivalView: { yaw: "8.0deg", pitch: "-3.1deg" } },
      },
    ],
  },
  {
    id: "kitchen-dining",
    name: "Cocina y Comedor",
    panorama: tilesFor("kitchen-dining"),
    links: [
      { nodeId: "entrance", position: { yaw: "146.2deg", pitch: "-20.1deg" } },
      {
        nodeId: "hallway",
        position: { yaw: "274.0deg", pitch: "-30.0deg" },
        data: { arrivalView: { yaw: "244.2deg", pitch: "-4.4deg" } },
      },
      { nodeId: "primary-bedroom", position: { yaw: "97.9deg", pitch: "-23.9deg" } },
    ],
  },
  {
    id: "hallway",
    name: "Pasillo",
    panorama: tilesFor("hallway"),
    links: [
      { nodeId: "kitchen-dining", position: { yaw: "242.4deg", pitch: "-52.4deg" } },
      { nodeId: "bedroom-1", position: { yaw: "335.8deg", pitch: "-36.8deg" } },
      {
        nodeId: "bedroom-2",
        position: { yaw: "151.1deg", pitch: "-56.0deg" },
        data: { arrivalView: { yaw: "22.1deg", pitch: "-5.9deg" } },
      },
      {
        nodeId: "primary-bedroom",
        position: { yaw: "250.2deg", pitch: "-15.5deg" },
        data: { arrivalView: { yaw: "358.0deg", pitch: "-2.2deg" } },
      },
    ],
  },
  {
    id: "bedroom-1",
    name: "Dormitorio 1",
    panorama: tilesFor("bedroom-1"),
    links: [
      {
        nodeId: "hallway",
        position: { yaw: "122.4deg", pitch: "-48.5deg" },
        data: { arrivalView: { yaw: "152.5deg", pitch: "-7.9deg" } },
      },
      { nodeId: "bedroom-2", position: { yaw: "121.2deg", pitch: "-21.5deg" } },
    ],
  },
  {
    id: "bedroom-2",
    name: "Dormitorio 2",
    panorama: tilesFor("bedroom-2"),
    links: [
      {
        nodeId: "hallway",
        position: { yaw: "247.9deg", pitch: "-50.5deg" },
        data: { arrivalView: { yaw: "334.4deg", pitch: "-6.7deg" } },
      },
      { nodeId: "bedroom-1", position: { yaw: "253.2deg", pitch: "-21.6deg" } },
    ],
  },
  {
    id: "primary-bedroom",
    name: "Dormitorio Principal",
    panorama: tilesFor("primary-bedroom"),
    links: [
      { nodeId: "kitchen-dining", position: { yaw: "134.3deg", pitch: "-51.5deg" } },
      { nodeId: "primary-bathroom", position: { yaw: "42.3deg", pitch: "-29.9deg" } },
    ],
  },
  {
    id: "primary-bathroom",
    name: "Baño en Suite",
    panorama: tilesFor("primary-bathroom"),
    links: [{ nodeId: "primary-bedroom", position: { yaw: "355.2deg", pitch: "-40.3deg" } }],
  },
  {
    id: "exterior",
    name: "Exterior",
    panorama: tilesFor("exterior"),
    links: [{ nodeId: "entrance", position: { yaw: "8.5deg", pitch: "-0.2deg" } }],
  },
];

export const START_NODE_ID = "exterior";
