import {
  DOOR_TYPES,
  MATERIAL_COLORS,
  MIRROR_SHAPES,
  WARDROBE_SHAPES,
  useEditorStore,
} from "../store/editorStore";
import type {
  DoorType,
  Material,
  MirrorShape,
  WardrobeShape,
} from "../models/Wardrobe";
import { useRef, useState } from "react";

function NumberField({
  label,
  value,
  onChange,
  suffix = "mm",
}: {
  label: string;
  value: number;
  onChange(v: number): void;
  suffix?: string;
}) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const cancelBlur = useRef(false);
  const step = suffix === "mm" ? 10 : 1;
  const commit = (candidate = draft) => {
    const parsed = Number(candidate);
    if (candidate.trim() === "" || !Number.isFinite(parsed)) {
      setDraft("");
      setEditing(false);
      return;
    }
    onChange(parsed);
    setEditing(false);
  };
  const nudge = (direction: number) => {
    const current = editing ? Number(draft) : value;
    const next =
      (Number.isFinite(current) ? current : value) + direction * step;
    setDraft("");
    setEditing(false);
    onChange(next);
  };
  return (
    <label className="field number-field">
      <span>{label}</span>
      <div className="number-control">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => nudge(-1)}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <input
          type="text"
          inputMode="decimal"
          value={editing ? draft : String(Math.round(value))}
          onFocus={(e) => {
            setDraft(String(Math.round(value)));
            setEditing(true);
            e.currentTarget.select();
          }}
          onChange={(e) => {
            if (/^-?\d*\.?\d*$/.test(e.target.value)) setDraft(e.target.value);
          }}
          onBlur={() => {
            if (cancelBlur.current) {
              cancelBlur.current = false;
              setDraft("");
              setEditing(false);
            } else commit();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") {
              cancelBlur.current = true;
              e.currentTarget.blur();
            }
          }}
        />
        {suffix && <i>{suffix}</i>}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => nudge(1)}
          aria-label={`Increase ${label}`}
        >
          ＋
        </button>
      </div>
    </label>
  );
}
const drawerPresets = { Thin: 160, Standard: 240, Deep: 340 };

export default function Inspector() {
  const s = useEditorStore();
  const sel = s.selection;
  const w = s.wardrobes.find((w) => w.id === sel?.wardrobeId);
  const run =
    sel?.type === "section" || sel?.type === "item" ? sel.run : "center";
  const selectedSections = w
    ? run === "center"
      ? w.sections
      : (w.sideSections?.[run] ?? [])
    : [];
  const section = selectedSections.find(
    (x) => sel?.type !== "wardrobe" && x.id === sel?.sectionId,
  );
  const item = section?.items.find(
    (x) => sel?.type === "item" && x.id === sel.itemId,
  );
  if (!sel || !w)
    return (
      <aside className="inspector empty">
        <div className="panel-heading">
          <div>
            <small>PROPERTIES</small>
            <h2>No selection</h2>
          </div>
        </div>
        <div className="empty-state">
          <span>◇</span>
          <p>Select an object on the canvas to edit its properties.</p>
        </div>
      </aside>
    );
  return (
    <aside className="inspector">
      <div className="panel-heading">
        <div>
          <small>PROPERTIES · {run.toUpperCase()} RUN</small>
          <h2>
            {item ? item.type.replace("-", " ") : section ? "Section" : w.name}
          </h2>
        </div>
        <span className="type-badge">{sel.type}</span>
      </div>
      {sel.type === "wardrobe" && (
        <>
          <section>
            <div className="section-title">IDENTITY & SHAPE</div>
            <label className="field">
              <span>Name</span>
              <input
                value={w.name}
                onChange={(e) =>
                  s.updateWardrobe(w.id, { name: e.target.value })
                }
              />
            </label>
            <label className="field">
              <span>Wardrobe layout</span>
              <select
                value={w.shape}
                onChange={(e) =>
                  s.updateWardrobe(w.id, {
                    shape: e.target.value as WardrobeShape,
                  })
                }
              >
                {WARDROBE_SHAPES.map((x) => (
                  <option key={x.value} value={x.value}>
                    {x.label}
                  </option>
                ))}
              </select>
            </label>
          </section>
          <section>
            <div className="section-title">DIMENSIONS</div>
            <div className="field-grid">
              <NumberField
                label="Center width"
                value={w.width}
                onChange={(v) => s.updateWardrobe(w.id, { width: v })}
              />
              <NumberField
                label="Height"
                value={w.height}
                onChange={(v) => s.updateWardrobe(w.id, { height: v })}
              />
              <NumberField
                label="Cabinet depth"
                value={w.depth}
                onChange={(v) => s.updateWardrobe(w.id, { depth: v })}
              />
              {(w.shape === "left-l" || w.shape === "u") && (
                <NumberField
                  label="Left run length"
                  value={w.leftRunWidth ?? 1800}
                  onChange={(v) => s.updateWardrobe(w.id, { leftRunWidth: v })}
                />
              )}{" "}
              {(w.shape === "right-l" || w.shape === "u") && (
                <NumberField
                  label="Right run length"
                  value={w.rightRunWidth ?? 1800}
                  onChange={(v) => s.updateWardrobe(w.id, { rightRunWidth: v })}
                />
              )}
            </div>
            {w.shape !== "straight" && (
              <div className="run-actions">
                {(w.shape === "left-l" || w.shape === "u") && (
                  <button onClick={() => s.addSection(w.id, "left")}>
                    ＋ Left section
                  </button>
                )}
                {(w.shape === "right-l" || w.shape === "u") && (
                  <button onClick={() => s.addSection(w.id, "right")}>
                    ＋ Right section
                  </button>
                )}
              </div>
            )}
          </section>
          <section>
            <div className="section-title">APPEARANCE</div>
            <label className="field">
              <span>Material</span>
              <select
                value={w.material}
                onChange={(e) => {
                  const material = e.target.value as Material;
                  s.updateWardrobe(w.id, {
                    material,
                    color: MATERIAL_COLORS[material],
                  });
                }}
              >
                {Object.keys(MATERIAL_COLORS).map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <div className="swatches">
              {Object.entries(MATERIAL_COLORS).map(([m, c]) => (
                <button
                  key={m}
                  className={w.material === m ? "selected" : ""}
                  style={{ background: c }}
                  onClick={() =>
                    s.updateWardrobe(w.id, {
                      material: m as Material,
                      color: c,
                    })
                  }
                  title={m}
                />
              ))}
            </div>
            <label className="field">
              <span>Doors</span>
              <select
                value={w.doors}
                onChange={(e) =>
                  s.updateWardrobe(w.id, { doors: e.target.value as DoorType })
                }
              >
                {DOOR_TYPES.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            {w.doors === "Mirror" && (
              <label className="field">
                <span>Mirror shape</span>
                <select
                  value={w.mirrorShape ?? "Rectangular"}
                  onChange={(e) =>
                    s.updateWardrobe(w.id, {
                      mirrorShape: e.target.value as MirrorShape,
                    })
                  }
                >
                  {MIRROR_SHAPES.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            )}
          </section>
        </>
      )}
      {section && sel.type === "section" && (
        <section>
          <div className="section-title">{run.toUpperCase()} SECTION</div>
          <NumberField
            label="Width"
            value={section.width}
            onChange={(v) => {
              if (run !== "center")
                s.updateSideSectionWidth(w.id, run, section.id, v);
            }}
          />
          <div className="info-row">
            <span>Components</span>
            <b>{section.items.length}</b>
          </div>
          {run === "center" ? (
            <p className="hint">
              Drag either divider handle on the canvas to resize this section.
            </p>
          ) : (
            <>
              <button
                className="inline-add"
                onClick={() => s.addSection(w.id, run)}
              >
                ＋ Add another {run} section
              </button>
              <p className="hint">
                Change this width directly; the side run length updates
                automatically.
              </p>
            </>
          )}
        </section>
      )}
      {item && (
        <section>
          <div className="section-title">COMPONENT</div>
          <NumberField
            label="Vertical position"
            value={item.y}
            onChange={(v) => s.updateItem(w.id, section!.id, item.id, { y: v })}
          />
          <NumberField
            label="Height"
            value={item.height}
            onChange={(v) =>
              s.updateItem(w.id, section!.id, item.id, { height: v })
            }
          />
          {run !== "center" && (
            <>
              <div className="field-grid">
                <NumberField
                  label="Component width"
                  value={
                    item.width ??
                    (item.type === "cubby"
                      ? Math.min(600, section!.width)
                      : section!.width)
                  }
                  onChange={(v) =>
                    s.updateItem(w.id, section!.id, item.id, {
                      width: Math.max(100, Math.min(section!.width, v)),
                    })
                  }
                />
                <NumberField
                  label="Component depth"
                  value={item.depth ?? 500}
                  onChange={(v) =>
                    s.updateItem(w.id, section!.id, item.id, {
                      depth: Math.max(100, Math.min(w.depth, v)),
                    })
                  }
                />
              </div>
              {(item.type === "cubby" || item.type === "mirror") && (
                <label className="field">
                  <span>
                    {item.type === "cubby" ? "Cubby" : "Mirror"} alignment
                  </span>
                  <select
                    value={
                      item.side === "right"
                        ? "right"
                        : item.side === "center"
                          ? "center"
                          : "left"
                    }
                    onChange={(e) =>
                      s.updateItem(w.id, section!.id, item.id, {
                        side: e.target.value as "left" | "center" | "right",
                      })
                    }
                  >
                    <option value="left">Near / left edge</option>
                    <option value="center">Center</option>
                    <option value="right">Far / right edge</option>
                  </select>
                </label>
              )}
            </>
          )}
          {item.type === "shelf" && (
            <NumberField
              label="Thickness"
              value={item.thickness ?? 18}
              onChange={(v) =>
                s.updateItem(w.id, section!.id, item.id, { thickness: v })
              }
            />
          )}{" "}
          {item.type === "drawer" && (
            <>
              <label className="field">
                <span>Drawer size</span>
                <select
                  value={item.variant ?? "Standard"}
                  onChange={(e) => {
                    const variant = e.target
                      .value as keyof typeof drawerPresets;
                    s.updateItem(w.id, section!.id, item.id, {
                      variant,
                      height: drawerPresets[variant],
                    });
                  }}
                >
                  {Object.keys(drawerPresets).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <p className="hint">
                Add more single drawers from the library to stack them
                automatically.
              </p>
            </>
          )}
          {item.type === "cubby" && (
            <>
              <div className="field-grid">
                <NumberField
                  label="Rows"
                  value={item.rows ?? 2}
                  suffix=""
                  onChange={(v) =>
                    s.updateItem(w.id, section!.id, item.id, {
                      rows: Math.max(1, Math.min(8, Math.round(v))),
                    })
                  }
                />
                <NumberField
                  label="Columns"
                  value={item.columns ?? 2}
                  suffix=""
                  onChange={(v) =>
                    s.updateItem(w.id, section!.id, item.id, {
                      columns: Math.max(1, Math.min(8, Math.round(v))),
                    })
                  }
                />
              </div>
              {run === "center" && (
                <label className="field">
                  <span>Section placement</span>
                  <select
                    value={item.side ?? "full"}
                    onChange={(e) =>
                      s.updateItem(w.id, section!.id, item.id, {
                        side: e.target.value as "left" | "right" | "full",
                      })
                    }
                  >
                    <option value="left">Left half</option>
                    <option value="right">Right half</option>
                    <option value="full">Full width</option>
                  </select>
                </label>
              )}
              <p className="hint">
                Use 2 × 2 for four cubbies or 2 × 3 for six. Up to 8 rows and
                columns are supported.
              </p>
            </>
          )}
          {item.type === "mirror" && (
            <>
              {run === "center" && (
                <>
                  <NumberField
                    label="Mirror width"
                    value={item.width ?? 500}
                    onChange={(v) =>
                      s.updateItem(w.id, section!.id, item.id, {
                        width: Math.max(120, Math.min(section!.width, v)),
                      })
                    }
                  />
                  <label className="field">
                    <span>Mirror placement</span>
                    <select
                      value={item.side ?? "center"}
                      onChange={(e) =>
                        s.updateItem(w.id, section!.id, item.id, {
                          side: e.target.value as "left" | "center" | "right",
                        })
                      }
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </label>
                </>
              )}
              <label className="field">
                <span>Mirror shape</span>
                <select
                  value={item.variant ?? "Rectangle"}
                  onChange={(e) =>
                    s.updateItem(w.id, section!.id, item.id, {
                      variant: e.target.value,
                    })
                  }
                >
                  <option>Rectangle</option>
                  <option>Oval</option>
                  <option>Quarter Oval</option>
                </select>
              </label>
              {item.variant === "Quarter Oval" && (
                <label className="field">
                  <span>Quarter curve direction</span>
                  <select
                    value={item.orientation ?? "right"}
                    onChange={(e) =>
                      s.updateItem(w.id, section!.id, item.id, {
                        orientation: e.target.value as "left" | "right",
                      })
                    }
                  >
                    <option value="left">Curve left</option>
                    <option value="right">Curve right</option>
                  </select>
                </label>
              )}
            </>
          )}
        </section>
      )}
      <div className="inspector-actions">
        <button
          onClick={s.duplicateSelection}
          disabled={sel.type !== "wardrobe"}
        >
          Duplicate
        </button>
        <button className="danger" onClick={s.deleteSelection}>
          Delete
        </button>
      </div>
    </aside>
  );
}
