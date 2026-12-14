export function initScrollTrifecta({
  stageSelector = "[data-trifecta-stage]",
  wordmarkSelector = "[data-trifecta-wordmark]",
  iaSelector = "[data-trifecta-ia]",
  prefixSelector = ".aa-wordmark-prefix",
  suffixSelector = ".aa-wordmark-suffix",
  secondEpigraphSelector = "[data-second-epigraph]",
  minWatermarkOpacity = 0.03,
  maxWatermarkOpacity = 0.06
} = {}) {
  const stage = document.querySelector(stageSelector);
  const wordmark = document.querySelector(wordmarkSelector);
  const iaEl = document.querySelector(iaSelector);
  const prefixEl = document.querySelector(prefixSelector);
  const suffixEl = document.querySelector(suffixSelector);
  const secondEpigraph = document.querySelector(secondEpigraphSelector);

  if (!stage || !wordmark || !iaEl || !secondEpigraph) {
    return { update: () => {}, destroy: () => {} };
  }

  let rafId = null;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function computeAndApply() {
    rafId = null;

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const viewportH = window.innerHeight || document.documentElement.clientHeight || 900;
    const viewportW = window.innerWidth || document.documentElement.clientWidth || 1200;
    const epigraphRect = secondEpigraph.getBoundingClientRect();

    // Preserves exact convergence timing when second epigraph centers in the viewport
    const epigraphCenterY = epigraphRect.top + epigraphRect.height * 0.5;
    const startY = viewportH * 1.25;
    const endY = viewportH * 0.48;
    const p = clamp01((startY - epigraphCenterY) / Math.max(1, startY - endY));
    const eased = easeInOut(p);

    // ~2x zoom scale compared to earlier baseline, with mobile IA spanning roughly screen width
    const iaRect = iaEl.getBoundingClientRect();
    const currentScale = Number(wordmark.dataset.currentScale || 1) || 1;
    const baseIaWidth = Math.max(24, iaRect.width / currentScale);
    const mobileWidthScale = (viewportW * 0.86) / baseIaWidth;
    const targetScale = viewportW < 768
      ? Math.max(4.5, Math.min(8.5, mobileWidthScale))
      : 3.0;

    if (reducedMotion) {
      const staticOpacity = p > 0.1 ? lerp(minWatermarkOpacity, maxWatermarkOpacity, 0.5) : 0;
      wordmark.style.opacity = staticOpacity.toFixed(4);
      wordmark.style.transform = `translate3d(-50%, -50%, 0) scale(${targetScale.toFixed(4)})`;
      wordmark.dataset.currentScale = targetScale.toFixed(4);
      if (prefixEl) prefixEl.style.opacity = p > 0.35 ? "0" : "1";
      if (suffixEl) suffixEl.style.opacity = p > 0.35 ? "0" : "1";
      return;
    }

    const iaCenterX = iaRect.left + iaRect.width * 0.5;
    const offsetX = (viewportW * 0.5 - iaCenterX) * eased;
    const offsetY = lerp(viewportH * 0.24, 0, eased);
    const scale = lerp(0.95, targetScale, eased);

    const flankOpacity = 1 - clamp01((p - 0.1) / 0.45);
    const enterRamp = clamp01(p / 0.32);
    const settledTarget = lerp(maxWatermarkOpacity, minWatermarkOpacity, eased);
    const watermarkOpacity = enterRamp * lerp(0.22, settledTarget, eased);

    wordmark.style.opacity = watermarkOpacity.toFixed(4);
    wordmark.style.transform = `translate3d(calc(-50% + ${Math.round(offsetX)}px), calc(-50% + ${Math.round(offsetY)}px), 0) scale(${scale.toFixed(4)})`;
    wordmark.dataset.currentScale = scale.toFixed(4);

    if (prefixEl) prefixEl.style.opacity = flankOpacity.toFixed(4);
    if (suffixEl) suffixEl.style.opacity = flankOpacity.toFixed(4);
  }

  function scheduleUpdate() {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(computeAndApply);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  computeAndApply();

  return {
    update: scheduleUpdate,
    destroy() {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };
}
