export type ItemType =
  | "shelf"
  | "drawer"
  | "rail"
  | "basket"
  | "shoe-rack"
  | "led"
  | "cubby"
  | "mirror";

export interface Item {
  id: string;
  type: ItemType;
  y: number;
  height: number;
  thickness?: number;
  drawers?: number;
  variant?: string;
  rows?: number;
  columns?: number;
  side?: "left" | "center" | "right" | "full";
  width?: number;
  depth?: number;
  orientation?: "left" | "right";
}
