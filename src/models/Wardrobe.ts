import type { Section } from "./Section";

export type WardrobeShape = "straight" | "left-l" | "right-l" | "u";
export type Material = "Natural Oak" | "Walnut" | "White" | "Graphite";
export type DoorType = "Open" | "Hinged" | "Sliding" | "Mirror";
export type MirrorShape = "Rectangular" | "Oval";
export type WardrobeRun = "center" | "left" | "right";

export interface Wardrobe {
  id: string;
  type: "wardrobe";
  name: string;
  shape: WardrobeShape;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  leftRunWidth: number;
  rightRunWidth: number;
  material: Material;
  color: string;
  doors: DoorType;
  mirrorShape: MirrorShape;
  sections: Section[];
  sideSections: {
    left: Section[];
    right: Section[];
  };
}
