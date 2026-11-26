# Port to port — Windy plugin

A Windy.com plugin that draws a sea route between two ports along official shipping lanes,
with distance, waypoint count and ETA, and lets the route be downloaded for the chart system
on board.

It is open source so that anyone using it can see what it does with their route and where the
numbers come from.

## What it does

- Two port fields with search by name or UN/LOCODE, both on the Windy map.
- Route along the Eurostat SeaRoute network — lanes, not great circles and not straight lines
  between waypoints.
- Distance in nautical miles, number of waypoints in the returned track.
- Speed and departure in UTC. ETA = departure + distance / speed.
  No current and no weather correction is applied inside the plugin: the figure shown is the
  figure it calculated and nothing else.
- Downloads: GPX, RTZ 1.1 (ECDIS), RTZ container, Furuno RTZ 1.0, JRC route sheet, CSV, KML.

## Install

The plugin is published at windy-plugins.com:

```
https://windy-plugins.com/18215612/windy-plugin-floten-port2port/0.6.1/plugin.min.js
```

Open windy.com → Plugins → “Load plugin directly from URL” → paste the link. Windy asks you to
sign in once; the plugin itself needs no account.

## Where the data comes from

The plugin has no data of its own. It calls three public endpoints of [floten.app](https://floten.app):

| Endpoint | What it returns |
| --- | --- |
| `GET /api/ports/search?q=` | port names, countries and coordinates |
| `GET /api/ports/route?from=&to=` | route geometry, distance in NM, waypoint list |

The plugin itself uses the first two; `/api/ports/distance` exists for callers that need the
number without the geometry.

These endpoints are open to any origin (CORS `*`), rate limited per address, and answer a
limited client with `429` and a readable `retry_after` instead of a bare failure. Port list and
lane geometry: Eurostat SeaRoute (marnet, 5 km), port coordinates: UN/LOCODE.

## Build

Node 18+, npm.

```bash
npm install
npm run build      # → dist/plugin.min.js and dist/plugin.json
npm test           # exporters: GPX, RTZ, Furuno, JRC, CSV, KML
```

The build is the Windy plugin template pipeline: Svelte 4 + rollup + SWC, with
`@windycom/plugin-devtools` producing `dist/plugin.json` out of `src/pluginConfig.ts`.

Publishing to windy-plugins.com needs a Windy API key bound to an account
(`docs.windy-plugins.com`); the key is not part of this repository.

## Local preview without Windy

`harness/preview.html` is a stand-in for the Windy shell: it stubs `window.W` and `window.L`,
serves the panel and answers the API calls with a fixture. Serve the repository root over HTTP
and open it:

```bash
python3 -m http.server 8123
# http://127.0.0.1:8123/harness/preview.html
```

Add `?real=1` to the URL to skip the fixture and talk to the live floten.app API instead.

## Layout

```
src/plugin.svelte       panel, map interaction, state
src/exporters.mjs       GPX, RTZ 1.1, RTZ container, Furuno RTZ 1.0, JRC sheet, CSV, KML
src/pluginConfig.ts     plugin metadata (name, version, UI slots, private flag)
test/exporters.test.mjs export tests, run with node --test
harness/preview.html    local stand-in for the Windy shell
```

## Licence

MIT — see `LICENSE`. The lane geometry and port data come from Eurostat SeaRoute and
UN/LOCODE and keep their own terms.
