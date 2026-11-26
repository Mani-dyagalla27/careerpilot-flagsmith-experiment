# CareerPilot — Experiment-Driven Job Search Assistant

**A/B testing personalized onboarding with Flagsmith**

CareerPilot is an experiment-driven job-search assistant built for the Flagsmith Experimentation Hackathon. It explores whether a personalized, three-step onboarding experience helps job seekers complete their first job-search action more effectively than a traditional dashboard.

The project combines a working React application, live Flagsmith feature experimentation, conversion-event tracking, and a reproducible synthetic experiment simulator.

---

## The Problem

Starting a job search can be overwhelming. Users may not know which roles to target, where to begin, or what action to take first.

A traditional dashboard presents information immediately, but it may not provide enough direction.

**Our question:** Can guided onboarding reduce the friction between opening a job-search application and taking the first meaningful action?

## Our Experiment

### Hypothesis

A personalized three-step onboarding experience increases the percentage of users completing their first job-search action compared with showing the traditional dashboard immediately.

### Experiment configuration

| Setting | Configuration |
|---|---|
| Experiment | `onboarding_conversion_test` |
| Feature flag | `onboarding_conversion_test` |
| Control variant | `control` |
| Treatment variant | `guided_onboarding` |
| Allocation | 50% / 50% |
| Rollout | 100% |
| Primary metric | `first_action_conversion` |
| Conversion event | `first_action_completed` |
| Environment | Flagsmith Development |

### Control experience

Users immediately see the traditional CareerPilot dashboard, where they can explore job opportunities.

### Treatment experience

Users receive a guided, three-step onboarding experience that helps personalize their job search before reaching the main workspace.

### Primary success metric

The primary metric measures the occurrence of the `first_action_completed` event.

The experiment evaluates whether guided onboarding increases first-action completion compared with the control experience.

---

## How Flagsmith Powers CareerPilot

Flagsmith is central to the experiment, not just an additional integration.

CareerPilot uses the Flagsmith JavaScript SDK to:

1. Initialize the Flagsmith client.
2. Identify browser users with persistent experiment identities.
3. Retrieve the assigned experiment variant.
4. Display the corresponding onboarding experience.
5. Record experiment exposure and conversion events.
6. Send events to the connected Flagsmith analytics warehouse.

### Experiment flow

```text
             User opens CareerPilot
                       |
                       v
              Initialize Flagsmith
                       |
                       v
              Identify browser user
                       |
                       v
             Evaluate experiment flag
                       |
             +---------+---------+
             |                   |
             v                   v
        CONTROL             TREATMENT
       Dashboard         Guided onboarding
             |                   |
             v                   v
        Explore jobs       Complete onboarding
             |                   |
             +---------+---------+
                       |
                       v
             Complete first action
                       |
                       v
        Track first_action_completed
                       |
                       v
             Flagsmith analytics
                       |
                       v
             Experiment analysis
```

### Live experiment verification

The experiment was configured in the Flagsmith Development environment.

During testing, separate browser identities received both variants:

- `control`
- `guided_onboarding`

Both identities were enrolled in the running experiment. Flagsmith displayed exposure information for both variants.

The experiment is configured for a 50/50 allocation. Individual browser sessions are not guaranteed to receive different variants.

**Note:** A small demonstration cohort is sufficient to verify integration, but not to establish a statistically reliable winner.

---

## Application Features

- Modern job-search dashboard
- Guided three-step onboarding
- Personalized role selection
- Job opportunity discovery
- Job search and filtering
- Application tracking
- Browser-based application persistence
- Flagsmith experiment assignment
- Live experiment analytics
- Conversion-event tracking
- Synthetic experiment simulator
- Statistical comparison dashboard

**Demo data disclosure:** Job opportunities are sample records. Application entries are stored locally in the browser and are not submitted to employers or an external application database.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend application |
| TypeScript | Type-safe application development |
| Vite | Development server and build tooling |
| Flagsmith JavaScript SDK | Feature flags and experimentation |
| Recharts | Experiment visualization |
| Lucide React | Interface icons |
| Node.js | Experiment simulation |
| CSV / JSON | Synthetic experiment outputs |

---

## Project Structure

```text
careerpilot/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── .env.example
├── scripts/
│   └── simulate-experiment.mjs
├── simulation-results/
│   ├── synthetic-experiment.csv
│   └── simulation-report.json
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- A Flagsmith account
- A Flagsmith Development environment client-side key

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd careerpilot
```

### 2. Install dependencies

```bash
cd frontend
npm install
```

### 3. Configure Flagsmith

Create a `.env` file inside the `frontend` directory.

```env
VITE_FLAGSMITH_ENVIRONMENT_KEY=YOUR_DEVELOPMENT_ENVIRONMENT_KEY
```

Use your own Flagsmith Development environment key.

Do not commit `.env` files, private API tokens, or administrative credentials.

### 4. Start CareerPilot

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

### 5. Build for production

```bash
npm run build
```

---

## Reproducing the Experiment

1. Configure the `onboarding_conversion_test` feature in Flagsmith.
2. Configure the control and treatment variants.
3. Set the experiment allocation to 50% per variant.
4. Configure the `first_action_conversion` primary metric.
5. Start the experiment in the Development environment.
6. Open CareerPilot using independent browser identities.
7. Verify the assigned variant in the browser console.
8. Complete the first-action flow in each variant.
9. Inspect experiment exposures and conversion data in Flagsmith.

The experiment should be evaluated using actual enrolled users and recorded events. Do not treat a small test cohort as statistically conclusive.

---

## Synthetic Experiment Simulation

CareerPilot also includes a reproducible simulation to demonstrate how an A/B test can be analyzed.

Run the following command from the project root:

```bash
node scripts/simulate-experiment.mjs --users=2000 --control=0.20 --guided=0.28 --seed=42
```

The simulator generates:

- `simulation-results/synthetic-experiment.csv`
- `simulation-results/simulation-report.json`

The simulation demonstrates:

- Conversion rates
- Absolute lift
- Relative lift
- 95% confidence interval
- Z-score
- P-value
- Statistical significance at the 5% level

### Example illustrative output

| Metric | Control | Guided onboarding |
|---|---:|---:|
| Simulated users | 1,000 | 1,000 |
| Simulated conversions | 196 | 255 |
| Conversion rate | 19.6% | 25.5% |

Illustrative results:

- Absolute lift: +5.90 percentage points
- Relative lift: +30.10%
- P-value: approximately 0.00160
- 95% confidence interval: approximately 2.25 to 9.55 percentage points

**Important:** These are synthetic results generated from assumed conversion probabilities. They are not actual Flagsmith experiment outcomes and must not be presented as real user findings.

---

## Live Experiment vs. Synthetic Demonstration

CareerPilot intentionally keeps these two data sources separate.

| Live Flagsmith experiment | Synthetic demonstration |
|---|---|
| Real SDK assignments | Simulated users |
| Actual browser identities | Reproducible random data |
| Recorded experiment exposures | Generated exposure counts |
| Actual conversion events | Simulated conversions |
| Flagsmith experiment analytics | Illustrative statistical analysis |

This distinction prevents simulated results from being misrepresented as real-world findings.

---

## Security and Privacy

- Development environment credentials are configured locally.
- Environment files are excluded from Git.
- Administrative API credentials must never be exposed in frontend code.
- Browser identities are generated for experiment assignment.
- Application records are stored locally in the browser.
- Sample job listings are provided for demonstration purposes.

---

## Future Improvements

- Integration with real job-board APIs
- Backend-based user accounts
- Cloud application persistence
- More onboarding experiments
- Larger real-user experiment cohorts
- Additional conversion and retention metrics

---

## Acknowledgements

Built for the Flagsmith Experimentation Hackathon using the Flagsmith feature management and experimentation platform.

**CareerPilot — Helping job seekers take their first step with confidence.**
