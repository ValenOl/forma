import { useEffect, useRef, useState } from "react";
import { Viewer } from "@photo-sphere-viewer/core";
import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
import { EquirectangularTilesAdapter } from "@photo-sphere-viewer/equirectangular-tiles-adapter";
import { scenes, START_NODE_ID } from "../tour/scenes";

import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/virtual-tour-plugin/index.css";
import "../styles/tour.css";

function createHotspotMarker(): HTMLElement {
  const el = document.createElement("div");
  el.className = "tour-hotspot";
  el.innerHTML = `<span class="tour-hotspot__ring"></span><span class="tour-hotspot__dot"></span>`;
  return el;
}

export function TourViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pluginRef = useRef<VirtualTourPlugin | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState(START_NODE_ID);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [lastClick, setLastClick] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const viewer = new Viewer({
      container: containerRef.current,
      adapter: EquirectangularTilesAdapter,
      // Wider FOV shows more of the room but stretches things near the edges
      // (normal perspective/keystoning); narrower feels zoomed in. maxFov
      // caps how far out the user can zoom, so they can't go past ~78° —
      // zoom level 0 now maps to that cap, so it's also the opening view.
      minFov: 30,
      maxFov: 78,
      defaultZoomLvl: 0,
      navbar: false,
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
            // rotateTo defaults to the clicked hotspot's angle (yaw/pitch
            // carries straight through into the new scene) — that's what
            // gives the "walking forward" continuity, since each link's
            // position is calibrated consistently below.
            transitionOptions: {
              effect: "fade",
              speed: "8rpm",
              rotation: true,
              showLoader: true,
            },
          },
        ],
      ],
    });

    const plugin = viewer.getPlugin(VirtualTourPlugin) as VirtualTourPlugin;
    pluginRef.current = plugin;
    plugin.addEventListener("node-changed", ({ node }) => {
      setCurrentNodeId(node.id);
    });

    // Dev calibration helper: click anywhere on the panorama to log its
    // yaw/pitch to the console, for fine-tuning links in tour/scenes.ts.
    if (import.meta.env.DEV) {
      viewer.addEventListener("click", ({ data }) => {
        const sceneId = plugin.getCurrentNode()?.id ?? "unknown";
        const line = `scene="${sceneId}" yaw=${((data.yaw * 180) / Math.PI).toFixed(1)}deg pitch=${((data.pitch * 180) / Math.PI).toFixed(1)}deg`;
        console.log(`[tour] ${line}`);
        setLastClick(line);
      });
    }

    return () => {
      pluginRef.current = null;
      viewer.destroy();
    };
  }, []);

  return (
    <div className="tour-viewer">
      <div ref={containerRef} className="tour-viewer__panorama" />
      {import.meta.env.DEV && lastClick && (
        <div className="tour-calibration-overlay">{lastClick}</div>
      )}
      <div className="tour-menu">
        <button
          type="button"
          className="tour-menu__toggle"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          Ambientes
          <span className="tour-menu__chevron" data-open={isMenuOpen} />
        </button>
        <nav className="tour-menu__panel" data-open={isMenuOpen}>
          {scenes.map((scene) => (
            <button
              key={scene.id}
              type="button"
              className="tour-menu__item"
              data-active={scene.id === currentNodeId}
              onClick={() => {
                pluginRef.current?.setCurrentNode(scene.id);
                setIsMenuOpen(false);
              }}
            >
              {scene.name}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
