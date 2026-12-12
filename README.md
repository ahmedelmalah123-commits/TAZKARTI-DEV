# Cairo International Stadium | 3D ticketing prototype

An unofficial Arabic RTL redesign concept. It does not sell tickets or connect to Tazkarti. Availability, match details and prices (120 to 900 EGP) are demo data.

[Live demo](https://cairo-stadium-3d.vercel.app) · [Desktop overview](shots/12-engineering-overview.png) · [Seat view](shots/13-engineering-pov.png) · [Mobile overview](shots/15-mobile-production.png)

## Run locally

From the project folder, run `python3 -m http.server 8099` and open `http://127.0.0.1:8099/`. Use a browser with WebGL2. No build step or API keys; Three.js and IBM Plex Sans Arabic are bundled. Keep the folders next to `index.html`.

## Try it

- Drag to orbit, or scroll to zoom. Use **نظرة عامة** to return to the map and **جولة تلقائية** to start the gentle orbit.
- Select an available seat to fly to eye height facing the centre spot. Keep up to eight seats in the cart; select a cart row to see its view or remove a seat with ×.
- The color button switches between the ticket categories and the blue/orange seat colors visible in reference photos. Dark seats are unavailable. Checkout is a demo only.

## What follows the references

- The latest labelled aerial and schematic replace the earlier ticket map. The fixed overview puts المقصورة at the bottom and الثانية at the top, with شمال on map-left and يمين on map-right.
- The two premium labels are المقصورة الأمامية (inner/front) and المقصورة الرئيسية (outer/main). الأولى شمال and أولى يمين flank them. الثالثة شمال and الثالثة يمين run down the sides. الثانية and الثانية موحدة share the opposite end.
- The map renders 72,010 demo seats, with the same 900 / 350 / 200 / 120 EGP demo prices. Segment IDs and inventory are not official.

## Geometry and measurement

The provided satellite image was cropped, enlarged 3× and rotated 65° so the pitch runs horizontally. The visible grass rectangle measures roughly 218 × 140 px in that enlarged image. Using the stadium's published 105 × 68 m gives 0.482 and 0.486 m per enlarged pixel, or roughly **1.45 m per original pixel**. The original is low-resolution, the pitch has a map overlay and the outer edge is partly occluded. Distances below are approximate plan projections, not survey measurements.

| Feature | Approximate trace (3× image) | Used in model |
|---|---|---|
| Perimeter wall | ~630 × 540 px (~305 × 261 m) | 306 × 260 m |
| Outer seating rim | ~515 × 420 px (~249 × 203 m) | 282 × 208 m, including fascia |
| Upper seating starts | ~440 × 335 px (~213 × 162 m bounding box) | 244 × 170 m |
| Lower seating starts / track apron edge | ~344 × 223 px (~166 × 108 m) | 182 × 110 m |
| Concourse, rim to outer wall | ~58–60 px per side at the principal axes (~28–29 m) | ~12 m at long-axis ends, ~26 m at short-axis ends |
| Marked track band | Inner stripe is too soft to measure reliably | 8 × 1.22 m = 9.76 m |

The trace and the standard track do not overlay exactly: the standard outer track is 176.91 × 92.52 m, longer than the apparent inner seating edge in the satellite trace. The model prioritizes the known pitch and standard track geometry, preserves clearance around the oval, then expands the tiers enough for a near match to the venue's published capacity. The model uses 84.39 m straightaways, 36.50 m kerb radius and a 36.80 m lane-one measuring radius (400.001 m). The blue surface follows the recent photographs. The surrounding complex is intentionally omitted.

| Tier | Rows | Tread / rise | Chair / seat pitch | Modeled vs published |
|---|---:|---|---|---|
| Lower | 37 | 0.80 / 0.40 m | 0.47 / 0.524 m | 39,386 / 39,372 |
| Upper | 24 | 0.80 / 0.40 m | 0.47 / 0.532 m | 32,624 / 32,599 |
| Total | 61 | | | 72,010 / 71,971 |

Seats are placed by measured arc length within each model block, reserving 1.35 m around block boundaries. Per-tier totals were calibrated; exact row counts, individual block capacities, as-built tier elevations, egress geometry and sightlines are not established by these sources. This is a dimensioned visual prototype, not construction or crowd-planning documentation.

- Stadium source (pitch, eight lanes, reported tier capacities): http://www.cairo-stadium.org.eg/Location.aspx?id=16
- World Athletics standard track: https://worldathletics.org/news/news/18-days-countdown-to-world-athletics-under-20-championships-2021

## Bundled libraries and fonts

- Three.js r169: [MIT license](licenses/three-MIT.txt).
- IBM Plex Sans Arabic: [SIL Open Font License 1.1](licenses/ibm-plex-sans-arabic-OFL.txt).
