import flagsmith from '@flagsmith/flagsmith'

const identityStorageKey = 'careerpilot.flagsmith.identity'
const completionStorageKey = 'careerpilot.first_action_completed'
const experimentFlag = 'onboarding_conversion_test'
const conversionEvent = 'first_action_completed'

function getIdentity(): string {
  const existingIdentity = window.localStorage.getItem(identityStorageKey)
  if (existingIdentity) {
    return existingIdentity
  }

  const identity = `candidate_${window.crypto.randomUUID()}`
  window.localStorage.setItem(identityStorageKey, identity)
  return identity
}

export async function initializeFlagsmith(): Promise<void> {
  const environmentID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY
  if (!environmentID) {
    throw new Error('VITE_FLAGSMITH_ENVIRONMENT_KEY is not configured.')
  }

  await flagsmith.init({ environmentID, enableEvents: true })
  await flagsmith.identify(getIdentity())
  window.addEventListener('pagehide', () => {
    void flushFlagsmithEvents()
  })
}

export async function completeFirstAction(): Promise<void> {
  if (window.localStorage.getItem(completionStorageKey)) {
    return
  }

  flagsmith.trackEvent(conversionEvent)
  window.localStorage.setItem(completionStorageKey, 'true')
  await flushFlagsmithEvents()
}

async function flushFlagsmithEvents(): Promise<void> {
  try {
    await flagsmith.flushEvents()
  } catch (error) {
    console.error('Unable to flush Flagsmith events.', error)
  }
}

export { experimentFlag, flagsmith }
