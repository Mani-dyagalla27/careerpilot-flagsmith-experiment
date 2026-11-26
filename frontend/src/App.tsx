
import { useEffect, useMemo, useState, type ComponentType } from "react";
import {
  LayoutDashboard, Search, BriefcaseBusiness, ChartNoAxesCombined,
  Settings, Bell, SearchCheck, MapPin, Clock3, ArrowUpRight,
  ArrowRight, Sparkles, CheckCircle2, ChevronRight, UserRound,
  Zap, Target, Menu, X, Filter, ClipboardList
} from "lucide-react";

import { jobs } from "./data/jobs";
import ExperimentAnalytics from "./pages/ExperimentAnalytics";
import {
  getOnboardingAssignment,
  trackFirstActionCompleted,
  type OnboardingAssignment
} from "./services/flagsmith";

type NavItem = "Overview" | "Find Jobs" | "Applications" | "Analytics";
type ConversionStatus = "idle" | "sending" | "sent" | "error";
type Job = (typeof jobs)[number];

function App() {
  const [experience, setExperience] =
    useState<OnboardingAssignment>("control");
  const [enrolled, setEnrolled] = useState(false);

  const [step, setStep] = useState(1);
  const [role, setRole] = useState("Software Engineer");
  const [level, setLevel] = useState("Fresher");
  const [completed, setCompleted] = useState(false);

  const [activeNav, setActiveNav] = useState<NavItem>("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [conversionStatus, setConversionStatus] =
    useState<ConversionStatus>("idle");

  const [searchTerm, setSearchTerm] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("All");

  const [appliedJobIds, setAppliedJobIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("careerpilot_applied_job_ids");
      return saved ? JSON.parse(saved) as string[] : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const assignment = getOnboardingAssignment();
    setExperience(assignment.experience);
    setEnrolled(assignment.enrolled);
    console.log("CareerPilot experiment assignment:", assignment);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "careerpilot_applied_job_ids",
      JSON.stringify(appliedJobIds)
    );
  }, [appliedJobIds]);

  const menu: {
    name: NavItem;
    icon: ComponentType<{ size?: number }>;
  }[] = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Find Jobs", icon: Search },
    { name: "Applications", icon: BriefcaseBusiness },
    { name: "Analytics", icon: ChartNoAxesCombined }
  ];

  const jobTypes = useMemo(
    () => ["All", ...Array.from(new Set(jobs.map(job => job.type)))],
    []
  );

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return jobs.filter(job => {
      const searchable =
        `${job.role} ${job.company} ${job.location}`.toLowerCase();

      const matchesSearch = !query || searchable.includes(query);
      const matchesType =
        jobTypeFilter === "All" || job.type === jobTypeFilter;

      return matchesSearch && matchesType;
    });
  }, [searchTerm, jobTypeFilter]);

  const appliedJobs = jobs.filter(job =>
    appliedJobIds.includes(String(job.id))
  );

  async function completeFirstAction(): Promise<boolean> {
    if (conversionStatus === "sent") return true;
    if (conversionStatus === "sending") return false;

    setConversionStatus("sending");

    try {
      if (enrolled) {
        await trackFirstActionCompleted();
      }

      setConversionStatus("sent");
      return true;
    } catch (error) {
      console.error("Conversion event failed:", error);
      setConversionStatus("error");
      return false;
    }
  }

  async function finishOnboarding() {
    const success = await completeFirstAction();

    if (success) {
      setCompleted(true);
    }
  }

  async function exploreOpportunities() {
    const success = await completeFirstAction();

    if (success) {
      setActiveNav("Find Jobs");
    }
  }

  function applyForJob(jobId: string) {
    setAppliedJobIds(previous =>
      previous.includes(jobId)
        ? previous
        : [...previous, jobId]
    );
  }

  function navigateTo(page: NavItem) {
    setActiveNav(page);
    setMobileMenu(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Zap size={22} />
          </div>

          <span>
            career<span className="brand-accent">pilot</span>
          </span>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="nav-list">
          {menu.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                activeNav === name ? "nav-active" : ""
              }`}
              onClick={() => navigateTo(name)}
            >
              <Icon size={19} />
              <span>{name}</span>

              {name === "Applications" && appliedJobIds.length > 0 && (
                <span className="nav-count">
                  {appliedJobIds.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => navigateTo("Overview")}
          >
            <Settings size={19} /> Settings
          </button>

          <div className="profile">
            <div className="avatar">M</div>
            <div>
              <strong>Mani</strong>
              <small>Job Seeker</small>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <ChevronRight size={14} /> {activeNav}
          </div>

          <div className="topbar-right">
            <span className="status-pill">
              <span /> CareerPilot Workspace
            </span>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="avatar small-avatar">M</div>
          </div>
        </header>

        <div className="content">

          {/* OVERVIEW HEADER */}
          {activeNav === "Overview" && (
            <div className="welcome-row">
              <div>
                <div className="eyebrow">
                  <Sparkles size={14} /> YOUR CAREER JOURNEY
                </div>

                <h1>
                  {experience === "guided_onboarding"
                    ? "Let's build your career plan."
                    : "Good morning, Mani"}
                  <span> ✦</span>
                </h1>

                <p>
                  Discover opportunities, track applications and move
                  your career forward.
                </p>
              </div>

              {experience === "control" && (
                <button
                  className="primary-button"
                  onClick={exploreOpportunities}
                >
                  <Search size={18} />
                  Explore matching opportunities
                </button>
              )}
            </div>
          )}

          {/* ANALYTICS */}
          {activeNav === "Analytics" ? (
            <ExperimentAnalytics />

          /* FIND JOBS */
          ) : activeNav === "Find Jobs" ? (
            <FindJobsPage
              jobs={filteredJobs}
              totalJobs={jobs.length}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              jobTypeFilter={jobTypeFilter}
              setJobTypeFilter={setJobTypeFilter}
              jobTypes={jobTypes}
              appliedJobIds={appliedJobIds}
              onApply={applyForJob}
            />

          /* APPLICATIONS */
          ) : activeNav === "Applications" ? (
            <ApplicationsPage
              appliedJobs={appliedJobs}
              appliedCount={appliedJobIds.length}
              onFindJobs={() => navigateTo("Find Jobs")}
            />

          /* GUIDED ONBOARDING - ONLY ON OVERVIEW */
          ) : experience === "guided_onboarding" && !completed ? (
            <section className="onboarding-card">
              <div className="onboarding-top">
                <div className="eyebrow">
                  <Target size={15} /> PERSONALIZED SETUP
                </div>

                <span className="step-label">
                  STEP {step} OF 3
                </span>
              </div>

              <h2>Let's personalize your experience.</h2>

              <p className="section-description">
                A few quick details will help us find relevant opportunities.
              </p>

              <div className="progress-track">
                <div style={{ width: `${(step / 3) * 100}%` }} />
              </div>

              {step === 1 && (
                <div className="form-step">
                  <h3>What role are you targeting?</h3>

                  <div className="choice-grid">
                    {[
                      "Software Engineer",
                      "Data Analyst",
                      "Data Scientist",
                      "Python Developer"
                    ].map(item => (
                      <button
                        key={item}
                        onClick={() => setRole(item)}
                        className={`choice ${
                          role === item ? "choice-active" : ""
                        }`}
                      >
                        {item}
                        {role === item && <CheckCircle2 size={17} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="form-step">
                  <h3>What's your experience level?</h3>

                  <div className="choice-grid">
                    {[
                      "Fresher",
                      "0–1 years",
                      "1–3 years",
                      "3+ years"
                    ].map(item => (
                      <button
                        key={item}
                        onClick={() => setLevel(item)}
                        className={`choice ${
                          level === item ? "choice-active" : ""
                        }`}
                      >
                        {item}
                        {level === item && <CheckCircle2 size={17} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="form-step">
                  <h3>Your first career action</h3>

                  <div className="action-summary">
                    <Target size={23} />

                    <div>
                      <strong>Explore matching opportunities</strong>
                      <p>
                        Find jobs matching {role} · {level}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button
                  className="secondary-button"
                  disabled={step === 1}
                  onClick={() => setStep(current => current - 1)}
                >
                  Back
                </button>

                {step < 3 ? (
                  <button
                    className="primary-button"
                    onClick={() => setStep(current => current + 1)}
                  >
                    Continue <ArrowRight size={17} />
                  </button>
                ) : (
                  <button
                    className="primary-button"
                    onClick={finishOnboarding}
                    disabled={conversionStatus === "sending"}
                  >
                    {conversionStatus === "sending"
                      ? "Submitting..."
                      : "Complete first action"}
                    <CheckCircle2 size={17} />
                  </button>
                )}
              </div>
            </section>

          /* CONTROL DASHBOARD OR COMPLETED GUIDED DASHBOARD */
          ) : (
            <OverviewDashboard
              appliedCount={appliedJobIds.length}
              onFindJobs={exploreOpportunities}
              onOpenApplications={() => navigateTo("Applications")}
            />
          )}

          {conversionStatus === "error" && (
            <p role="alert" style={{ color: "#ff7777", marginTop: 16 }}>
              The conversion event could not be submitted. Please try again.
            </p>
          )}

          <footer>
            CareerPilot <span>·</span> Built for the Flagsmith
            Experimentation Hackathon
          </footer>
        </div>
      </main>
    </div>
  );
}

/* FIND JOBS PAGE */

function FindJobsPage({
  jobs: visibleJobs,
  totalJobs,
  searchTerm,
  setSearchTerm,
  jobTypeFilter,
  setJobTypeFilter,
  jobTypes,
  appliedJobIds,
  onApply
}: {
  jobs: Job[];
  totalJobs: number;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  jobTypeFilter: string;
  setJobTypeFilter: (value: string) => void;
  jobTypes: string[];
  appliedJobIds: string[];
  onApply: (jobId: string) => void;
}) {
  return (
    <section className="page-section">
      <div className="panel">
        <div className="eyebrow">
          <Search size={14} /> OPPORTUNITY DISCOVERY
        </div>

        <h2>Find your next opportunity</h2>

        <p>
          Search and explore roles that match your career goals.
        </p>

        <div className="job-filters">
          <input
            className="search-input"
            placeholder="Search role, company or location..."
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
          />

          <select
            className="search-input filter-select"
            value={jobTypeFilter}
            onChange={event => setJobTypeFilter(event.target.value)}
            aria-label="Filter by job type"
          >
            {jobTypes.map(type => (
              <option key={type} value={type}>
                {type === "All" ? "All job types" : type}
              </option>
            ))}
          </select>
        </div>

        <div className="results-summary">
          <Filter size={15} />
          Showing {visibleJobs.length} of {totalJobs} sample opportunities
        </div>
      </div>

      <div className="job-list">
        {visibleJobs.map(job => {
          const alreadyApplied = appliedJobIds.includes(String(job.id));

          return (
            <article className="job-card" key={job.id}>
              <div className="company-logo">
                {job.company.slice(0, 1)}
              </div>

              <div className="job-details">
                <div className="job-title-row">
                  <h3>{job.role}</h3>
                  <span className="match-pill">
                    {job.match}% match
                  </span>
                </div>

                <strong className="company-name">
                  {job.company}
                </strong>

                <div className="job-meta">
                  <span>
                    <MapPin size={14} /> {job.location}
                  </span>
                  <span>
                    <BriefcaseBusiness size={14} /> {job.type}
                  </span>
                  <span>
                    <Clock3 size={14} /> {job.salary}
                  </span>
                </div>
              </div>

              <button
                className="primary-button apply-button"
                onClick={() => onApply(String(job.id))}
                disabled={alreadyApplied}
              >
                {alreadyApplied ? "Applied" : "Apply"}
              </button>
            </article>
          );
        })}

        {visibleJobs.length === 0 && (
          <div className="panel empty-state">
            <SearchCheck size={30} />
            <h3>No matching jobs found</h3>
            <p>Try another keyword or select a different job type.</p>
          </div>
        )}
      </div>

      <p className="demo-disclaimer">
        Demo notice: these are sample job listings. The Apply action
        records an application in this browser only; it does not submit
        an application to an employer.
      </p>
    </section>
  );
}

/* APPLICATIONS PAGE */

function ApplicationsPage({
  appliedJobs,
  appliedCount,
  onFindJobs
}: {
  appliedJobs: Job[];
  appliedCount: number;
  onFindJobs: () => void;
}) {
  return (
    <section className="page-section">
      <div className="panel">
        <div className="eyebrow">
          <ClipboardList size={14} /> APPLICATION TRACKER
        </div>

        <h2>Your applications</h2>

        <p>
          Keep track of the opportunities you've applied for.
        </p>

        <div className="application-summary">
          <div className="snapshot-number">{appliedCount}</div>
          <div>
            <strong>Applications recorded</strong>
            <p>Saved locally in this browser</p>
          </div>
        </div>
      </div>

      {appliedJobs.length > 0 ? (
        <div className="job-list">
          {appliedJobs.map(job => (
            <article className="job-card" key={job.id}>
              <div className="company-logo">
                {job.company.slice(0, 1)}
              </div>

              <div className="job-details">
                <h3>{job.role}</h3>
                <strong className="company-name">
                  {job.company}
                </strong>

                <div className="job-meta">
                  <span>
                    <MapPin size={14} /> {job.location}
                  </span>
                  <span>
                    <BriefcaseBusiness size={14} /> {job.type}
                  </span>
                </div>
              </div>

              <span className="match-pill">Applied</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <BriefcaseBusiness size={32} />
          <h3>No applications yet</h3>
          <p>
            Find a role that interests you and select Apply.
            It will appear here.
          </p>

          <button className="primary-button" onClick={onFindJobs}>
            Find jobs <ArrowRight size={17} />
          </button>
        </div>
      )}

      <p className="demo-disclaimer">
        Demo notice: application records are stored in this browser
        and are not sent to employers or an external database.
      </p>
    </section>
  );
}

/* OVERVIEW DASHBOARD */

function OverviewDashboard({
  appliedCount,
  onFindJobs,
  onOpenApplications
}: {
  appliedCount: number;
  onFindJobs: () => void;
  onOpenApplications: () => void;
}) {
  return (
    <>
      <section className="stats-grid">
        <Stat
          title="Applications recorded"
          value={String(appliedCount).padStart(2, "0")}
          change="In this browser"
          icon={BriefcaseBusiness}
        />

        <Stat
          title="Interviews"
          value="03"
          change="Sample dashboard data"
          icon={UserRound}
        />

        <Stat
          title="Profile strength"
          value="85%"
          change="Demo estimate"
          icon={Target}
        />

        <Stat
          title="Jobs available"
          value={String(jobs.length).padStart(2, "0")}
          change="Sample opportunities"
          icon={SearchCheck}
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel jobs-panel">
          <div className="panel-heading">
            <div>
              <h2>Recommended opportunities</h2>
              <p>Explore roles that match your career goals.</p>
            </div>

            <button className="text-button" onClick={onFindJobs}>
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="job-list">
            {jobs.slice(0, 4).map(job => (
              <article className="job-card" key={job.id}>
                <div className="company-logo">
                  {job.company.slice(0, 1)}
                </div>

                <div className="job-details">
                  <div className="job-title-row">
                    <h3>{job.role}</h3>
                    <span className="match-pill">
                      {job.match}% match
                    </span>
                  </div>

                  <strong className="company-name">
                    {job.company}
                  </strong>

                  <div className="job-meta">
                    <span>
                      <MapPin size={14} /> {job.location}
                    </span>
                    <span>
                      <BriefcaseBusiness size={14} /> {job.type}
                    </span>
                    <span>
                      <Clock3 size={14} /> {job.salary}
                    </span>
                  </div>
                </div>

                <button
                  className="job-arrow"
                  aria-label={`View ${job.role}`}
                  onClick={onFindJobs}
                >
                  <ArrowUpRight size={19} />
                </button>
              </article>
            ))}
          </div>
        </div>

        <div className="panel side-panel">
          <div className="panel-heading">
            <div>
              <h2>Career snapshot</h2>
              <p>Your demo progress</p>
            </div>
          </div>

          <div className="snapshot-number">
            85<span>%</span>
          </div>

          <div className="progress-track">
            <div style={{ width: "85%" }} />
          </div>

          <p className="snapshot-caption">
            Profile completeness · Sample data
          </p>

          <div className="tip-card">
            <Sparkles size={20} />
            <strong>Make your next move</strong>

            <p>
              Explore opportunities and record the roles you apply for.
            </p>

            <button className="text-button" onClick={onFindJobs}>
              Explore opportunities <ArrowRight size={15} />
            </button>

            <button
              className="text-button"
              onClick={onOpenApplications}
              style={{ marginTop: 10 }}
            >
              View applications <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

/* REUSABLE STAT CARD */

function Stat({
  title,
  value,
  change,
  icon: Icon
}: {
  title: string;
  value: string;
  change: string;
  icon: ComponentType<{ size?: number }>;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <Icon size={19} />
      </div>

      <strong>{value}</strong>
      <small>{change}</small>
    </div>
  );
}

export default App;
