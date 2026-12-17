/**
 * JerebuWatch MY entry point — tactical mode switcher & module bootstrap.
 */

import { initGeoRadarView } from "./georadar-ui.js?v=2";
import { initReportView } from "./report-ui.js?v=2";
import { initHazeSQLTab } from "./sql-ui.js?v=2";

function createModeSwitcher() {
  const buttons = document.querySelectorAll(".mode-btn");
  const views = document.querySelectorAll(".tab-view");

  function switchTab(target) {
    buttons.forEach((b) => {
      const active = b.dataset.tab === target;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    views.forEach((v) => {
      v.classList.toggle("active", v.id === `tab-${target}`);
    });
  }

  buttons.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  return { switchTab };
}

document.addEventListener("DOMContentLoaded", () => {
  const { switchTab } = createModeSwitcher();
  initGeoRadarView({ switchTab });
  initReportView();
  initHazeSQLTab();
});
