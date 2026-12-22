// Starts a page: builds the services once, then draws the page inside the shared frame.
import { render, type ComponentType } from "preact";
import "../../styles/tokens.css";
import "../../styles/base.css";
import { createServices } from "@services/app";
import { Frame } from "./Frame";

export function mount(Page: ComponentType): void {
  const root = document.getElementById("app");
  if (root) render(<Frame services={createServices(__BUILD__)}><Page /></Frame>, root);
}

/** a value from the address, like ?id=hp-01 */
export const param = (name: string): string | null => new URLSearchParams(location.search).get(name);
