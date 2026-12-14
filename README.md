# AntiAlgo.com Revamp & `nimai-circ` Module (`v6`)

## Nested Folder Structure

```text
antialgo-revamp/
├── README.md
├── index.html
├── assets/
│   ├── images/          # Place antialgo-logo-2501x618.png, antialgo-sasara-piano_1355x1125.jpg & Sasa_Heartcore_Blk_1200x1000.png here
│   └── docs/            # Place PDF files here (prose & scientific white papers)
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── scroll-trifecta.css
│   └── nimai-circ.css
├── js/
│   ├── nimai-circ.js
│   ├── scroll-trifecta.js
│   └── main.js
└── sandbox/
    └── circ-scroll-test.html
```

## Summary of `v6` Build
1. **Opener Framing, Halfway Desktop Logo & Vertical Rhythm:** Sets desktop logo max width to `clamp(720px, 68vw, 1180px)` while keeping the `2501 / 618` aspect ratio, places **The AntiAlgo Project** below the logo and larger than the subtitle, increases spacing between logo/title, subtitle/first epigraph, and first epigraph/hook, anchors the bobbing downward scroll arrow cleanly near the bottom of mobile viewports, and prevents single-word orphan lines in both epigraphs.
2. **Trifecta Scroll Convergence & White Section Progress Bar:** Preserves exact `IA` / second-epigraph convergence and ~2x watermark scale (`0.03–0.06` over `#fafaf8`), keeping the top progress bar legible inside the white reading section.
3. **Circumpunct (`circ`) Navigation & Delicate Morph/Blink:** Starts hidden at the top of the page, matches outer ring thickness to the center dot, keeps the center dot dead-center when opening the centered menu (`Home` + six exact section labels), auto-closes on outside click, morphs/replaces the dot into the section header without a separate dot beside the text, holds long enough to read, eases out smoothly, and uses a subtle, occasional height-flattening blink.
4. **Inline Creator Photo, Scaled Heartcore Mark, Exact PDF Links & Clean Footer:** Floats `assets/images/antialgo-sasara-piano_1355x1125.jpg` on the right beside the musical/engineering paragraph in *About the Creator* with a clean border and soft drop shadow, links `SasaRA.me`, scales `assets/images/Sasa_Heartcore_Blk_1200x1000.png` ~30% larger above `v5`, stacks `Download Prose White Paper (as above)` and `Download Full Scientific White Paper`, centers the NIMAI Group footer, and trims excess bottom spacing.
