// المعرض: every step type drawn from its fixture, one under the other. For people (see a type before using it in a
// lesson) and for Playwright (tests/e2e/layout.spec.ts checks nothing overflows at phone, tablet and desktop widths).
import { createRoot } from "react-dom/client";
import "../../styles/tokens.css";
import "../../styles/base.css";
import { Gallery } from "./Gallery";

const root = document.getElementById("app");
if (root) createRoot(root).render(<Gallery />);
