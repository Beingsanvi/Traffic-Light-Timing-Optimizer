# SmartFlow – Traffic Light Timing Optimizer

SmartFlow monitors a simulated four-intersection network, calculates adaptive signal timings, and displays live traffic and historical analytics.

## Technology

- **Frontend:** React and Vite, with a Three.js landing-page simulation, an interactive SVG dashboard, and same-origin API calls
- **Backend:** Node.js 22+, Express 5 (authentication, simulation, signal control, optimization, and analytics)
- **Database:** MongoDB with Mongoose models and indexes
- **Authentication:** bcrypt password hashes and MongoDB-backed HttpOnly sessions

## Run locally

```bash
npm install
npm run db:init
npm start
```

The existing `.env` is read automatically. For a fresh checkout, copy `.env.example` to `.env` and set your MongoDB driver connection URI:

```dotenv
MONGO_DB_URL=mongodb+srv://<database-user>:<password>@<cluster>/smartflow
MONGO_DB_NAME=smartflow
PORT=3000
NODE_ENV=development
SIMULATION_ENABLED=true
```

Open **http://localhost:3000** for SmartFlow’s scroll-driven introduction to traffic optimization. The standalone hero is `frontend/public/smartflow-hero.html` (plain HTML, CSS, and JavaScript, with no build step for the page itself). Four animated text chapters accompany a locally hosted night-city film with moving cars, painted roads, and changing signals. The film illustrates the workflow; it is not a live dashboard. `/?rec=1` opens recorder mode.

The background film is rendered from `frontend/film-scene.js`. In Vite development, `/film-preview.html` exposes `window.__recordFrame(seconds)` for deterministic capture at 60 fps. The wide and portrait renders in `frontend/public/hero-assets/` use H.264 with an eight-frame keyframe interval for responsive seeking.

The [SmartFlow approach section](http://localhost:3000/#site-statement) uses the provided [Aperture Accordion by Matthias Ölschlegel](https://framer.com/m/ApertureAccordion-GRWRFV.js@LRyStYxTn3OP0jOxFtLm). Vite builds it as a separate module that loads near the section; the native accordion is available without the bundle.

The [workspace tour](http://localhost:3000/#workspace-tour) uses [Features Cards by felix strobel](https://www.framer.com/marketplace/components/features-cards/), and the closing demo CTA uses [GlowingBeamButton by Imesh Dilshan](https://www.framer.com/marketplace/components/glowingbeambutton/). The dashboard’s directional traffic shares use [Waffle Chart by Wael](https://www.framer.com/marketplace/components/waffle-chart/), adapted from Elia Kuratli’s MIT-licensed Arc chart. These are bundled into SmartFlow; landing links and dashboard vehicle counts remain usable without the enhancements.

Open **http://localhost:3000/smartflow.html** for the original 3D Traffic Lab. **Launch the demo** opens the no-login dashboard. Use **Operator sign in** to create an account and access server-backed traffic and analytics. `npm start` builds the React frontend before starting Express. `npm run db:init` creates the collections, indexes, and four seed intersections; startup also initializes them automatically without resetting existing data. MongoDB credentials stay on the server and `.env` is ignored by Git.

- **Dashboard watchlist:** Bookmark junctions on their cards or in the signal controller, then choose **Watchlist** in the Intersections section. Bookmarks stay in the current browser and do not change signal timings.
- **Analytics CSV:** Choose a metric, intersection, and time window, then select **Download CSV** above the chart. The export includes the displayed observations and UTC timestamps, with demo and recorded data labeled separately. **Pause updates** keeps the chart and export fixed to the same snapshot.

For frontend development, run `npm run dev:frontend` and open **http://localhost:5173**. The demo works without MongoDB; run `npm run dev` in a separate terminal to enable live API calls through Vite's proxy. `npm run dev` watches the backend; use the Vite URL for frontend hot reloads.

API requests are logged in the server terminal with their method, endpoint, response status, and duration, for example: `GET /api/dashboard 200 12.3 ms`. Restart `npm start` after backend changes, or use `npm run dev` for automatic restarts.

Serve the app through Express or Vite rather than opening HTML files directly. Existing accounts from the localStorage prototype must be registered again.

## Features

- Persistent operator accounts, login, logout, and remembered sessions
- Server-driven traffic simulation and green/yellow signal transitions
- Directional traffic counts, density, estimated wait, flow, and optimization score
- Optimized timing with persisted actor/activity events
- Central dashboard and a consistent four-intersection network
- Interactive network map with selectable junctions, traffic routes, and zoom controls
- Illustrative 3D city with moving traffic, orbit controls, and adaptive/fixed timing presets; static blueprint fallback without WebGL 2
- Photographic landing page with a three-chapter, scroll-driven night-city sequence and a static layout on smaller screens or with reduced motion
- Standalone demo with simulated history and local-only signal changes
- MongoDB historical analytics filtered by metric, intersection, and time window
- Pause/resume analytics display and recorded-baseline score comparison

Simulation changes traffic every three ticks; signal state updates roughly every second. Set `SIMULATION_ENABLED=false` to send traffic counts through the API while retaining signal cycling and historical recording. The data and optimization estimates are demonstration heuristics.

## Documentation

- [Postman collection](SmartFlow.postman_collection.json) and [copy-paste testing guide](docs/POSTMAN.md)
- [API reference, endpoints, request/response examples, and cURL walkthrough](docs/API.md)
- [Database collections, indexes, initialization, and traffic formulas](docs/DATABASE.md)
- Database readiness: **http://localhost:3000/api/health**

## Project structure

```text
server/
  app.js           Express routes, authentication, and validation
  config.js        Environment configuration
  database.js      MongoDB connection and initialization
  models.js        Users, sessions, intersections, snapshots, events
  traffic.js       Simulation, signal control, optimizer, analytics
  index.js         Server startup and shutdown
  init-db.js       Database initialization command
frontend/          React workspace, SVG map, analytics, and sign-in screens
dist/              Generated frontend build served by Express
Js/, Css/, Assets/ Legacy static frontend fallback for unbuilt servers
docs/              API and database documentation
test/              API/database integration tests
*.html             Legacy fallback pages
```

## Verification

```bash
npm run check
npm run build
npm test
```

Integration tests use an isolated, temporary MongoDB process and do not connect to your Atlas database. The first test run downloads a MongoDB test binary and requires network access.

## Deployment

Deploy on a Node.js-capable host with the MongoDB environment variables configured and expose the application's port. Install build dependencies before running `npm start`, or build `dist/` in CI and deploy it with production dependencies using `node server/index.js`. Use a **single server instance** because it owns the simulation clock. Production requires HTTPS with `NODE_ENV=production`. Behind a reverse proxy, set `TRUST_PROXY` to its exact trusted hop count (usually `1`). Static hosting can serve the demo but cannot run the Express API.

## Purpose

An educational prototype demonstrating traffic simulation, adaptive timing, persistent analytics, and a centralized traffic-management interface.

The landing page uses the existing SmartFlow city artwork and three locally optimized photos under the [Pexels license](https://www.pexels.com/license/): [aerial highway](https://www.pexels.com/photo/17778589/), [green traffic lights by Philip Borden](https://www.pexels.com/photo/20351810/), and [long-exposure city street](https://www.pexels.com/photo/13762414/).
