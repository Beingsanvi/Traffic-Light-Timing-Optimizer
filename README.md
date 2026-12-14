# SmartFlow — Traffic Light Timing Optimizer

SmartFlow in three milestones. Start with **[final/](final/)** for the current app, or open the earlier stages to compare what changed.

| Stage | What changed | How to run it |
| --- | --- | --- |
| [CE1 · Browser prototype](ce1/) | Original HTML, CSS, and JavaScript landing page, sign-in screens, traffic dashboard, and analytics. State lives in the browser. | `python3 -m http.server 8000 --directory ce1`, then open [localhost:8000](http://localhost:8000). |
| [CE2 · Node.js backend](ce2/) | The HTML frontend now calls an Express API. MongoDB stores operators, sessions, intersections, and traffic history. Includes API tests and a Postman collection. | From `ce2/`, set up MongoDB as described below, then run `npm ci` and `npm start`. |
| [Final · React frontend](final/) | React and Vite power the dashboard, analytics, and interactive demo. The Express/MongoDB backend supports operator accounts and recorded traffic. | From `final/`, run `npm ci` and `npm run dev:frontend` for the demo, or configure MongoDB and use `npm start` for the full app. |

**Backend setup:** Use Node.js 22 or newer. In the stage you want to run, copy `.env.example` to `.env` and set `MONGO_DB_URL` and `MONGO_DB_NAME`. To compare CE2 and Final side by side, use different database names and `PORT` values. Each stage has its own dependencies; run npm commands inside that stage.

**Deployment:** The [hosted SmartFlow demo](https://preview-icey--smartflow-traffic-optimizer.amplify.app/dashboard.html?demo=1) is the Final stage. Use `final/` as the project directory for future Amplify builds and deployments; its `amplify.jsonc` and `package.json` are there.

CE1 was recovered from commit `b30d1ad`; CE2 from `285b461`. Each contains the frontend and assets from its own milestone.
