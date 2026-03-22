import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const rootEl = document.getElementById("root")!;
const root = createRoot(rootEl);
root.render(<App />);

// PERF: Double rAF ensures we dismiss the loader only after the browser
// has committed the first React paint to screen (2 frames = ~33 ms).
// This avoids a flash where the app is mounted but not yet painted.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    const loader = document.getElementById("page-loader");
    if (loader) {
      loader.classList.add("loaded");
      // PERF: Remove from DOM after transition completes so it doesn't
      // consume memory or block hit-testing
      loader.addEventListener("transitionend", () => loader.remove(), { once: true });
    }
  });
});
