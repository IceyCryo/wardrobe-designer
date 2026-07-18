import { useRef } from "react";
import { useEditorStore } from "../store/editorStore";
import { exportWardrobePdf } from "../utils/exportWardrobePdf";

const IconButton = ({
  icon,
  label,
  onClick,
  active = false,
  disabled = false,
}: {
  icon: string;
  label: string;
  onClick(): void;
  active?: boolean;
  disabled?: boolean;
}) => (
  <button
    className={`tool-button ${active ? "active" : ""}`}
    onClick={onClick}
    disabled={disabled}
    title={label}
  >
    <span>{icon}</span>
    <small>{label}</small>
  </button>
);
export default function Toolbar() {
  const s = useEditorStore();
  const input = useRef<HTMLInputElement>(null);
  const selectedWardrobe = s.wardrobes.find(
    (w) => w.id === s.selection?.wardrobeId,
  );
  const statusLabel = {
    saved: "Saved",
    unsaved: "Unsaved",
    saving: "Saving…",
    error: "Save problem",
  }[s.saveStatus];
  return (
    <header className="topbar">
      <div className="brand-mark">Z</div>
      <div className="brand">
        <strong>WARDROBE</strong>
        <span>ZARAH'S WARDROBE DESIGNS</span>
      </div>
      <div className="toolbar-spacer" />
      <div className="tool-group">
        <IconButton
          icon="↶"
          label="Undo"
          onClick={s.undo}
          disabled={!s.past.length}
        />
        <IconButton
          icon="↷"
          label="Redo"
          onClick={s.redo}
          disabled={!s.future.length}
        />
      </div>
      <div className="tool-group">
        <IconButton
          icon="#"
          label="Grid"
          onClick={s.toggleGrid}
          active={s.gridVisible}
        />
        <IconButton
          icon="⌁"
          label="Snap"
          onClick={s.toggleSnap}
          active={s.snapEnabled}
        />
        <IconButton
          icon="↔"
          label="Measure"
          onClick={s.toggleMeasurements}
          active={s.measurementsVisible}
        />
      </div>
      <div className="zoom-readout">
        <button onClick={() => s.setZoom(s.zoom - 0.1)}>−</button>
        <span>{Math.round(s.zoom * 100)}%</span>
        <button onClick={() => s.setZoom(s.zoom + 0.1)}>+</button>
      </div>
      <div
        className={`save-state ${s.saveStatus}`}
        title={
          s.persistenceMessage ??
          "Changes are saved automatically in this browser."
        }
      >
        <span />
        {statusLabel}
      </div>
      <div className="top-actions">
        <button
          className="secondary"
          onClick={s.save}
          disabled={s.saveStatus === "saving"}
        >
          Save now
        </button>
        <button className="secondary" onClick={() => input.current?.click()}>
          Open
        </button>
        <input
          ref={input}
          hidden
          type="file"
          accept="application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) s.importProject(await file.text());
            e.target.value = "";
          }}
        />
        <button
          className="primary pdf-button"
          disabled={!selectedWardrobe}
          onClick={() =>
            selectedWardrobe && exportWardrobePdf(selectedWardrobe)
          }
        >
          PDF dimensions
        </button>
      </div>
    </header>
  );
}
