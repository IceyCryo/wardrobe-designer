import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Group, Text } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import Grid from "./renderers/Grid";
import WardrobeRenderer from "./renderers/WardrobeRenderer";
import { useWindowSize } from "../hooks/useWindowSize";
import { useEditorStore } from "../store/editorStore";

export default function CanvasView() {
  const size = useWindowSize(); const container = useRef<HTMLDivElement>(null); const [bounds, setBounds] = useState({ width: size.width - 560, height: size.height - 96 }); const [space, setSpace] = useState(false); const [panning, setPanning] = useState(false); const panStart = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  const s = useEditorStore();
  useEffect(() => { const update = () => container.current && setBounds({ width: container.current.clientWidth, height: container.current.clientHeight }); update(); const ro = new ResizeObserver(update); if (container.current) ro.observe(container.current); return () => ro.disconnect(); }, [size]);
  useEffect(() => { const down = (e: KeyboardEvent) => { if (e.code === "Space" && !e.repeat) { e.preventDefault(); setSpace(true); } if ((e.key === "Delete" || e.key === "Backspace") && !(e.target instanceof HTMLInputElement)) s.deleteSelection(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) s.redo(); else s.undo(); } }; const up = (e: KeyboardEvent) => { if (e.code === "Space") setSpace(false); }; window.addEventListener("keydown", down); window.addEventListener("keyup", up); return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); }; });
  const wheel = (e: KonvaEventObject<WheelEvent>) => { e.evt.preventDefault(); const stage = e.target.getStage(); const pointer = stage?.getPointerPosition(); if (!pointer) return; const old = s.zoom; const next = Math.max(.12, Math.min(2.5, old * (e.evt.deltaY < 0 ? 1.08 : .92))); const mouse = { x: (pointer.x-s.cameraX)/old, y: (pointer.y-s.cameraY)/old }; s.setZoom(next); s.setCamera(pointer.x-mouse.x*next,pointer.y-mouse.y*next); };
  const startPan = (e: KonvaEventObject<MouseEvent>) => { const stage = e.target.getStage(); if (e.evt.button === 1 || space) { const p = stage?.getPointerPosition(); if (p) { setPanning(true); panStart.current={x:p.x,y:p.y,cx:s.cameraX,cy:s.cameraY}; } } else if (e.target === stage) s.clearSelection(); };
  const movePan = (e: KonvaEventObject<MouseEvent>) => { if (!panning) return; const p=e.target.getStage()?.getPointerPosition(); if(p) s.setCamera(panStart.current.cx+p.x-panStart.current.x,panStart.current.cy+p.y-panStart.current.y); };
  return <div ref={container} className={`canvas-shell ${panning ? "is-panning" : space ? "can-pan" : ""}`}><Stage width={bounds.width} height={bounds.height} onWheel={wheel} onMouseDown={startPan} onMouseMove={movePan} onMouseUp={()=>setPanning(false)} onMouseLeave={()=>setPanning(false)}><Layer><Group x={s.cameraX} y={s.cameraY} scaleX={s.zoom} scaleY={s.zoom}>{s.gridVisible && <Grid width={bounds.width/s.zoom+1000} height={bounds.height/s.zoom+1000} cameraX={s.cameraX} cameraY={s.cameraY} zoom={s.zoom}/>}<>{s.wardrobes.map((w)=><WardrobeRenderer key={w.id} wardrobe={w} selection={s.selection}/>)}</></Group><Text text="FRONT ELEVATION" x={24} y={24} fontSize={11} fill="#8b929e" fontStyle="bold" letterSpacing={1.5}/></Layer></Stage><div className="canvas-help">Space + drag to pan · Scroll to zoom</div></div>;
}
