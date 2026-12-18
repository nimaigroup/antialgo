import { initScrollTrifecta } from "./scroll-trifecta.js";
import { initAudioPlayers } from "./audio-players.js";
import { initNimaiCirc } from "./nimai-circ.js";

const SECTIONS = [
    { id: "sec-abstract-premise", label: "Abstract & Executive Premise", shortLabel: "Abstract & Premise" },
    {
        id: "sec-philosophical-musicological",
        label: "Philosophical & Musicological Foundations",
        shortLabel: "Philosophy & Foundations"
    },
    {
        id: "sec-album-experiment-frontier",
        label: "The Album, The Experiment, and the Frontier Challenge",
        shortLabel: "Album, Experiment, Frontier"
    },
    {
        id: "sec-theoretical-analysis",
        label: "Theoretical Analysis — The Improvisational Alignment Gap",
        shortLabel: "Improvisational Alignment Gap"
    },
    {
        id: "sec-conclusion-future",
        label: "Conclusion & Future Directions",
        shortLabel: "Conclusion & Future"
    },
    {
        id: "sec-about-creator",
        label: "About the Creator",
        shortLabel: "About the Creator"
    }
];

const progressHairline = document.querySelector("[data-progress-hairline]");
const progressFill = document.querySelector("[data-progress-fill]");
const readingPaper = document.querySelector("[data-reading-paper]");

function updateScrollHairline() {
    if (!progressFill) return;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;

    if (progressHairline && readingPaper) {
        const paperRect = readingPaper.getBoundingClientRect();
        const inWhiteSection = paperRect.top <= window.innerHeight * 0.35;
        progressHairline.classList.toggle("is-reading", inWhiteSection);
    }
}

function getSecondEpigraphScrollTarget(targetEl, centerOffsetPx = 0) {
    const rect = targetEl.getBoundingClientRect();
    const viewportH = window.innerHeight || document.documentElement.clientHeight || 900;
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - viewportH);
    const elementCenterDocY = window.scrollY + rect.top + rect.height * 0.5;
    const desiredScrollY = elementCenterDocY - viewportH * 0.5 + centerOffsetPx;
    return Math.min(maxScroll, Math.max(0, desiredScrollY));
}

document.addEventListener("DOMContentLoaded", () => {
    initScrollTrifecta({
        stageSelector: "[data-trifecta-stage]",
        wordmarkSelector: "[data-trifecta-wordmark]",
        iaSelector: "[data-trifecta-ia]",
        secondEpigraphSelector: "[data-second-epigraph]",
        minWatermarkOpacity: 0.03,
        maxWatermarkOpacity: 0.06
    });
    initAudioPlayers();
    const circ = initNimaiCirc({
        rootSelector: "#nimaiCircRoot",
        sections: SECTIONS,
        homeHref: "#top",
        homeLabel: "Home",
        pdfHref: "assets/docs/antialgo-scientific-white-paper.pdf",
        prosePdfHref: "assets/docs/antialgo-prose-white-paper.pdf"
    });

    const scrollCue = document.querySelector(".aa-scroll-cue");
    const secondEpigraph = document.querySelector("[data-second-epigraph]");
    if (scrollCue && secondEpigraph) {
        scrollCue.addEventListener("click", (event) => {
            event.preventDefault();
            const prefersReducedMotion =
                window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const top = getSecondEpigraphScrollTarget(secondEpigraph, -16);
            window.scrollTo({
                top,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });
    }

    let lastSectionId = "";
    function syncActiveSection() {
        const midY = window.innerHeight * 0.45;
        for (const sec of SECTIONS) {
            const el = document.getElementById(sec.id);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            if (rect.top <= midY && rect.bottom >= 80) {
                if (sec.id !== lastSectionId) {
                    lastSectionId = sec.id;
                    circ.setActiveSection(sec);
                }
                break;
            }
        }
    }

    window.addEventListener("scroll", updateScrollHairline, { passive: true });
    window.addEventListener("scroll", syncActiveSection, { passive: true });
    window.addEventListener("resize", updateScrollHairline, { passive: true });
    updateScrollHairline();
    syncActiveSection();
});
