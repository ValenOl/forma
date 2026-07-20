import { scenes } from "../tour/scenes";

interface SceneMenuProps {
  currentNodeId: string;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (nodeId: string) => void;
}

export function SceneMenu({ currentNodeId, isOpen, onToggle, onSelect }: SceneMenuProps) {
  return (
    <div className="tour-menu">
      <button
        type="button"
        className="tour-menu__toggle"
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        Ambientes
        <span className="tour-menu__chevron" data-open={isOpen} />
      </button>
      <nav className="tour-menu__panel" data-open={isOpen}>
        {scenes.map((scene) => (
          <button
            key={scene.id}
            type="button"
            className="tour-menu__item"
            data-active={scene.id === currentNodeId}
            onClick={() => onSelect(scene.id)}
          >
            {scene.name}
          </button>
        ))}
      </nav>
    </div>
  );
}
