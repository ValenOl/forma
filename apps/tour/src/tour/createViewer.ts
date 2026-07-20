import { Viewer } from "@photo-sphere-viewer/core";
import { VirtualTourPlugin, type VirtualTourLink } from "@photo-sphere-viewer/virtual-tour-plugin";
import { EquirectangularTilesAdapter } from "@photo-sphere-viewer/equirectangular-tiles-adapter";
import { scenes, START_NODE_ID } from "./scenes";

function createHotspotMarker(): HTMLElement {
  const el = document.createElement("div");
  el.className = "tour-hotspot";
  el.innerHTML = `<span class="tour-hotspot__ring"></span><span class="tour-hotspot__dot"></span>`;
  return el;
}

export function createTourViewer(container: HTMLElement) {
  const viewer = new Viewer({
    container,
    adapter: EquirectangularTilesAdapter,
    // Wider FOV shows more of the room but stretches things near the edges
    // (normal perspective/keystoning); narrower feels zoomed in. maxFov
    // caps how far out the user can zoom, so they can't go past ~78° —
    // zoom level 0 now maps to that cap, so it's also the opening view.
    minFov: 30,
    maxFov: 78,
    defaultZoomLvl: 0,
    navbar: false,
    // Opening view of the start node (exterior), calibrated via /calibrate.
    defaultYaw: "8.0deg",
    defaultPitch: "-3.1deg",
    plugins: [
      [
        VirtualTourPlugin,
        {
          positionMode: "manual",
          renderMode: "2d",
          nodes: scenes,
          startNodeId: START_NODE_ID,
          arrowStyle: {
            element: createHotspotMarker,
            size: { width: 60, height: 60 },
          },
          // rotateTo defaults to the clicked hotspot's own yaw/pitch, which
          // is calibrated for marker placement in the ORIGIN scene and can
          // point somewhere awkward (e.g. at the floor) once carried over
          // as the arrival view of the DESTINATION scene. When a link
          // defines data.arrivalView (see scenes.ts), use that instead.
          transitionOptions: (_toNode: unknown, _fromNode: unknown, fromLink?: VirtualTourLink) => ({
            effect: "fade" as const,
            speed: "20rpm",
            rotation: true,
            showLoader: false,
            ...(fromLink?.data?.arrivalView ? { rotateTo: fromLink.data.arrivalView } : {}),
          }),
        },
      ],
    ],
  });

  const plugin = viewer.getPlugin(VirtualTourPlugin) as VirtualTourPlugin;
  return { viewer, plugin };
}
