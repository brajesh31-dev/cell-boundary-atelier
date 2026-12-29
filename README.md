# Cell Boundary Atelier

![Original Cell Boundary cover](site/art/cover.svg)

Independent fictional geometric print portfolio with a bounded closest-site (Voronoi) workbench. Four invented site configurations fill a fixed 10×10 abstract square. This is not a real geographic, planning, allocation or navigation system.

## Contents
- [Live site](https://brajesh31-dev.github.io/cell-boundary-atelier/)
- [Partition archive](site/work.html)
- [Boundary bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact geometry
Each original set has between three and six distinct sites. For site p and competitor q, the points closest to p satisfy 2(q−p)·r≤|q|²−|p|². Start with the complete bounding square and iteratively clip its polygon edges by every competing half-plane. Crossings are computed by interpolation of signed half-plane distances; duplicate adjacent intersections are removed within a small numerical tolerance.

Cells cover the full square and share zero-area boundaries where distances tie. Areas are computed with the shoelace formula before rounding. SVG coordinates map each abstract unit to 34 source viewport units and a fixed origin at (30,30). Displayed geometry preserves source precision.

At default Quartet, all four cells have area 25 and total100. Moving site1 horizontally by +1 produces areas 27.6041667, 22.5, 25, 24.8958333; total remains100. Adding vertical−1 changes selected area to24.0285714. Archive Stagger has six cells with areas17.5,15,17.5,17.5,15,17.5.

## Interaction
Choose the arrangement, selected site and horizontal/vertical offset (each −1,0,+1). Only the selected site moves relative to its original position; this is an absolute draft, not cumulative drag. Apply recomputes actual polygons and receipts; Undo restores up to 30 previous states; Reset returns to Quartet site1 with zero offsets. Archive links select an allowlisted arrangement. No personal information or persistent state is used.

```mermaid
flowchart LR
 A[Draft arrangement and offsets] --> B[Apply and history]
 B --> C[Synthetic sites]
 C --> D[Bisector clipping]
 D --> E[SVG polygons and sites]
 D --> F[Exact area receipts]
```

## Verification
Runtime uses local HTML/CSS/ES modules and SVG only. Node24 deterministic tests verify all 162 curated move settings. The independent oracle enumerates pairwise boundary-line intersections, retains feasible vertices and calculates area by triangles from the associated site. It compares sets of polygon vertices, nearest-site distances, individual areas and the total 100-unit area.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

The actual hosted fixture checks SVG polygon vertices and areas, source site positions, draft/apply/undo/reset, touch and keyboard, canonical routes, original art, 404, overflow and errors across four widths and both motion preferences. Pages and CodeQL outcomes must be observed at the final commit.

## Original work
Official Framer marketplace [Section01](https://www.framer.com/marketplace/templates/section01/) informed only broad asymmetric editorial portfolio hierarchy. Every graphic, source file, fictional narrative and layout is independent. No Framer files, proprietary design, image, text or font is copied. No actual planning, commercial claim, transactions, audio, license grant, release or package distribution.
