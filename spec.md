# IntelliPlacement AI

## Current State
- Backend uses in-memory `HashMap` without `stable var`, so all student profile data is wiped on every canister upgrade/redeploy. This is why profiles appear to not save.
- StudentDashboard shows prediction via SVG ring and Progress bars only — no charts or graphs.
- Resume parser works correctly on the frontend; save-to-profile calls `addUpdateStudentProfile`.

## Requested Changes (Diff)

### Add
- Stable storage for student profiles in Motoko (migrate maps to stable arrays with pre/postupgrade hooks) so data survives redeployments.
- Charts and graphs in the StudentDashboard prediction view:
  - Radar chart: shows all skill dimensions (CGPA, Aptitude, Technical, Programming, Communication, Soft Skills, Internships) visually.
  - Bar chart: score breakdown — each component's contribution to placement score.
  - Gauge/ring already exists, keep it.

### Modify
- `main.mo`: switch `studentProfiles`, `companyProfiles`, `userProfiles`, `shortlists` to stable storage with pre/postupgrade hooks.
- `StudentDashboard.tsx`: add Recharts-based radar + bar charts below the existing score ring.

### Remove
- Nothing removed.

## Implementation Plan
1. Rewrite `main.mo` with stable arrays + pre/postupgrade to persist all profile data.
2. Add Recharts to frontend; add RadarChart and BarChart components in StudentDashboard showing skill dimensions.
3. Ensure profile form save triggers dashboard refresh.
4. Validate and deploy.
