function getTabs() {
  return Array.from(document.querySelectorAll('[role="tab"]'));
}

function getPanels() {
  return Array.from(document.querySelectorAll('[role="tabpanel"]'));
}

function activateTab(nextTab, options = {}) {
  const { moveFocus = true } = options;
  const tabs = getTabs();
  const panels = getPanels();

  tabs.forEach((tab) => {
    const isActive = tab === nextTab;
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    tab.classList.toggle("is-active", isActive);
  });

  panels.forEach((panel) => {
    const isMatch = panel.id === nextTab.getAttribute("aria-controls");
    panel.hidden = !isMatch;
  });

  if (moveFocus) {
    nextTab.focus();
  }

  document.dispatchEvent(
    new CustomEvent("lesson:tabchange", {
      detail: {
        tabId: nextTab.id,
        panelId: nextTab.getAttribute("aria-controls")
      }
    })
  );
}

function onTabClick(event) {
  const tab = event.currentTarget;
  activateTab(tab, { moveFocus: false });
}

function onTabKeydown(event) {
  const tabs = getTabs();
  const currentIndex = tabs.indexOf(event.currentTarget);
  let targetIndex = null;

  if (event.key === "ArrowRight") {
    targetIndex = (currentIndex + 1) % tabs.length;
  } else if (event.key === "ArrowLeft") {
    targetIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  } else if (event.key === "Home") {
    targetIndex = 0;
  } else if (event.key === "End") {
    targetIndex = tabs.length - 1;
  }

  if (targetIndex === null) {
    return;
  }

  event.preventDefault();
  activateTab(tabs[targetIndex]);
}

export function initTabs() {
  const tabs = getTabs();

  tabs.forEach((tab) => {
    tab.addEventListener("click", onTabClick);
    tab.addEventListener("keydown", onTabKeydown);
  });
}

export function activateTabByPanelId(panelId) {
  const tab = getTabs().find((item) => item.getAttribute("aria-controls") === panelId);
  if (tab) {
    activateTab(tab);
  }
}
