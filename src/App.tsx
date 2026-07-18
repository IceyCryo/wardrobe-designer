import { useEffect } from "react";
import Toolbar from "./components/Toolbar";
import Sidebar from "./components/Sidebar";
import CanvasView from "./components/CanvasView";
import Inspector from "./components/Inspector";
import StatusBar from "./components/StatusBar";
import { useEditorStore } from "./store/editorStore";

export default function App() {
  useEffect(() => {
    useEditorStore.getState().load();
    let autosaveTimer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useEditorStore.subscribe((state, previous) => {
      if (state.wardrobes === previous.wardrobes) return;
      clearTimeout(autosaveTimer);
      autosaveTimer = setTimeout(() => useEditorStore.getState().save(), 900);
    });
    return () => {
      clearTimeout(autosaveTimer);
      unsubscribe();
    };
  }, []);
  return (
    <div className="app-shell">
      <Toolbar />
      <main>
        <Sidebar />
        <CanvasView />
        <Inspector />
      </main>
      <StatusBar />
    </div>
  );
}
