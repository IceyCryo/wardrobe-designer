import {
  Circle,
  Ellipse,
  Group,
  Label,
  Line,
  Rect,
  Tag,
  Text,
  Wedge,
} from "react-konva";
import type { Wardrobe, WardrobeRun } from "../../models/Wardrobe";
import type { Selection } from "../../store/editorStore";
import { useEditorStore } from "../../store/editorStore";

const MM = 0.25;
const PANEL = 18 * MM;
const wood = (color: string) => color;

interface Props {
  wardrobe: Wardrobe;
  selection: Selection;
}

function SideRun({
  w,
  side,
  selection,
}: {
  w: Wardrobe;
  side: Exclude<WardrobeRun, "center">;
  selection: Selection;
}) {
  const select = useEditorStore((s) => s.select);
  const moveItem = useEditorStore((s) => s.moveItem);
  const H = w.height * MM,
    W = w.width * MM;
  const sections = w.sideSections?.[side] ?? [];
  const runWidth =
    side === "left" ? (w.leftRunWidth ?? 1800) : (w.rightRunWidth ?? 1800);
  const total = sections.reduce((n, s) => n + s.width, 0) || runWidth;
  const wing = Math.max(135, Math.min(310, runWidth * MM * 0.58));
  const drop = Math.max(58, Math.min(120, runWidth * MM * 0.2));
  const point = (t: number, y: number) => ({
    x: side === "left" ? -wing * t : W + wing * t,
    y: y + drop * t,
  });
  const farTop = point(1, 0),
    farBottom = point(1, H),
    endOffset = side === "left" ? -13 : 13;
  return (
    <Group>
      <Line
        points={
          side === "left"
            ? [0, 0, -wing, drop, -wing - 12, drop - 20, -12, -20]
            : [W, 0, W + wing, drop, W + wing + 12, drop - 20, W + 12, -20]
        }
        closed
        fill="#d6c7b4"
        stroke="#817360"
        strokeWidth={1.2}
      />
      <Line
        points={
          side === "left"
            ? [0, 0, -wing, drop, -wing, H + drop, 0, H]
            : [W, 0, W + wing, drop, W + wing, H + drop, W, H]
        }
        closed
        fill="#e8e3db"
        stroke={selection?.wardrobeId === w.id ? "#4d8dff" : "#70747c"}
        strokeWidth={selection?.wardrobeId === w.id ? 3 : 1.5}
        shadowColor="#121826"
        shadowBlur={10}
        shadowOpacity={0.12}
      />
      <Line
        points={[
          farTop.x,
          farTop.y,
          farTop.x + endOffset,
          farTop.y - 10,
          farBottom.x + endOffset,
          farBottom.y - 10,
          farBottom.x,
          farBottom.y,
        ]}
        closed
        fill="#c3b097"
        stroke="#796b59"
        strokeWidth={1.2}
      />
      <Line
        points={
          side === "left"
            ? [0, H, -wing, H + drop, -wing, H + drop + 9, 0, H + 9]
            : [W, H, W + wing, H + drop, W + wing, H + drop + 9, W, H + 9]
        }
        closed
        fill="#bca68a"
        stroke="#796b59"
        strokeWidth={1}
      />
      <Label
        x={side === "left" ? farTop.x + 18 : W + wing - 68}
        y={H + drop + 15}
      >
        <Tag fill="#303640" cornerRadius={3} />
        <Text
          text={`${Math.round(runWidth)} mm`}
          fontSize={9}
          padding={4}
          fill="#fff"
        />
      </Label>
      {sections.map((section) => {
        const t0 = section.x / total,
          t1 = (section.x + section.width) / total;
        const a = point(t0, 5),
          b = point(t1, 5),
          c = point(t1, H - 5),
          d = point(t0, H - 5);
        const selected =
          selection?.type === "section" &&
          selection.sectionId === section.id &&
          selection.run === side;
        return (
          <Group key={section.id}>
            <Line
              points={[a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y]}
              closed
              fill={selected ? "rgba(77,141,255,.16)" : "#f5f2ec"}
              stroke="#9a8d7c"
              strokeWidth={1}
              onClick={(e) => {
                e.cancelBubble = true;
                select({
                  type: "section",
                  wardrobeId: w.id,
                  sectionId: section.id,
                  run: side,
                });
              }}
            />
            {section.items.map((item) => {
              const iy = item.y * MM,
                ih = item.height * MM;
              const fallbackWidth =
                item.type === "cubby"
                  ? Math.min(600, section.width)
                  : section.width;
              const span =
                Math.min(section.width, item.width ?? fallbackWidth) / total;
              const it0 =
                item.side === "right"
                  ? t1 - span
                  : item.side === "center"
                    ? t0 + (t1 - t0 - span) / 2
                    : t0;
              const it1 = Math.min(t1, it0 + span);
              const p0 = point(it0, 0),
                p1 = point(it1, 0);
              const q2 = point(it1, ih),
                q3 = point(it0, ih);
              const lift = Math.max(
                3,
                Math.min(12, ((item.depth ?? 500) / (w.depth || 600)) * 10),
              );
              const itemSelected =
                selection?.type === "item" && selection.itemId === item.id;
              const outline = itemSelected ? "#4d8dff" : "#695f54";
              const choose = (e: { cancelBubble: boolean }) => {
                e.cancelBubble = true;
                select({
                  type: "item",
                  wardrobeId: w.id,
                  sectionId: section.id,
                  itemId: item.id,
                  run: side,
                });
              };
              const drag = {
                draggable: true,
                onMouseDown: choose,
                onDragStart: choose,
                onDragMove: (e: {
                  cancelBubble: boolean;
                  target: {
                    x(v: number): void;
                    y(): number;
                    y(v: number): void;
                  };
                }) => {
                  e.cancelBubble = true;
                  e.target.x(0);
                  e.target.y(
                    Math.max(PANEL, Math.min(e.target.y(), H - ih - PANEL)),
                  );
                },
                onDragEnd: (e: {
                  cancelBubble: boolean;
                  target: {
                    x(v: number): void;
                    y(): number;
                    y(v: number): void;
                  };
                }) => {
                  e.cancelBubble = true;
                  e.target.x(0);
                  const y = Math.max(
                    PANEL,
                    Math.min(e.target.y(), H - ih - PANEL),
                  );
                  e.target.y(y);
                  moveItem(w.id, section.id, item.id, y / MM, side);
                },
              };
              if (item.type === "shelf")
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={[
                        p0.x,
                        p0.y - lift,
                        p1.x,
                        p1.y - lift,
                        p1.x,
                        p1.y + 5,
                        p0.x,
                        p0.y + 5,
                      ]}
                      closed
                      fill="#c39b6e"
                      stroke={outline}
                      strokeWidth={1.5}
                      shadowColor="#30271d"
                      shadowBlur={5}
                      shadowOpacity={0.22}
                    />
                    <Line
                      points={[p0.x, p0.y - lift, p1.x, p1.y - lift]}
                      stroke="#ead4b8"
                      strokeWidth={2}
                    />
                  </Group>
                );
              if (item.type === "led")
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={[p0.x, p0.y, p1.x, p1.y]}
                      stroke="#fff0a0"
                      strokeWidth={8}
                      shadowColor="#ffd84d"
                      shadowBlur={16}
                      shadowOpacity={0.95}
                    />
                    <Line
                      points={[p0.x, p0.y, p1.x, p1.y]}
                      stroke="#fff9d2"
                      strokeWidth={2}
                    />
                  </Group>
                );
              if (item.type === "rail")
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={[p0.x, p0.y, p1.x, p1.y]}
                      stroke={itemSelected ? "#4d8dff" : "#68717d"}
                      strokeWidth={6}
                      shadowColor="#222"
                      shadowBlur={2}
                    />
                    {[0.3, 0.55, 0.78].map((f, i) => {
                      const t = it0 + (it1 - it0) * f,
                        r = point(t, 0),
                        color = ["#8796aa", "#a78372", "#7e8f79"][i];
                      return (
                        <Group key={f}>
                          <Line
                            points={[
                              r.x,
                              r.y,
                              r.x,
                              r.y + 11,
                              r.x - 12,
                              r.y + 20,
                              r.x + 12,
                              r.y + 20,
                              r.x,
                              r.y + 11,
                            ]}
                            stroke="#555f6b"
                            strokeWidth={1.5}
                          />
                          <Line
                            points={[
                              r.x - 8,
                              r.y + 21,
                              r.x - 15,
                              r.y + 34,
                              r.x - 10,
                              r.y + 76,
                              r.x + 10,
                              r.y + 76,
                              r.x + 15,
                              r.y + 34,
                              r.x + 8,
                              r.y + 21,
                            ]}
                            closed
                            fill={color}
                            stroke="#59616b"
                            strokeWidth={1}
                          />
                        </Group>
                      );
                    })}
                  </Group>
                );
              if (item.type === "cubby") {
                const rows = Math.max(1, item.rows ?? 2),
                  cols = Math.max(1, item.columns ?? 2);
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={[
                        p0.x,
                        p0.y - lift,
                        p1.x,
                        p1.y - lift,
                        q2.x,
                        q2.y,
                        q3.x,
                        q3.y,
                      ]}
                      closed
                      fill="#e7ddd0"
                      stroke={outline}
                      strokeWidth={2.5}
                      shadowColor="#33291f"
                      shadowBlur={5}
                      shadowOpacity={0.18}
                    />
                    {Array.from({ length: rows + 1 }).map((_, i) => {
                      const y = i === 0 ? -lift : (ih * i) / rows,
                        u = point(it0, y),
                        v = point(it1, y);
                      return (
                        <Line
                          key={`row-${i}`}
                          points={[u.x, u.y, v.x, v.y]}
                          stroke="#8b6f50"
                          strokeWidth={i === 0 || i === rows ? 4 : 3}
                        />
                      );
                    })}
                    {Array.from({ length: cols + 1 }).map((_, i) => {
                      const t = it0 + ((it1 - it0) * i) / cols,
                        u = point(t, -lift),
                        v = point(t, ih);
                      return (
                        <Line
                          key={`column-${i}`}
                          points={[u.x, u.y, v.x, v.y]}
                          stroke="#8b6f50"
                          strokeWidth={i === 0 || i === cols ? 4 : 3}
                        />
                      );
                    })}
                  </Group>
                );
              }
              if (item.type === "mirror") {
                const oval = Array.from({ length: 28 }, (_, i) => {
                  const angle = (Math.PI * 2 * i) / 28;
                  return point(
                    it0 + (it1 - it0) * (0.5 + Math.cos(angle) * 0.5),
                    ih * (0.5 + Math.sin(angle) * 0.5),
                  );
                }).flatMap((p) => [p.x, p.y]);
                const quarterFrom = item.orientation === "left" ? it1 : it0;
                const quarterDirection = item.orientation === "left" ? -1 : 1;
                const quarter = [
                  point(quarterFrom, ih),
                  point(quarterFrom, 0),
                  ...Array.from({ length: 16 }, (_, i) => {
                    const angle = (Math.PI * 0.5 * i) / 15;
                    return point(
                      quarterFrom +
                        quarterDirection * (it1 - it0) * Math.sin(angle),
                      ih * (1 - Math.cos(angle)),
                    );
                  }),
                ].flatMap((p) => [p.x, p.y]);
                const mirrorPoints =
                  item.variant === "Oval"
                    ? oval
                    : item.variant === "Quarter Oval"
                      ? quarter
                      : [p0.x, p0.y, p1.x, p1.y, q2.x, q2.y, q3.x, q3.y];
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={mirrorPoints}
                      closed
                      fill="rgba(188,218,233,.78)"
                      stroke={itemSelected ? "#4d8dff" : "#829ca9"}
                      strokeWidth={3}
                      shadowColor="#344854"
                      shadowBlur={6}
                      shadowOpacity={0.22}
                    />
                    <Line
                      points={[p0.x + 8, p0.y + 18, p1.x - 8, p1.y + 4]}
                      stroke="rgba(255,255,255,.8)"
                      strokeWidth={3}
                      lineCap="round"
                    />
                  </Group>
                );
              }
              if (item.type === "drawer") {
                const mid0 = point(it0, ih * 0.38),
                  mid1 = point(it1, ih * 0.38);
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={[
                        p0.x,
                        p0.y - lift,
                        p1.x,
                        p1.y - lift,
                        q2.x,
                        q2.y,
                        q3.x,
                        q3.y,
                      ]}
                      closed
                      fill="#d7d1c8"
                      stroke={outline}
                      strokeWidth={2}
                      shadowColor="#322b24"
                      shadowBlur={5}
                      shadowOpacity={0.2}
                    />
                    <Line
                      points={[p0.x, p0.y - lift, p1.x, p1.y - lift]}
                      stroke="#f4efe8"
                      strokeWidth={3}
                    />
                    <Line
                      points={[
                        (mid0.x + mid1.x) / 2 - 12,
                        (mid0.y + mid1.y) / 2,
                        (mid0.x + mid1.x) / 2 + 12,
                        (mid0.y + mid1.y) / 2,
                      ]}
                      stroke="#4f5359"
                      strokeWidth={3}
                      lineCap="round"
                    />
                  </Group>
                );
              }
              if (item.type === "basket")
                return (
                  <Group key={item.id} y={iy} {...drag}>
                    <Line
                      points={[p0.x, p0.y, p1.x, p1.y, q2.x, q2.y, q3.x, q3.y]}
                      closed
                      fill="rgba(195,202,207,.35)"
                      stroke={itemSelected ? "#4d8dff" : "#747d85"}
                      strokeWidth={2}
                    />
                    {[0.25, 0.5, 0.75].map((f) => {
                      const u = point(it0, ih * f),
                        v = point(it1, ih * f);
                      return (
                        <Line
                          key={f}
                          points={[u.x, u.y, v.x, v.y]}
                          stroke="#8c969e"
                          strokeWidth={1.4}
                        />
                      );
                    })}
                  </Group>
                );
              const shoe0 = point(it0, ih * 0.35),
                shoe1 = point(it1, ih * 0.15);
              return (
                <Group key={item.id} y={iy} {...drag}>
                  <Line
                    points={[p0.x, p0.y, p1.x, p1.y, q2.x, q2.y, q3.x, q3.y]}
                    closed
                    fill="#c6a984"
                    stroke={outline}
                    strokeWidth={2}
                  />
                  <Line
                    points={[
                      shoe0.x,
                      shoe0.y,
                      shoe0.x + 18,
                      shoe0.y - 8,
                      shoe0.x + 30,
                      shoe0.y + 2,
                    ]}
                    stroke="#626970"
                    strokeWidth={8}
                    lineCap="round"
                  />
                  <Line
                    points={[
                      shoe1.x - 28,
                      shoe1.y,
                      shoe1.x - 12,
                      shoe1.y - 8,
                      shoe1.x,
                      shoe1.y + 2,
                    ]}
                    stroke="#8b6e55"
                    strokeWidth={8}
                    lineCap="round"
                  />
                </Group>
              );
            })}
          </Group>
        );
      })}
    </Group>
  );
}

export default function WardrobeRenderer({ wardrobe: w, selection }: Props) {
  const select = useEditorStore((s) => s.select);
  const moveWardrobe = useEditorStore((s) => s.moveWardrobe);
  const moveItem = useEditorStore((s) => s.moveItem);
  const resizeDivider = useEditorStore((s) => s.resizeDivider);
  const measurements = useEditorStore((s) => s.measurementsVisible);
  const selected = selection?.wardrobeId === w.id;
  const W = w.width * MM,
    H = w.height * MM;
  const DEPTH_X = Math.max(28, Math.min(58, w.depth * MM * 0.28));
  const DEPTH_Y = -DEPTH_X * 0.62;
  return (
    <Group x={w.x * MM} y={w.y * MM}>
      <>
        {w.shape === "straight" ? (
          <Line
            points={[0, 0, DEPTH_X, DEPTH_Y, W + DEPTH_X, DEPTH_Y, W, 0]}
            closed
            fill="#d9cbb9"
            stroke="#776b5d"
            strokeWidth={1.4}
            shadowColor="#121826"
            shadowBlur={8}
            shadowOpacity={0.12}
          />
        ) : (
          <Line
            points={[0, 0, 18, -18, W - 18, -18, W, 0]}
            closed
            fill="#d9cbb9"
            stroke="#776b5d"
            strokeWidth={1.4}
          />
        )}
      </>
      <>
        {(w.shape === "straight" || w.shape === "left-l") && (
          <Line
            points={[
              W,
              0,
              W + DEPTH_X,
              DEPTH_Y,
              W + DEPTH_X,
              H + DEPTH_Y,
              W,
              H,
            ]}
            closed
            fill="#c7b59e"
            stroke="#776b5d"
            strokeWidth={1.4}
          />
        )}
      </>
      <>
        {(w.shape === "straight" || w.shape === "left-l") && measurements && (
          <Label x={W + DEPTH_X + 7} y={DEPTH_Y / 2 + H * 0.18} rotation={-32}>
            <Tag fill="#303640" cornerRadius={3} />
            <Text
              text={`${Math.round(w.depth)} mm DEEP`}
              fontSize={9}
              padding={4}
              fill="#fff"
            />
          </Label>
        )}
      </>
      {(w.shape === "left-l" || w.shape === "u") && (
        <SideRun w={w} side="left" selection={selection} />
      )}
      {(w.shape === "right-l" || w.shape === "u") && (
        <SideRun w={w} side="right" selection={selection} />
      )}
      <Group
        draggable
        onDragStart={(e) => {
          // Child components have their own drag behavior. Do not let their
          // bubbled drag event turn into a wardrobe drag/selection change.
          if (e.target !== e.currentTarget) return;
          select({ type: "wardrobe", wardrobeId: w.id });
        }}
        onDragEnd={(e) => {
          if (e.target !== e.currentTarget) return;
          moveWardrobe(
            w.id,
            (w.x * MM + e.target.x()) / MM,
            (w.y * MM + e.target.y()) / MM,
          );
          e.target.position({ x: 0, y: 0 });
        }}
      >
        <Rect
          width={W}
          height={H}
          fill="#f9f8f5"
          shadowColor="#121826"
          shadowBlur={selected ? 18 : 10}
          shadowOpacity={0.14}
          shadowOffsetY={8}
          onClick={(e) => {
            e.cancelBubble = true;
            select({ type: "wardrobe", wardrobeId: w.id });
          }}
        />
        <Rect
          width={W}
          height={H}
          stroke={
            selected && selection?.type === "wardrobe" ? "#4d8dff" : "#70747c"
          }
          strokeWidth={selected ? 3 : 1.5}
        />
        <Rect
          x={PANEL}
          y={PANEL}
          width={W - PANEL * 2}
          height={H - PANEL * 2}
          fill="#f4f2ed"
        />
        <Rect
          width={W}
          height={PANEL}
          fill={wood(w.color)}
          stroke="#6d6255"
          strokeWidth={0.7}
        />
        <Rect
          y={H - PANEL}
          width={W}
          height={PANEL}
          fill={wood(w.color)}
          stroke="#6d6255"
          strokeWidth={0.7}
        />
        <Rect
          width={PANEL}
          height={H}
          fill={wood(w.color)}
          stroke="#6d6255"
          strokeWidth={0.7}
        />
        <Rect
          x={W - PANEL}
          width={PANEL}
          height={H}
          fill={wood(w.color)}
          stroke="#6d6255"
          strokeWidth={0.7}
        />

        {w.sections.map((section, si) => {
          const sx = section.x * MM,
            sw = section.width * MM;
          const sectionSelected =
            selection?.type === "section" && selection.sectionId === section.id;
          return (
            <Group key={section.id}>
              <Rect
                x={sx + PANEL}
                y={PANEL}
                width={sw - PANEL * (si === w.sections.length - 1 ? 2 : 1)}
                height={H - PANEL * 2}
                fill={sectionSelected ? "rgba(77,141,255,.08)" : "transparent"}
                onClick={(e) => {
                  e.cancelBubble = true;
                  select({
                    type: "section",
                    wardrobeId: w.id,
                    sectionId: section.id,
                    run: "center",
                  });
                }}
              />
              {si > 0 && (
                <Rect
                  x={sx - PANEL / 2}
                  width={PANEL}
                  height={H}
                  fill={wood(w.color)}
                  stroke="#6d6255"
                  strokeWidth={0.7}
                />
              )}
              {section.items.map((item) => {
                const iy = item.y * MM;
                const itemSelected =
                  selection?.type === "item" && selection.itemId === item.id;
                const onSelect = (e: { cancelBubble: boolean }) => {
                  e.cancelBubble = true;
                  select({
                    type: "item",
                    wardrobeId: w.id,
                    sectionId: section.id,
                    itemId: item.id,
                    run: "center",
                  });
                };
                const clampItem = (node: {
                  x(value: number): void;
                  y(): number;
                  y(value: number): void;
                }) => {
                  node.x(sx);
                  node.y(
                    Math.max(
                      PANEL,
                      Math.min(node.y(), H - item.height * MM - PANEL),
                    ),
                  );
                };
                const drag = {
                  draggable: true,
                  onMouseDown: onSelect,
                  onDragStart: onSelect,
                  onDragMove: (e: {
                    cancelBubble: boolean;
                    target: {
                      x(value: number): void;
                      y(): number;
                      y(value: number): void;
                    };
                  }) => {
                    e.cancelBubble = true;
                    clampItem(e.target);
                  },
                  onDragEnd: (e: {
                    cancelBubble: boolean;
                    target: {
                      x(value: number): void;
                      y(): number;
                      y(value: number): void;
                      position(p: { x: number; y: number }): void;
                    };
                  }) => {
                    e.cancelBubble = true;
                    clampItem(e.target);
                    moveItem(w.id, section.id, item.id, e.target.y() / MM);
                    e.target.position({ x: sx, y: e.target.y() });
                  },
                };
                const innerW = sw - PANEL;
                if (item.type === "shelf")
                  return (
                    <Group key={item.id} x={sx} y={iy} {...drag}>
                      <Rect
                        x={PANEL / 2}
                        width={innerW}
                        height={Math.max(4, (item.thickness ?? 18) * MM)}
                        fill={wood(w.color)}
                        stroke={itemSelected ? "#4d8dff" : "#665d52"}
                        strokeWidth={itemSelected ? 3 : 1}
                        onClick={onSelect}
                      />
                      {itemSelected && (
                        <Circle
                          x={sw - PANEL / 2}
                          y={2}
                          radius={7}
                          fill="#fff"
                          stroke="#4d8dff"
                          strokeWidth={2}
                        />
                      )}
                    </Group>
                  );
                if (item.type === "rail")
                  return (
                    <Group
                      key={item.id}
                      x={sx}
                      y={iy}
                      {...drag}
                      onClick={onSelect}
                    >
                      <Line
                        points={[PANEL * 2, 0, sw - PANEL, 0]}
                        stroke={itemSelected ? "#4d8dff" : "#707780"}
                        strokeWidth={6}
                        lineCap="round"
                      />
                      <Circle x={PANEL * 2} radius={7} fill="#aeb4bc" />
                      <Circle x={sw - PANEL} radius={7} fill="#aeb4bc" />
                      {[0.28, 0.5, 0.72].map((p, i) => {
                        const cx = sw * p;
                        const color = ["#8796aa", "#a78372", "#7e8f79"][i];
                        return (
                          <Group key={p}>
                            <Line
                              points={[
                                cx,
                                -1,
                                cx,
                                13,
                                cx - 20,
                                27,
                                cx + 20,
                                27,
                                cx,
                                13,
                              ]}
                              stroke="#5e6570"
                              strokeWidth={2}
                              lineJoin="round"
                            />
                            <Line
                              points={[
                                cx - 12,
                                27,
                                cx - 28,
                                42,
                                cx - 19,
                                55,
                                cx - 15,
                                48,
                                cx - 15,
                                112,
                                cx + 15,
                                112,
                                cx + 15,
                                48,
                                cx + 19,
                                55,
                                cx + 28,
                                42,
                                cx + 12,
                                27,
                              ]}
                              closed
                              fill={color}
                              stroke="#59616b"
                              strokeWidth={1.5}
                              lineJoin="round"
                            />
                          </Group>
                        );
                      })}
                    </Group>
                  );
                if (item.type === "drawer") {
                  const count = item.drawers ?? 3;
                  const dh = (item.height * MM) / count;
                  return (
                    <Group
                      key={item.id}
                      x={sx}
                      y={iy}
                      {...drag}
                      onClick={onSelect}
                    >
                      {Array.from({ length: count }).map((_, i) => (
                        <Group key={i}>
                          <Rect
                            x={PANEL / 2}
                            y={i * dh}
                            width={innerW}
                            height={dh - 2}
                            fill="#e5e2dc"
                            stroke={itemSelected ? "#4d8dff" : "#74716d"}
                            strokeWidth={itemSelected ? 2 : 1}
                          />
                          <Line
                            points={[
                              sw / 2 - 24,
                              i * dh + dh * 0.32,
                              sw / 2 + 24,
                              i * dh + dh * 0.32,
                            ]}
                            stroke="#595b60"
                            strokeWidth={3}
                            lineCap="round"
                          />
                        </Group>
                      ))}
                    </Group>
                  );
                }
                if (item.type === "cubby") {
                  const rows = Math.max(1, item.rows ?? 2),
                    cols = Math.max(1, item.columns ?? 2);
                  const fullWidth = innerW - PANEL / 2;
                  const cw = item.side === "full" ? fullWidth : fullWidth / 2;
                  const ox =
                    item.side === "right" ? PANEL + fullWidth / 2 : PANEL;
                  const ch = item.height * MM;
                  return (
                    <Group
                      key={item.id}
                      x={sx}
                      y={iy}
                      {...drag}
                      onClick={onSelect}
                    >
                      <Rect
                        x={ox}
                        width={cw}
                        height={ch}
                        fill="#f1eee8"
                        stroke={itemSelected ? "#4d8dff" : "#846f56"}
                        strokeWidth={itemSelected ? 3 : 2}
                      />
                      {Array.from({ length: cols - 1 }).map((_, i) => (
                        <Line
                          key={`c${i}`}
                          points={[
                            ox + (cw * (i + 1)) / cols,
                            0,
                            ox + (cw * (i + 1)) / cols,
                            ch,
                          ]}
                          stroke="#9c8060"
                          strokeWidth={3}
                        />
                      ))}
                      {Array.from({ length: rows - 1 }).map((_, i) => (
                        <Line
                          key={`r${i}`}
                          points={[
                            ox,
                            (ch * (i + 1)) / rows,
                            ox + cw,
                            (ch * (i + 1)) / rows,
                          ]}
                          stroke="#9c8060"
                          strokeWidth={3}
                        />
                      ))}
                    </Group>
                  );
                }
                if (item.type === "mirror") {
                  const availableWidth = innerW - PANEL;
                  const mw = Math.min(availableWidth, (item.width ?? 500) * MM);
                  const mh = item.height * MM;
                  const mx =
                    item.side === "right"
                      ? PANEL + availableWidth - mw
                      : item.side === "left"
                        ? PANEL
                        : PANEL + (availableWidth - mw) / 2;
                  return (
                    <Group
                      key={item.id}
                      x={sx}
                      y={iy}
                      {...drag}
                      onClick={onSelect}
                    >
                      {item.variant === "Oval" ? (
                        <Ellipse
                          x={mx + mw / 2}
                          y={mh / 2}
                          radiusX={mw / 2}
                          radiusY={mh / 2}
                          fill="rgba(188,218,233,.78)"
                          stroke={itemSelected ? "#4d8dff" : "#829ca9"}
                          strokeWidth={3}
                          shadowColor="#344854"
                          shadowBlur={7}
                          shadowOpacity={0.24}
                        />
                      ) : item.variant === "Quarter Oval" ? (
                        <Wedge
                          x={item.orientation === "left" ? mx + mw : mx}
                          y={mh}
                          radius={mh}
                          angle={90}
                          rotation={-90}
                          scaleX={
                            (item.orientation === "left" ? -1 : 1) * (mw / mh)
                          }
                          fill="rgba(188,218,233,.78)"
                          stroke={itemSelected ? "#4d8dff" : "#829ca9"}
                          strokeWidth={3}
                          shadowColor="#344854"
                          shadowBlur={7}
                          shadowOpacity={0.24}
                        />
                      ) : (
                        <Rect
                          x={mx}
                          width={mw}
                          height={mh}
                          fill="rgba(188,218,233,.78)"
                          stroke={itemSelected ? "#4d8dff" : "#829ca9"}
                          strokeWidth={3}
                          cornerRadius={3}
                          shadowColor="#344854"
                          shadowBlur={7}
                          shadowOpacity={0.24}
                        />
                      )}
                      <Line
                        points={[mx + 12, 24, mx + mw * 0.55, 8]}
                        stroke="rgba(255,255,255,.85)"
                        strokeWidth={4}
                        lineCap="round"
                      />
                      <Line
                        points={[
                          mx + mw * 0.64,
                          mh - 10,
                          mx + mw - 10,
                          mh - 26,
                        ]}
                        stroke="rgba(255,255,255,.46)"
                        strokeWidth={2}
                        lineCap="round"
                      />
                    </Group>
                  );
                }
                if (item.type === "led")
                  return (
                    <Group
                      key={item.id}
                      x={sx}
                      y={iy}
                      {...drag}
                      onClick={onSelect}
                    >
                      <Rect
                        x={PANEL}
                        width={innerW - PANEL / 2}
                        height={5}
                        fill="#ffe591"
                        shadowColor="#ffd750"
                        shadowBlur={14}
                        shadowOpacity={0.9}
                      />
                    </Group>
                  );
                return (
                  <Group
                    key={item.id}
                    x={sx}
                    y={iy}
                    {...drag}
                    onClick={onSelect}
                  >
                    <Rect
                      x={PANEL}
                      width={innerW - PANEL / 2}
                      height={item.height * MM}
                      fill={item.type === "basket" ? "#d5d8dc" : "#bca185"}
                      stroke={itemSelected ? "#4d8dff" : "#777"}
                      strokeWidth={itemSelected ? 3 : 1}
                      cornerRadius={3}
                    />
                    {item.type === "basket" &&
                      [8, 18, 28, 38].map((n) => (
                        <Line
                          key={n}
                          points={[n, 5, n, item.height * MM - 5]}
                          stroke="#8b9097"
                        />
                      ))}
                  </Group>
                );
              })}
              {si < w.sections.length - 1 && (
                <Group
                  x={(section.x + section.width) * MM}
                  onMouseDown={(e) => {
                    e.cancelBubble = true;
                  }}
                  onMouseEnter={(e) => {
                    document.body.style.cursor = "col-resize";
                    e.cancelBubble = true;
                  }}
                  onMouseLeave={() => {
                    document.body.style.cursor = "default";
                  }}
                  draggable
                  onDragMove={(e) => {
                    e.cancelBubble = true;
                    e.target.y(0);
                    e.target.x(
                      Math.max(
                        (section.x + 300) * MM,
                        Math.min(
                          e.target.x(),
                          (w.sections[si + 1].x +
                            w.sections[si + 1].width -
                            300) *
                            MM,
                        ),
                      ),
                    );
                  }}
                  onDragEnd={(e) => {
                    e.cancelBubble = true;
                    e.target.y(0);
                    resizeDivider(w.id, si, e.target.x() / MM);
                    e.target.x((section.x + section.width) * MM);
                  }}
                >
                  <Rect x={-10} width={20} height={H} fill="transparent" />
                  <Circle
                    y={H / 2}
                    radius={10}
                    fill="#fff"
                    stroke="#4d8dff"
                    strokeWidth={2}
                  />
                  <Line
                    points={[
                      -3,
                      H / 2 - 4,
                      -3,
                      H / 2 + 4,
                      3,
                      H / 2 - 4,
                      3,
                      H / 2 + 4,
                    ]}
                    stroke="#4d8dff"
                    strokeWidth={1}
                  />
                </Group>
              )}
            </Group>
          );
        })}
        {w.doors !== "Open" && (
          <Group listening={false}>
            <Rect
              x={PANEL}
              y={PANEL}
              width={W - PANEL * 2}
              height={H - PANEL * 2}
              fill={w.doors === "Mirror" ? "rgba(225,235,241,.76)" : w.color}
              opacity={w.doors === "Mirror" ? 1 : 0.82}
              stroke="#646b74"
              strokeWidth={1.5}
            />
            {w.doors === "Sliding" && (
              <>
                <Line
                  points={[W / 2 - 10, PANEL, W / 2 - 10, H - PANEL]}
                  stroke="#646b74"
                  strokeWidth={2}
                />
                <Line
                  points={[W / 2 + 10, PANEL, W / 2 + 10, H - PANEL]}
                  stroke="#9aa0a8"
                  strokeWidth={2}
                />
              </>
            )}
            {w.doors === "Hinged" && (
              <>
                {w.sections.slice(1).map((section) => (
                  <Line
                    key={section.id}
                    points={[section.x * MM, PANEL, section.x * MM, H - PANEL]}
                    stroke="#646b74"
                    strokeWidth={1.5}
                  />
                ))}
              </>
            )}
            {w.doors === "Mirror" &&
              (w.mirrorShape ?? "Rectangular") === "Rectangular" && (
                <Rect
                  x={W * 0.18}
                  y={H * 0.09}
                  width={W * 0.64}
                  height={H * 0.82}
                  fill="rgba(192,215,228,.72)"
                  stroke="#8ea5b1"
                  strokeWidth={4}
                  cornerRadius={3}
                />
              )}
            {w.doors === "Mirror" && w.mirrorShape === "Oval" && (
              <Ellipse
                x={W / 2}
                y={H / 2}
                radiusX={W * 0.31}
                radiusY={H * 0.41}
                fill="rgba(192,215,228,.72)"
                stroke="#8ea5b1"
                strokeWidth={4}
              />
            )}
            {w.doors !== "Mirror" && (
              <Line
                points={[W / 2 - 18, H / 2, W / 2 + 18, H / 2]}
                stroke="#4f5359"
                strokeWidth={4}
                lineCap="round"
              />
            )}
          </Group>
        )}
      </Group>
      <Label x={6} y={H + 12}>
        <Tag fill="#303640" cornerRadius={3} />
        <Text
          text={
            w.shape === "straight"
              ? "STRAIGHT"
              : w.shape === "u"
                ? "U SHAPE"
                : w.shape === "left-l"
                  ? "L SHAPE · LEFT"
                  : "L SHAPE · RIGHT"
          }
          fontSize={10}
          padding={5}
          fill="#fff"
          letterSpacing={0.7}
        />
      </Label>
      {measurements && (
        <>
          <Line points={[0, -28, W, -28]} stroke="#76808f" strokeWidth={1} />
          <Line points={[0, -36, 0, -20, W, -36, W, -20]} stroke="#76808f" />
          <Label x={W / 2 - 34} y={-43}>
            <Tag fill="#eef1f5" cornerRadius={3} />
            <Text
              text={`${Math.round(w.width)} mm`}
              fontSize={13}
              padding={5}
              fill="#3f4650"
            />
          </Label>
          <Line points={[W + 28, 0, W + 28, H]} stroke="#76808f" />
          <Line
            points={[W + 20, 0, W + 36, 0, W + 20, H, W + 36, H]}
            stroke="#76808f"
          />
          <Label x={W + 12} y={H / 2 + 35} rotation={-90}>
            <Tag fill="#eef1f5" cornerRadius={3} />
            <Text
              text={`${Math.round(w.height)} mm`}
              fontSize={13}
              padding={5}
              fill="#3f4650"
            />
          </Label>
        </>
      )}
    </Group>
  );
}
