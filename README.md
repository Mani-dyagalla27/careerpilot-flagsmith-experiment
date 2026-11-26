# CareerPilot — Experiment-Driven Job Search Assistant

CareerPilot is a job-search assistant that explores whether personalized, guided onboarding helps users complete their first job-search action more effectively.

Built for the Flagsmith Experimentation Hackathon.

## The Problem

Job seekers often face friction when starting their job search. A traditional dashboard can leave users unsure about what to do first.

CareerPilot investigates whether a guided onboarding experience can reduce this initial friction.

## The Experiment

**Hypothesis:** A personalized three-step onboarding experience increases the percentage of users completing their first job-search action compared with showing the traditional dashboard immediately.

| Configuration | Value |
|---|---|
| Experiment | `onboarding_conversion_test` |
| Control | `control` |
| Treatment | `guided_onboarding` |
| Allocation | 50% / 50% |
| Rollout | 100% |
| Primary metric | `first_action_conversion` |
| Conversion event | `first_action_completed` |

Flagsmith handles feature evaluation, user assignment, experiment exposure and event collection.

## Features

- Job-search dashboard
- Guided three-step onboarding experience
- Flagsmith-powered experiment assignment
- First-action conversion event tracking
- Live experiment assignment dashboard
- Synthetic experiment simulation
- Conversion comparison and statistical analysis

## Technology Stack

- React
- TypeScript
- Vite
- Flagsmith JavaScript SDK
- Recharts
- Lucide React
- Node.js

## Project Structure

```text
careerpilot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   └── package.json
├── scripts/
│   └── simulate-experiment.mjs
├── simulation-results/
├── flagsmith.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd careerpilot
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Configure Flagsmith

Create a `.env` file inside the `frontend` directory:

```env
VITE_FLAGSMITH_ENVIRONMENT_KEY=YOUR_DEVELOPMENT_ENVIRONMENT_KEY
```

Use your own Flagsmith Development environment key. Never commit real environment keys or secrets.

### 4. Start the application

```bash
npm run dev
```

Open the local URL displayed by Vite.

### 5. Build for production

```bash
npm run build
```

## Run the Synthetic Experiment Simulation

From the project root:

```bash
node scripts/simulate-experiment.mjs --users=2000 --control=0.20 --guided=0.28 --seed=42
```

The simulation generates:

- `simulation-results/synthetic-experiment.csv`
- `simulation-results/simulation-report.json`

**Important:** Simulation results are synthetic and are not real user experiment outcomes.

## Live Experiment vs Synthetic Demonstration

CareerPilot deliberately separates two types of analytics:

**Live Flagsmith experiment**
- Uses actual SDK assignments.
- Tracks experiment exposure.
- Tracks the first-action conversion event.
- Displays the current browser's assigned experience.

**Synthetic demonstration**
- Uses reproducible simulated data.
- Demonstrates conversion-rate comparison.
- Displays illustrative statistical analysis.
- Does not claim synthetic results as real-world findings.

## Flagsmith Configuration

The experiment uses:

- Feature flag: `onboarding_conversion_test`
- Control value: `control`
- Treatment value: `guided_onboarding`
- Metric: `first_action_conversion`
- Event: `first_action_completed`

The experiment is configured for a 50/50 allocation and 100% rollout in the Development environment.

## Security

- Keep `.env` files out of Git.
- Do not publish private API tokens.
- Use Development credentials for local testing.
- Never expose administrative credentials in frontend code.

## Future Improvements

- Real job-board integrations
- Persistent user profiles
- Application tracking improvements
- Larger real-user experiment cohorts
- Additional onboarding optimization experiments

## Acknowledgements

Built using Flagsmith for feature flags and experimentation.

**CareerPilot — Helping job seekers take their first step with confidence.**