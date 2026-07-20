import { useEffect, useRef, useState } from "react";
import type { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
import { createTourViewer } from "../tour/createViewer";
import { START_NODE_ID } from "../tour/scenes";
import { SceneMenu } from "./SceneMenu";

import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/virtual-tour-plugin/index.css";
import "../styles/tour.css";

// Standalone route (/calibrate) for re-reading pin positions against the
// live panoramas: click anywhere to log that point's yaw/pitch, then copy
// the value into the matching link in tour/scenes.ts. Not gated behind
// DEV — it needs to run against the real deployed images too.
export function CalibrateView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pluginRef = useRef<VirtualTourPlugin | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState(START_NODE_ID);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [lastClick, setLastClick] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const { viewer, plugin } = createTourViewer(containerRef.current);
    pluginRef.current = plugin;
    plugin.addEventListener("node-changed", ({ node }) => {
      setCurrentNodeId(node.id);
    });

    viewer.addEventListener("click", ({ data }) => {
      const sceneId = plugin.getCurrentNode()?.id ?? "unknown";
      const line = `scene="${sceneId}" yaw=${((data.yaw * 180) / Math.PI).toFixed(1)}deg pitch=${((data.pitch * 180) / Math.PI).toFixed(1)}deg`;
      console.log(`[tour] ${line}`);
      setLastClick(line);
    });

    return () => {
      pluginRef.current = null;
      viewer.destroy();
    };
  }, []);

  return (
    <div className="tour-viewer">
      <div ref={containerRef} className="tour-viewer__panorama" />
      {lastClick && <div className="tour-calibration-overlay">{lastClick}</div>}
      <SceneMenu
        currentNodeId={currentNodeId}
        isOpen={isMenuOpen}
        onToggle={() => setIsMenuOpen((open) => !open)}
        onSelect={(nodeId) => {
          pluginRef.current?.setCurrentNode(nodeId);
          setIsMenuOpen(false);
        }}
      />
    </div>
  );
}
