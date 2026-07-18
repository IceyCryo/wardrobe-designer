import type { Item } from "./Item";

export interface Section {
  id: string;

  x: number;

  width: number;

  items: Item[];
}
