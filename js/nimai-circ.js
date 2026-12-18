export const CIRC_DEFAULTS = {
  rootSelector: "#nimaiCircRoot",
  sections: [],
  homeHref: "#top",
  homeLabel: "Home",
  pdfHref: "assets/docs/antialgo-scientific-white-paper.pdf",
  prosePdfHref: "assets/docs/antialgo-prose-white-paper.pdf",
  blinkMinMs: 9000,
  blinkMaxMs: 17000,
  flattenDurationMs: 150,
  pillHoldMs: 4000,
  closeTransitionMs: 920,
  revealThresholdPx: 60
};

export function initNimaiCirc(options = {}) {
  const cfg = { ...CIRC_DEFAULTS, ...options };
  const host = typeof cfg.rootSelector === "string"
    ? document.querySelector(cfg.rootSelector)
    : cfg.rootSelector;

  if (!host) {
    return { setActiveSection: () => {}, setVisible: () => {}, destroy: () => {} };
  }

  host.innerHTML = `
    <div class="nimai-circ-wrap" data-nimai-circ>
      <div class="nimai-circ__drawer" data-circ-drawer hidden>
        <ul class="nimai-circ__nav-list">
          <li><a class="nimai-circ__nav-link" href="${cfg.homeHref}">${cfg.homeLabel}</a></li>
          ${cfg.sections
            .map(
              (sec) =>
                `<li><a class="nimai-circ__nav-link" href="#${sec.id}">${sec.shortLabel || sec.label}</a></li>`
            )
            .join("")}
          <li class="nimai-circ__divider" aria-hidden="true"></li>
          <li><a class="nimai-circ__nav-link" href="${cfg.pdfHref}" download>Scientific White Paper (PDF)</a></li>
          <li><a class="nimai-circ__nav-link" href="${cfg.prosePdfHref}" download>Prose White Paper (PDF)</a></li>
        </ul>
      </div>
      <button
        type="button"
        class="nimai-circ-trigger"
        data-circ-trigger
        data-circ-state="idle"
        aria-expanded="false"
        aria-label="Open section navigation"
      >
        <span class="nimai-circ__dot" data-circ-dot aria-hidden="true"></span>
        <span class="nimai-circ__label" data-circ-label></span>
      </button>
    </div>
  `;

  const wrap = host.querySelector("[data-nimai-circ]");
  const trigger = host.querySelector("[data-circ-trigger]");
  const labelEl = host.querySelector("[data-circ-label]");
  const drawer = host.querySelector("[data-circ-drawer]");

  let menuOpen = false;
  let visible = false;
  let hasSectionHeader = false;
  let pillTimer = null;
  let clearLabelTimer = null;
  let blinkTimer = null;
  let blinkResetTimer = null;
  let destroyed = false;

  const reducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function applyMorphState() {
    const showWords = menuOpen || hasSectionHeader;
    const dotMorphsToHeader = hasSectionHeader && !menuOpen;
    trigger.classList.toggle("is-morphed", showWords);
    trigger.classList.toggle("is-header-morph", dotMorphsToHeader);

    if (menuOpen) {
      trigger.dataset.circState = "menu";
    } else if (hasSectionHeader) {
      trigger.dataset.circState = "section";
    } else {
      trigger.dataset.circState = "idle";
    }
  }

  function setMenuState(open) {
    menuOpen = Boolean(open);
    drawer.hidden = !menuOpen;
    drawer.classList.toggle("is-open", menuOpen);
    trigger.setAttribute("aria-expanded", String(menuOpen));
    applyMorphState();
  }

  function setVisible(nextVisible) {
    visible = Boolean(nextVisible);
    if (wrap) {
      wrap.classList.toggle("is-visible", visible);
    }
    if (!visible && menuOpen) {
      setMenuState(false);
    }
  }

  function syncScrollVisibility() {
    const shouldShow = (window.scrollY || window.pageYOffset || 0) > cfg.revealThresholdPx;
    if (shouldShow !== visible) {
      setVisible(shouldShow);
    }
  }

  function morphToSectionHeader(text) {
    if (!text) return;
    if (clearLabelTimer) clearTimeout(clearLabelTimer);
    labelEl.textContent = text;
    hasSectionHeader = true;
    applyMorphState();

    if (pillTimer) clearTimeout(pillTimer);
    pillTimer = setTimeout(() => {
      if (!destroyed) {
        hasSectionHeader = false;
        applyMorphState();
        clearLabelTimer = setTimeout(() => {
          if (!destroyed && !hasSectionHeader) {
            labelEl.textContent = "";
          }
        }, cfg.closeTransitionMs);
      }
    }, cfg.pillHoldMs);
  }

  function scheduleSubtleFlattenBlink() {
    if (destroyed) return;
    const delay =
      cfg.blinkMinMs + Math.random() * Math.max(500, cfg.blinkMaxMs - cfg.blinkMinMs);
    blinkTimer = setTimeout(() => {
      if (destroyed) return;
      if (!reducedMotion() && trigger && visible && !menuOpen && !hasSectionHeader) {
        trigger.classList.add("is-flattening");
        blinkResetTimer = setTimeout(() => {
          if (!destroyed && trigger) {
            trigger.classList.remove("is-flattening");
          }
        }, cfg.flattenDurationMs);
      }
      scheduleSubtleFlattenBlink();
    }, delay);
  }

  function onTriggerClick(event) {
    event.stopPropagation();
    setMenuState(!menuOpen);
  }

  function onLinkClick() {
    setMenuState(false);
  }

  function onDocumentPointerDown(event) {
    if (!menuOpen) return;
    if (!wrap.contains(event.target)) {
      setMenuState(false);
    }
  }

  trigger.addEventListener("click", onTriggerClick);
  drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", onLinkClick));
  document.addEventListener("pointerdown", onDocumentPointerDown);
  window.addEventListener("scroll", syncScrollVisibility, { passive: true });
  syncScrollVisibility();
  scheduleSubtleFlattenBlink();

  return {
    setActiveSection(section) {
      if (!section) return;
      morphToSectionHeader(section.shortLabel || section.label || "");
    },
    setVisible,
    destroy() {
      destroyed = true;
      if (pillTimer) clearTimeout(pillTimer);
      if (clearLabelTimer) clearTimeout(clearLabelTimer);
      if (blinkTimer) clearTimeout(blinkTimer);
      if (blinkResetTimer) clearTimeout(blinkResetTimer);
      trigger.removeEventListener("click", onTriggerClick);
      drawer.querySelectorAll("a").forEach((a) => a.removeEventListener("click", onLinkClick));
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      window.removeEventListener("scroll", syncScrollVisibility);
    }
  };
}
