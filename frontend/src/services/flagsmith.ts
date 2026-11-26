
import flagsmith from "@flagsmith/flagsmith";

const environmentID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;

if (!environmentID) {
  throw new Error("Missing Flagsmith Development environment key");
}

function getUserIdentity(): string {
  const storageKey = "careerpilot_experiment_identity";
  let identity = localStorage.getItem(storageKey);

  if (!identity) {
    identity = `careerpilot_${crypto.randomUUID()}`;
    localStorage.setItem(storageKey, identity);
  }

  return identity;
}

export const userIdentity = getUserIdentity();

let initialized = false;

export type OnboardingAssignment =
  | "control"
  | "guided_onboarding";

export async function initializeFlagsmith(): Promise<void> {
  if (initialized) return;

  await flagsmith.init({
    environmentID,
    enableEvents: true,
  });

  await flagsmith.identify(userIdentity);

  initialized = true;

  console.log("Flagsmith initialized");
  console.log("CareerPilot identity:", userIdentity);
}

export function getOnboardingAssignment(): {
  experience: OnboardingAssignment;
  enrolled: boolean;
} {
  if (!initialized) {
    return {
      experience: "control",
      enrolled: false,
    };
  }

  const flag = flagsmith.getExperimentFlag(
    "onboarding_conversion_test"
  );

  if (!flag) {
    return {
      experience: "control",
      enrolled: false,
    };
  }

  const enrolled = flag.experiment?.inExperiment === true;

  const experience: OnboardingAssignment =
    enrolled && flag.enabled && flag.value === "guided_onboarding"
      ? "guided_onboarding"
      : "control";

  return { experience, enrolled };
}

export async function trackFirstActionCompleted(): Promise<boolean> {
  if (!initialized) return false;

  const assignment = getOnboardingAssignment();

  if (!assignment.enrolled) return false;

  const storageKey = "careerpilot_first_action_completed";

  if (localStorage.getItem(storageKey)) return false;

  flagsmith.trackEvent("first_action_completed", {
    identifier: userIdentity,
  });

  await flagsmith.flushEvents();

  localStorage.setItem(storageKey, "true");

  console.log("First action conversion event submitted");

  return true;
}

export default flagsmith;
