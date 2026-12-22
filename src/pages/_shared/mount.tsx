// Starts a page: builds the services once, then draws the page inside the shared frame.
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "../../styles/tokens.css";
import "../../styles/base.css";
import { createServices } from "@services/app";
import { Frame } from "./Frame";

export function mount(Page: ComponentType): void {
  const root = document.getElementById("app");
  if (root) createRoot(root).render(<Frame services={createServices(__BUILD__)}><Page /></Frame>);
}

/** a value from the address, like ?id=hp-01 */
export const param = (name: string): string | null => new URLSearchParams(location.search).get(name);
