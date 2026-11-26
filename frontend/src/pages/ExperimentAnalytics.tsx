
import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from "recharts";
import { getOnboardingAssignment } from "../services/flagsmith";

type Variant = {
  variant: string;
  users: number;
  conversions: number;
  conversion_rate: number;
};

type Report = {
  label: string;
  seed: number;
  control: Variant;
  guided: Variant;
  statistics: {
    absolute_lift_percentage_points: number;
    confidence_interval_95: number[];
    z_score: number;
    p_value: number;
    statistically_significant_at_5_percent: boolean;
    warning: string;
  };
  relative_lift_percentage: number | null;
};

type Tab = "live" | "demo";

export default function ExperimentAnalytics() {
  const [tab, setTab] = useState<Tab>("live");
  const [report, setReport] = useState<Report | null>(null);
  const [assignment, setAssignment] = useState<ReturnType<
    typeof getOnboardingAssignment
  > | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setAssignment(getOnboardingAssignment());

    fetch("/demo-simulation-report.json")
      .then(response => {
        if (!response.ok) {
          throw new Error("Simulation report not found");
        }
        return response.json();
      })
      .then(setReport)
      .catch(err => setError(err.message));
  }, []);

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: "12px 20px",
    borderRadius: 10,
    border: active ? "1px solid #5ce1d0" : "1px solid #29364c",
    background: active ? "#193a43" : "#111b2d",
    color: active ? "#5ce1d0" : "#a8bad3",
    cursor: "pointer",
    fontWeight: 600
  });

  return (
    <section className="experiment-analytics">
      <div className="panel" style={{ marginBottom: 22 }}>
        <div className="eyebrow">CAREERPILOT EXPERIMENT CENTER</div>
        <h2>Experiment analytics</h2>
        <p>
          Understand how guided onboarding affects the first
          job-search action.
        </p>

        <div style={{ display: "flex", gap: 10, marginTop: 22, flexWrap: "wrap" }}>
          <button
            style={tabStyle(tab === "live")}
            onClick={() => setTab("live")}
          >
            Live Flagsmith experiment
          </button>

          <button
            style={tabStyle(tab === "demo")}
            onClick={() => setTab("demo")}
          >
            Synthetic demonstration
          </button>
        </div>
      </div>

      {tab === "live" ? (
        <>
          <div className="panel">
            <div className="eyebrow">LIVE SDK ASSIGNMENT</div>
            <h2>Current browser experiment</h2>
            <p>
              This panel displays the assignment returned by
              the Flagsmith SDK for this browser identity.
            </p>

            {!assignment ? (
              <p>Loading Flagsmith assignment...</p>
            ) : (
              <div className="stats-grid" style={{ marginTop: 22 }}>
                <div className="stat-card">
                  <div className="stat-top">Assigned experience</div>
                  <strong style={{ fontSize: 21 }}>
                    {assignment.experience === "guided_onboarding"
                      ? "Guided onboarding"
                      : "Control"}
                  </strong>
                  <small>onboarding_conversion_test</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">Experiment enrollment</div>
                  <strong>
                    {assignment.enrolled ? "Enrolled" : "Not enrolled"}
                  </strong>
                  <small>Current browser identity</small>
                </div>
              </div>
            )}
          </div>

          <div className="panel" style={{ marginTop: 22 }}>
            <h2>How live measurement works</h2>

            <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
              <div>
                <strong>01 · Assignment</strong>
                <p>Flagsmith assigns an eligible identity to a variant.</p>
              </div>

              <div>
                <strong>02 · Exposure</strong>
                <p>
                  The experiment SDK records exposure when the
                  experiment flag is evaluated for an enrolled identity.
                </p>
              </div>

              <div>
                <strong>03 · Conversion</strong>
                <p>
                  CareerPilot submits first_action_completed when
                  the user completes the first career action.
                </p>
              </div>

              <div>
                <strong>04 · Results</strong>
                <p>
                  Open the Flagsmith experiment dashboard to inspect
                  aggregate exposures, conversions and statistical results.
                </p>
              </div>
            </div>

            <p style={{ color: "#f5bd62", marginTop: 22 }}>
              Live metrics are not displayed here as aggregate totals.
              This panel shows the current browser assignment only.
            </p>
          </div>
        </>
      ) : (
        <>
          {!report ? (
            <div className="panel">
              {error || "Loading synthetic demonstration report..."}
            </div>
          ) : (
            <>
              <div className="panel" style={{ marginBottom: 22 }}>
                <div className="eyebrow">
                  SYNTHETIC DATA · DEMONSTRATION ONLY
                </div>
                <h2>Simulated experiment performance</h2>
                <p>
                  Hypothetical comparison of traditional dashboard
                  onboarding against guided onboarding.
                </p>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">Control conversion</div>
                  <strong>
                    {(report.control.conversion_rate * 100).toFixed(1)}%
                  </strong>
                  <small>
                    {report.control.conversions} / {report.control.users} users
                  </small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">Guided conversion</div>
                  <strong>
                    {(report.guided.conversion_rate * 100).toFixed(1)}%
                  </strong>
                  <small>
                    {report.guided.conversions} / {report.guided.users} users
                  </small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">Absolute lift</div>
                  <strong>
                    {report.statistics.absolute_lift_percentage_points > 0 ? "+" : ""}
                    {report.statistics.absolute_lift_percentage_points.toFixed(2)} pp
                  </strong>
                  <small>Guided minus control</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">Relative lift</div>
                  <strong>
                    {report.relative_lift_percentage === null
                      ? "N/A"
                      : `${report.relative_lift_percentage > 0 ? "+" : ""}${report.relative_lift_percentage.toFixed(2)}%`}
                  </strong>
                  <small>Compared with control</small>
                </div>
              </div>

              <div className="panel" style={{ marginTop: 22 }}>
                <h2>Conversion rate comparison</h2>
                <p>Percentage of synthetic users completing their first action</p>

                <div style={{ width: "100%", height: 310, marginTop: 18 }}>
                  <ResponsiveContainer>
                    <BarChart
                      data={[
                        {
                          name: "Control",
                          rate: report.control.conversion_rate * 100
                        },
                        {
                          name: "Guided onboarding",
                          rate: report.guided.conversion_rate * 100
                        }
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#29364c" />
                      <XAxis dataKey="name" stroke="#9aabc5" />
                      <YAxis stroke="#9aabc5" unit="%" domain={[0, "auto"]} />
                      <Tooltip
                        formatter={(value) => [
                          `${Number(value).toFixed(1)}%`,
                          "Conversion rate"
                        ]}
                        contentStyle={{
                          background: "#111b2d",
                          border: "1px solid #29364c",
                          borderRadius: 10
                        }}
                      />
                      <Bar dataKey="rate" radius={[7, 7, 0, 0]}>
                        <Cell fill="#54b9ff" />
                        <Cell fill="#5ce1d0" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel" style={{ marginTop: 22 }}>
                <h2>Statistical analysis</h2>

                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-top">95% confidence interval</div>
                    <strong style={{ fontSize: 22 }}>
                      {report.statistics.confidence_interval_95[0].toFixed(2)}
                      {" to "}
                      {report.statistics.confidence_interval_95[1].toFixed(2)} pp
                    </strong>
                    <small>Difference in conversion rates</small>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">P-value</div>
                    <strong>{report.statistics.p_value.toFixed(5)}</strong>
                    <small>Two-sided test</small>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">Z-score</div>
                    <strong>{report.statistics.z_score.toFixed(3)}</strong>
                    <small>Test statistic</small>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">Statistical result</div>
                    <strong style={{ fontSize: 19 }}>
                      {report.statistics.statistically_significant_at_5_percent
                        ? "Significant"
                        : "Not significant"}
                    </strong>
                    <small>At 5% significance level</small>
                  </div>
                </div>
              </div>

              <p style={{ color: "#f5bd62", marginTop: 20 }}>
                ⚠ SYNTHETIC DATA ONLY. These results are illustrative,
                not actual Flagsmith experiment outcomes.
              </p>

              <p style={{ color: "#93a5c1", fontSize: 12 }}>
                Seed: {report.seed} · {report.control.users + report.guided.users}
                {" "}synthetic users
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
