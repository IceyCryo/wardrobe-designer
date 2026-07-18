import { Line } from "react-konva";

interface GridProps {
  width: number;
  height: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
}

const GRID_SIZE = 50;

export default function Grid({
  width,
  height,
  cameraX,
  cameraY,
  zoom,
}: GridProps) {

  const lines = [];

  const worldLeft = -cameraX / zoom;
  const worldTop = -cameraY / zoom;

  const worldRight = worldLeft + width / zoom;
  const worldBottom = worldTop + height / zoom;

  const startX =
    Math.floor(worldLeft / GRID_SIZE) * GRID_SIZE;

  const endX =
    Math.ceil(worldRight / GRID_SIZE) * GRID_SIZE;

  const startY =
    Math.floor(worldTop / GRID_SIZE) * GRID_SIZE;

  const endY =
    Math.ceil(worldBottom / GRID_SIZE) * GRID_SIZE;

  for (let x = startX; x <= endX; x += GRID_SIZE) {
    lines.push(
      <Line
        key={`v-${x}`}
        points={[x, startY, x, endY]}
        stroke="#d4d4d4"
        strokeWidth={1 / zoom}
      />
    );
  }

  for (let y = startY; y <= endY; y += GRID_SIZE) {
    lines.push(
      <Line
        key={`h-${y}`}
        points={[startX, y, endX, y]}
        stroke="#d4d4d4"
        strokeWidth={1 / zoom}
      />
    );
  }

  return <>{lines}</>;
}
