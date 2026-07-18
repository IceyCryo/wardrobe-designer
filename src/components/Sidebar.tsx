import type { ItemType } from "../models/Item";
import { useEditorStore } from "../store/editorStore";

const components: {
  type: ItemType;
  icon: string;
  name: string;
  detail: string;
}[] = [
  { type: "shelf", icon: "▬", name: "Shelf", detail: "18 mm panel" },
  { type: "rail", icon: "━", name: "Hanging rail", detail: "Clothes rail" },
  {
    type: "drawer",
    icon: "▤",
    name: "Single drawer",
    detail: "Stackable module",
  },
  { type: "basket", icon: "▥", name: "Wire basket", detail: "Pull-out" },
  { type: "shoe-rack", icon: "⌁", name: "Shoe rack", detail: "Angled shelf" },
  { type: "led", icon: "☀", name: "LED strip", detail: "Warm white" },
  { type: "cubby", icon: "▦", name: "Cubby shelves", detail: "Custom grid" },
  { type: "mirror", icon: "◯", name: "Mirror", detail: "3 shapes" },
];
export default function Sidebar() {
  const s = useEditorStore();
  const sel = s.selection;
  const wid = sel?.wardrobeId;
  const sid =
    sel?.type === "section" || sel?.type === "item" ? sel.sectionId : undefined;
  const run =
    sel?.type === "section" || sel?.type === "item" ? sel.run : "center";
  return (
    <aside className="sidebar">
      <div className="panel-heading">
        <div>
          <small>LIBRARY</small>
          <h2>Build wardrobe</h2>
        </div>
        <button className="square" onClick={() => s.addWardrobe("empty")}>
          ＋
        </button>
      </div>
      <button className="add-wardrobe" onClick={() => s.addWardrobe("double")}>
        <span>＋</span>
        <div>
          <strong>Add wardrobe</strong>
          <small>Straight · 2400 × 2400</small>
        </div>
      </button>
      <section>
        <div className="section-title">WARDROBE LAYOUT</div>
        <div className="shape-grid">
          <button onClick={() => s.addWardrobe("double", "straight")}>
            <b>━</b>
            <span>Straight</span>
          </button>
          <button onClick={() => s.addWardrobe("double", "u")}>
            <b>∪</b>
            <span>U shape</span>
          </button>
          <button onClick={() => s.addWardrobe("double", "left-l")}>
            <b>└</b>
            <span>Left L</span>
          </button>
          <button onClick={() => s.addWardrobe("double", "right-l")}>
            <b>┘</b>
            <span>Right L</span>
          </button>
        </div>
      </section>
      <section>
        <div className="section-title">STRUCTURE · {run.toUpperCase()} RUN</div>
        <button
          className="library-row"
          disabled={!wid}
          onClick={() => wid && s.addSection(wid, run)}
        >
          <span className="lib-icon">▥</span>
          <div>
            <strong>Add section</strong>
            <small>Split selected {run} run</small>
          </div>
          <b>＋</b>
        </button>
      </section>
      <section>
        <div className="section-title">INTERNAL COMPONENTS</div>
        <div className="component-grid">
          {components.map((c) => (
            <button
              key={c.type}
              disabled={!wid || !sid}
              onClick={() => wid && sid && s.addItem(wid, sid, c.type, run)}
            >
              <span>{c.icon}</span>
              <strong>{c.name}</strong>
              <small>{c.detail}</small>
            </button>
          ))}
        </div>
        <p className="hint">
          Select a center, left, or right section before adding a component.
        </p>
      </section>
      <section>
        <div className="section-title">QUICK TEMPLATES</div>
        <div className="template-list">
          <button onClick={() => s.addWardrobe("double")}>
            <span>▥</span>Double hanging
          </button>
          <button onClick={() => s.addWardrobe("shelves")}>
            <span>▤</span>Shelves only
          </button>
          <button onClick={() => s.addWardrobe("drawers")}>
            <span>▦</span>Drawers + hanging
          </button>
        </div>
      </section>
    </aside>
  );
}
