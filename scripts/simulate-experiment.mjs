
import fs from "node:fs";
import path from "node:path";

// CareerPilot experiment simulator
// Synthetic data only: does NOT send events to Flagsmith.

const args = Object.fromEntries(
  process.argv.slice(2).map(arg => {
    const [key, value] = arg.replace(/^--/, "").split("=");
    return [key, value];
  })
);

const USERS = Number(args.users ?? 1000);
const CONTROL_RATE = Number(args.control ?? 0.20);
const GUIDED_RATE = Number(args.guided ?? 0.20);
const SEED = Number(args.seed ?? 42);

if (
  !Number.isInteger(USERS) ||
  USERS < 2 ||
  CONTROL_RATE < 0 || CONTROL_RATE > 1 ||
  GUIDED_RATE < 0 || GUIDED_RATE > 1
) {
  throw new Error("Invalid simulation parameters.");
}

// Seeded random number generator
let seed = SEED >>> 0;

function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

const users = [];

for (let i = 1; i <= USERS; i++) {
  const variant = i % 2 === 0 ? "control" : "guided_onboarding";

  const probability =
    variant === "control" ? CONTROL_RATE : GUIDED_RATE;

  const converted = random() < probability;

  users.push({
    user_id: `sim_user_${String(i).padStart(4, "0")}`,
    variant,
    first_action_completed: converted ? 1 : 0,
    data_type: "SYNTHETIC"
  });
}

function summarize(variant) {
  const group = users.filter(user => user.variant === variant);
  const conversions = group.filter(
    user => user.first_action_completed === 1
  ).length;

  return {
    variant,
    users: group.length,
    conversions,
    conversion_rate: conversions / group.length
  };
}


function normalCDF(z) {
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);

  const density =
    Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

  const tail =
    density *
    t *
    (0.319381530 +
      t * (-0.356563782 +
      t * (1.781477937 +
      t * (-1.821255978 +
      t * 1.330274429))));

  return z >= 0 ? 1 - tail : tail;
}

function calculateStatistics(control, guided) {
  const p1 = control.conversion_rate;
  const p2 = guided.conversion_rate;
  const n1 = control.users;
  const n2 = guided.users;

  const difference = p2 - p1;

  const pooled =
    (control.conversions + guided.conversions) / (n1 + n2);

  const pooledSE = Math.sqrt(
    pooled * (1 - pooled) * (1 / n1 + 1 / n2)
  );

  const zScore = pooledSE > 0 ? difference / pooledSE : 0;
  const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));

  const standardError = Math.sqrt(
    (p1 * (1 - p1)) / n1 +
    (p2 * (1 - p2)) / n2
  );

  return {
    absolute_lift_percentage_points: difference * 100,
    confidence_interval_95: [
      (difference - 1.96 * standardError) * 100,
      (difference + 1.96 * standardError) * 100
    ],
    z_score: zScore,
    p_value: pValue,
    statistically_significant_at_5_percent: pValue < 0.05,
    warning: "Synthetic data only. Statistical test is illustrative."
  };
}


const control = summarize("control");
const guided = summarize("guided_onboarding");

const absoluteLift =
  guided.conversion_rate - control.conversion_rate;

const relativeLift =
  control.conversion_rate > 0
    ? (absoluteLift / control.conversion_rate) * 100
    : null;
const statistics = calculateStatistics(control, guided);
const outputDir = path.join(process.cwd(), "simulation-results");
fs.mkdirSync(outputDir, { recursive: true });

const csv = [
  "user_id,variant,first_action_completed,data_type",
  ...users.map(user =>
    `${user.user_id},${user.variant},${user.first_action_completed},${user.data_type}`
  )
].join("\n");

fs.writeFileSync(
  path.join(outputDir, "synthetic-experiment.csv"),
  csv
);

const report = {
  label: "SYNTHETIC SIMULATION - NOT REAL EXPERIMENT DATA",
  seed: SEED,
  assumptions: {
    total_users: USERS,
    control_conversion_probability: CONTROL_RATE,
    guided_conversion_probability: GUIDED_RATE
  },
  control,
  guided,
  statistics,
  absolute_lift_percentage_points: absoluteLift * 100,
  relative_lift_percentage: relativeLift
};

fs.writeFileSync(
  path.join(outputDir, "simulation-report.json"),
  JSON.stringify(report, null, 2)
);

console.log("\nCAREERPILOT EXPERIMENT SIMULATION");
console.log("================================");
console.log("DATA TYPE: SYNTHETIC - NOT REAL USERS\n");

console.table([control, guided]);

console.log(
  `Absolute lift: ${(absoluteLift * 100).toFixed(2)} percentage points`
);

console.log(
  relativeLift === null
    ? "Relative lift: Not available"
    : `Relative lift: ${relativeLift.toFixed(2)}%`
);

console.log("\nSTATISTICAL ANALYSIS");
console.log(statistics);

console.log("\nFiles created:");
console.log("simulation-results/synthetic-experiment.csv");
console.log("simulation-results/simulation-report.json");
