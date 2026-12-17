# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Add React Router pages for activities, teams, leaderboard, and workouts. Use the shared API client for URL construction and fetch behavior, and give every capability a loading state, meaningful empty state, and accessible error alert. Keep rendering separate from API/response logic.
- Logic tier decision: Implement `/api/*` behavior in Express routes backed by explicit service functions. Preserve the API contract and return deliberate 4xx responses for validation failures, malformed ObjectIds, missing references, and unknown users.
- Data tier decision: Define and validate Mongoose schemas for users, teams, activities, and workouts. Seed stable demo records with upserts, retain unrelated records, and reconcile existing demo users' team memberships.
- Activity tracking approach: Validate user and team ObjectIds before casting; verify both references exist; store the submitted references, activity type, minutes, computed positive points, and `occurredAt`. Implement `GET` and `POST` under `/api/activities`.
- Team management approach: Require a team name and mascot through the Mongoose and API validation layers, default members to an empty array, and accept existing user ObjectIds as submitted members. Implement `GET` and `POST` under `/api/teams`.
- Leaderboard approach: Aggregate activity points by team, resolve team names, sort by descending total points, and assign sequential 1-based ranks. Expose the result through `GET /api/leaderboard`.
- Workout suggestions approach: Resolve the URL email to a user, inspect recent activity and the user's fitness goal, and select seeded workouts whose focus matches that pattern. Return a reason for the first suggestion and a deliberate 4xx for unknown users.

## Test plan

- **Implementation order:** data contracts and seed behavior first, API routes/services second, presentation pages and shared API client last. Run the relevant test immediately after each tier so failures identify the smallest incomplete surface.
- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - A failure here means a Mongoose schema, default, reference field, validation rule, or idempotent seed behavior is incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - A failure here means the Express routes or service behavior do not satisfy activity, team, leaderboard, or workout contracts. Malformed IDs must remain 4xx responses rather than Mongoose cast errors or 500 responses.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - A failure here means routing, API requests, response rendering, loading/empty/error states, or accessible UI content is incomplete.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - A failure here indicates a TypeScript or backend build integration problem after the contract work.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - A failure here indicates a TypeScript, React/Vite, routing, or frontend dependency integration problem.
- **Exit criteria:** The data, API, and frontend test suites pass; both build commands pass; no authentication behavior is added; no Git commit or push is performed.
