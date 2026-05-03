import { initTabs } from "./tabs.js";
import { initContentLoader } from "./content-loader.js";

function initApp() {
  initTabs();
  initContentLoader();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp, { once: true });
} else {
  initApp();
}
