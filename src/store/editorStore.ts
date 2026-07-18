import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type {
  Wardrobe,
  Material,
  DoorType,
  MirrorShape,
  WardrobeShape,
  WardrobeRun,
} from "../models/Wardrobe";
import type { Item, ItemType } from "../models/Item";

export type Selection =
  | { type: "wardrobe"; wardrobeId: string }
  | { type: "section"; wardrobeId: string; sectionId: string; run: WardrobeRun }
  | {
      type: "item";
      wardrobeId: string;
      sectionId: string;
      itemId: string;
      run: WardrobeRun;
    }
  | null;

type Snapshot = { wardrobes: Wardrobe[]; selection: Selection };
export type SaveStatus = "saved" | "unsaved" | "saving" | "error";

interface EditorStore {
  projectName: string;
  wardrobes: Wardrobe[];
  selection: Selection;
  cameraX: number;
  cameraY: number;
  zoom: number;
  gridVisible: boolean;
  snapEnabled: boolean;
  measurementsVisible: boolean;
  past: Snapshot[];
  future: Snapshot[];
  saveStatus: SaveStatus;
  lastSavedAt: number | null;
  persistenceMessage: string | null;
  addWardrobe(
    template?: "empty" | "double" | "shelves" | "drawers",
    shape?: WardrobeShape,
  ): void;
  addSection(wardrobeId: string, run?: WardrobeRun): void;
  addItem(
    wardrobeId: string,
    sectionId: string,
    type: ItemType,
    run?: WardrobeRun,
  ): void;
  moveWardrobe(id: string, x: number, y: number): void;
  moveItem(
    wardrobeId: string,
    sectionId: string,
    itemId: string,
    y: number,
    run?: WardrobeRun,
  ): void;
  resizeDivider(wardrobeId: string, dividerIndex: number, x: number): void;
  updateWardrobe(
    id: string,
    patch: Partial<
      Pick<
        Wardrobe,
        | "name"
        | "width"
        | "height"
        | "depth"
        | "leftRunWidth"
        | "rightRunWidth"
        | "material"
        | "color"
        | "doors"
        | "mirrorShape"
        | "shape"
      >
    >,
  ): void;
  updateSideSectionWidth(
    wardrobeId: string,
    run: "left" | "right",
    sectionId: string,
    width: number,
  ): void;
  updateItem(
    wardrobeId: string,
    sectionId: string,
    itemId: string,
    patch: Partial<Item>,
    run?: WardrobeRun,
  ): void;
  deleteSelection(): void;
  duplicateSelection(): void;
  select(selection: Selection): void;
  clearSelection(): void;
  setCamera(x: number, y: number): void;
  setZoom(zoom: number): void;
  toggleGrid(): void;
  toggleSnap(): void;
  toggleMeasurements(): void;
  undo(): void;
  redo(): void;
  save(): void;
  load(): boolean;
  importProject(data: string): void;
  clearPersistenceMessage(): void;
}

const makeItem = (type: ItemType, y: number): Item => ({
  id: uuid(),
  type,
  y,
  height:
    type === "drawer"
      ? 240
      : type === "mirror"
        ? 900
        : type === "cubby"
          ? 700
          : type === "basket"
            ? 180
            : type === "shoe-rack"
              ? 160
              : type === "led"
                ? 12
                : 28,
  thickness: type === "shelf" ? 18 : undefined,
  drawers: type === "drawer" ? 1 : undefined,
  variant:
    type === "rail"
      ? "Standard rail"
      : type === "drawer"
        ? "Standard"
        : type === "mirror"
          ? "Rectangle"
          : undefined,
  rows: type === "cubby" ? 2 : undefined,
  columns: type === "cubby" ? 2 : undefined,
  side: type === "cubby" ? "full" : type === "mirror" ? "center" : undefined,
  width: type === "mirror" ? 500 : undefined,
  depth: type === "mirror" ? 18 : 500,
  orientation: type === "mirror" ? "right" : undefined,
});

const makeWardrobe = (
  template: "empty" | "double" | "shelves" | "drawers" = "double",
  index = 0,
): Wardrobe => {
  const sections = [0, 1, 2].map((i) => ({
    id: uuid(),
    x: i * 800,
    width: 800,
    items:
      template === "empty"
        ? []
        : template === "shelves"
          ? [350, 700, 1050, 1400, 1750].map((y) => makeItem("shelf", y))
          : i === 0
            ? [makeItem("rail", 400), makeItem("drawer", 1750)]
            : i === 1
              ? [400, 800, 1200, 1600, 2000].map((y) => makeItem("shelf", y))
              : [
                  makeItem("rail", 420),
                  ...(template === "drawers" ? [makeItem("drawer", 1550)] : []),
                ],
  }));
  return {
    id: uuid(),
    type: "wardrobe",
    name: `Wardrobe ${index + 1}`,
    shape: "straight",
    // Arrange new cabinets in a visible two-column layout instead of stacking them.
    x: 180 + (index % 2) * 2700,
    y: 160 + Math.floor(index / 2) * 2700,
    width: 2400,
    height: 2400,
    depth: 600,
    leftRunWidth: 1800,
    rightRunWidth: 1800,
    material: "Natural Oak",
    color: "#c9a77c",
    doors: "Open",
    mirrorShape: "Rectangular",
    sections,
    sideSections: {
      left: [{ id: uuid(), x: 0, width: 1800, items: [] }],
      right: [{ id: uuid(), x: 0, width: 1800, items: [] }],
    },
  };
};

const initial = makeWardrobe("double");
const snap = (value: number, enabled: boolean) =>
  enabled ? Math.round(value / 50) * 50 : value;
const clone = <T>(value: T): T => structuredClone(value);
const normalizeProject = (data: string): Wardrobe[] => {
  const parsed: unknown = JSON.parse(data);
  if (!parsed || typeof parsed !== "object" || !("wardrobes" in parsed))
    throw new Error("This file is not a wardrobe project.");
  const wardrobes = (parsed as { wardrobes?: unknown }).wardrobes;
  if (!Array.isArray(wardrobes))
    throw new Error("The project does not contain a wardrobe list.");
  return wardrobes.map((candidate, index) => {
    if (!candidate || typeof candidate !== "object")
      throw new Error(`Wardrobe ${index + 1} is invalid.`);
    const w = candidate as Partial<Wardrobe>;
    if (
      typeof w.id !== "string" ||
      typeof w.width !== "number" ||
      typeof w.height !== "number" ||
      !Number.isFinite(w.width) ||
      !Number.isFinite(w.height) ||
      !Array.isArray(w.sections)
    )
      throw new Error(
        `Wardrobe ${index + 1} has missing or invalid dimensions.`,
      );
    if (w.sections.some((section) => !section || !Array.isArray(section.items)))
      throw new Error(`Wardrobe ${index + 1} contains an invalid section.`);
    return {
      ...w,
      leftRunWidth: w.leftRunWidth ?? 1800,
      rightRunWidth: w.rightRunWidth ?? 1800,
      sideSections: w.sideSections ?? {
        left: [{ id: uuid(), x: 0, width: 1800, items: [] }],
        right: [{ id: uuid(), x: 0, width: 1800, items: [] }],
      },
    } as Wardrobe;
  });
};
const runSections = (w: Wardrobe, run: WardrobeRun) =>
  run === "center" ? w.sections : (w.sideSections?.[run] ?? []);
const withRunSections = (
  w: Wardrobe,
  run: WardrobeRun,
  sections: Wardrobe["sections"],
): Wardrobe =>
  run === "center"
    ? { ...w, sections }
    : {
        ...w,
        sideSections: {
          ...(w.sideSections ?? { left: [], right: [] }),
          [run]: sections,
        },
      };

export const useEditorStore = create<EditorStore>((set, get) => {
  const commit = (
    recipe: (wardrobes: Wardrobe[]) => Wardrobe[],
    selection?: Selection,
  ) =>
    set((state) => ({
      past: [
        ...state.past.slice(-39),
        {
          wardrobes: clone(state.wardrobes),
          selection: clone(state.selection),
        },
      ],
      wardrobes: recipe(clone(state.wardrobes)),
      selection: selection === undefined ? state.selection : selection,
      future: [],
      saveStatus: "unsaved" as const,
    }));
  return {
    projectName: "Wardrobe Project",
    wardrobes: [initial],
    selection: { type: "wardrobe", wardrobeId: initial.id },
    cameraX: 140,
    cameraY: 64,
    zoom: 0.52,
    gridVisible: true,
    snapEnabled: true,
    measurementsVisible: true,
    past: [],
    future: [],
    saveStatus: "unsaved",
    lastSavedAt: null,
    persistenceMessage: null,
    addWardrobe: (template = "double", shape = "straight") => {
      const w = makeWardrobe(template, get().wardrobes.length);
      w.shape = shape;
      commit((ws) => [...ws, w], { type: "wardrobe", wardrobeId: w.id });
    },
    addSection: (wardrobeId, run = "center") =>
      commit((ws) =>
        ws.map((w) => {
          if (w.id !== wardrobeId) return w;
          const current = runSections(w, run);
          const count = current.length + 1;
          const total =
            run === "center"
              ? w.width
              : run === "left"
                ? w.leftRunWidth
                : w.rightRunWidth;
          const width = total / count;
          return withRunSections(
            w,
            run,
            Array.from({ length: count }, (_, i) => ({
              id: current[i]?.id ?? uuid(),
              x: i * width,
              width,
              items: current[i]?.items ?? [],
            })),
          );
        }),
      ),
    addItem: (wid, sid, type, run = "center") => {
      const item = makeItem(type, type === "drawer" ? 1700 : 600);
      commit(
        (ws) =>
          ws.map((w) => {
            if (w.id !== wid) return w;
            const sections = runSections(w, run).map((s) => {
              if (s.id !== sid) return s;
              if (run !== "center" && type === "cubby") {
                item.width = Math.min(600, s.width);
                item.side = "left";
              }
              if (type === "drawer") {
                const existingHeight = s.items
                  .filter((i) => i.type === "drawer")
                  .reduce((sum, i) => sum + i.height, 0);
                item.y = Math.max(
                  18,
                  w.height - 18 - item.height - existingHeight,
                );
              }
              return { ...s, items: [...s.items, item] };
            });
            return withRunSections(w, run, sections);
          }),
        { type: "item", wardrobeId: wid, sectionId: sid, itemId: item.id, run },
      );
    },
    moveWardrobe: (id, x, y) =>
      commit((ws) =>
        ws.map((w) =>
          w.id === id
            ? {
                ...w,
                x: snap(x, get().snapEnabled),
                y: snap(y, get().snapEnabled),
              }
            : w,
        ),
      ),
    moveItem: (wid, sid, iid, y, run = "center") =>
      commit((ws) =>
        ws.map((w) => {
          if (w.id !== wid) return w;
          return withRunSections(
            w,
            run,
            runSections(w, run).map((s) =>
              s.id !== sid
                ? s
                : {
                    ...s,
                    items: s.items.map((i) =>
                      i.id === iid
                        ? {
                            ...i,
                            y: snap(
                              Math.max(0, Math.min(y, w.height - i.height)),
                              get().snapEnabled,
                            ),
                          }
                        : i,
                    ),
                  },
            ),
          );
        }),
      ),
    resizeDivider: (wid, index, x) =>
      commit((ws) =>
        ws.map((w) => {
          if (w.id !== wid) return w;
          const sections = clone(w.sections);
          const left = sections[index],
            right = sections[index + 1];
          const min = 300;
          const edge = snap(
            Math.max(left.x + min, Math.min(x, right.x + right.width - min)),
            get().snapEnabled,
          );
          left.width = edge - left.x;
          right.width = right.x + right.width - edge;
          right.x = edge;
          return { ...w, sections };
        }),
      ),
    updateWardrobe: (id, patch) =>
      commit((ws) =>
        ws.map((w) => {
          if (w.id !== id) return w;
          const next = {
            ...w,
            ...patch,
            width: Math.max(600, patch.width ?? w.width),
            height: Math.max(800, patch.height ?? w.height),
            leftRunWidth: Math.max(
              400,
              patch.leftRunWidth ?? w.leftRunWidth ?? 1800,
            ),
            rightRunWidth: Math.max(
              400,
              patch.rightRunWidth ?? w.rightRunWidth ?? 1800,
            ),
          };
          if (patch.width) {
            const ratio = next.width / w.width;
            next.sections = w.sections.map((s) => ({
              ...s,
              x: s.x * ratio,
              width: s.width * ratio,
            }));
          }
          if (patch.leftRunWidth) {
            const ratio = next.leftRunWidth / (w.leftRunWidth || 1800);
            next.sideSections = {
              ...next.sideSections,
              left: runSections(w, "left").map((s) => ({
                ...s,
                x: s.x * ratio,
                width: s.width * ratio,
              })),
            };
          }
          if (patch.rightRunWidth) {
            const ratio = next.rightRunWidth / (w.rightRunWidth || 1800);
            next.sideSections = {
              ...next.sideSections,
              right: runSections(w, "right").map((s) => ({
                ...s,
                x: s.x * ratio,
                width: s.width * ratio,
              })),
            };
          }
          return next;
        }),
      ),
    updateSideSectionWidth: (wid, run, sid, value) =>
      commit((ws) =>
        ws.map((w) => {
          if (w.id !== wid) return w;
          const current = runSections(w, run);
          const widths = current.map((s) =>
            s.id === sid ? Math.max(300, value) : s.width,
          );
          let x = 0;
          const sections = current.map((s, i) => {
            const next = { ...s, x, width: widths[i] };
            x += widths[i];
            return next;
          });
          return {
            ...withRunSections(w, run, sections),
            [run === "left" ? "leftRunWidth" : "rightRunWidth"]: x,
          };
        }),
      ),
    updateItem: (wid, sid, iid, patch, requestedRun = "center") =>
      commit((ws) =>
        ws.map((w) => {
          if (w.id !== wid) return w;
          const run =
            requestedRun === "center" && !w.sections.some((s) => s.id === sid)
              ? w.sideSections?.left.some((s) => s.id === sid)
                ? "left"
                : "right"
              : requestedRun;
          return withRunSections(
            w,
            run,
            runSections(w, run).map((s) =>
              s.id !== sid
                ? s
                : {
                    ...s,
                    items: s.items.map((i) =>
                      i.id === iid ? { ...i, ...patch } : i,
                    ),
                  },
            ),
          );
        }),
      ),
    deleteSelection: () => {
      const sel = get().selection;
      if (!sel) return;
      commit(
        (ws) =>
          sel.type === "wardrobe"
            ? ws.filter((w) => w.id !== sel.wardrobeId)
            : ws.map((w) => {
                if (w.id !== sel.wardrobeId) return w;
                const sections = runSections(w, sel.run);
                return withRunSections(
                  w,
                  sel.run,
                  sel.type === "section"
                    ? sections.filter((s) => s.id !== sel.sectionId)
                    : sections.map((s) =>
                        s.id !== sel.sectionId
                          ? s
                          : {
                              ...s,
                              items: s.items.filter((i) => i.id !== sel.itemId),
                            },
                      ),
                );
              }),
        null,
      );
    },
    duplicateSelection: () => {
      const sel = get().selection;
      if (!sel) return;
      if (sel.type === "wardrobe") {
        const source = get().wardrobes.find((w) => w.id === sel.wardrobeId);
        if (!source) return;
        const copy = {
          ...clone(source),
          id: uuid(),
          name: `${source.name} copy`,
          x: source.x + 100,
          y: source.y + 100,
        };
        commit((ws) => [...ws, copy], {
          type: "wardrobe",
          wardrobeId: copy.id,
        });
      }
    },
    select: (selection) => set({ selection }),
    clearSelection: () => set({ selection: null }),
    setCamera: (cameraX, cameraY) => set({ cameraX, cameraY }),
    setZoom: (zoom) => set({ zoom: Math.max(0.12, Math.min(2.5, zoom)) }),
    toggleGrid: () => set((s) => ({ gridVisible: !s.gridVisible })),
    toggleSnap: () => set((s) => ({ snapEnabled: !s.snapEnabled })),
    toggleMeasurements: () =>
      set((s) => ({ measurementsVisible: !s.measurementsVisible })),
    undo: () =>
      set((s) => {
        const previous = s.past.at(-1);
        return previous
          ? {
              wardrobes: previous.wardrobes,
              selection: previous.selection,
              past: s.past.slice(0, -1),
              future: [
                {
                  wardrobes: clone(s.wardrobes),
                  selection: clone(s.selection),
                },
                ...s.future,
              ],
              saveStatus: "unsaved" as const,
            }
          : {};
      }),
    redo: () =>
      set((s) => {
        const next = s.future[0];
        return next
          ? {
              wardrobes: next.wardrobes,
              selection: next.selection,
              past: [
                ...s.past,
                {
                  wardrobes: clone(s.wardrobes),
                  selection: clone(s.selection),
                },
              ],
              future: s.future.slice(1),
              saveStatus: "unsaved" as const,
            }
          : {};
      }),
    save: () => {
      set({ saveStatus: "saving", persistenceMessage: null });
      try {
        localStorage.setItem(
          "wardrobe-designer-project",
          JSON.stringify({ version: 2, wardrobes: get().wardrobes }),
        );
        set({
          saveStatus: "saved",
          lastSavedAt: Date.now(),
          persistenceMessage: "Saved safely in this browser.",
        });
      } catch {
        set({
          saveStatus: "error",
          persistenceMessage:
            "The browser could not save this project. Check storage permissions.",
        });
      }
    },
    load: () => {
      try {
        const raw = localStorage.getItem("wardrobe-designer-project");
        if (!raw) return false;
        const wardrobes = normalizeProject(raw);
        set({
          wardrobes,
          selection: wardrobes[0]
            ? { type: "wardrobe", wardrobeId: wardrobes[0].id }
            : null,
          past: [],
          future: [],
          saveStatus: "saved",
          lastSavedAt: Date.now(),
          persistenceMessage: "Your last project was restored.",
        });
        return true;
      } catch {
        set({
          saveStatus: "error",
          persistenceMessage:
            "The saved project could not be restored. The starter project is still available.",
        });
        return false;
      }
    },
    importProject: (data) => {
      try {
        const wardrobes = normalizeProject(data);
        set({
          wardrobes,
          selection: wardrobes[0]
            ? { type: "wardrobe", wardrobeId: wardrobes[0].id }
            : null,
          past: [],
          future: [],
          saveStatus: "unsaved",
          persistenceMessage: "Project opened. It will be saved automatically.",
        });
      } catch (error) {
        set({
          saveStatus: "error",
          persistenceMessage:
            error instanceof Error
              ? error.message
              : "This project file could not be opened.",
        });
      }
    },
    clearPersistenceMessage: () => set({ persistenceMessage: null }),
  };
});

export const MATERIAL_COLORS: Record<Material, string> = {
  "Natural Oak": "#c9a77c",
  Walnut: "#72513d",
  White: "#e8e8e5",
  Graphite: "#51545a",
};
export const DOOR_TYPES: DoorType[] = ["Open", "Hinged", "Sliding", "Mirror"];
export const MIRROR_SHAPES: MirrorShape[] = ["Rectangular", "Oval"];
export const WARDROBE_SHAPES: { value: WardrobeShape; label: string }[] = [
  { value: "straight", label: "Straight / Base" },
  { value: "u", label: "U shape" },
  { value: "left-l", label: "L shape · Left" },
  { value: "right-l", label: "L shape · Right" },
];
