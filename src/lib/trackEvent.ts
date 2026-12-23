export type AnalyticsEvent =
  | 'Demo upload started'
  | 'Demo upload resumed successfully'
  | 'Implementation chosen'

type Plausible = (
  event: string,
  options?: { props?: Record<string, string> },
) => void

declare global {
  interface Window {
    plausible?: Plausible
  }
}

/** Analytics are optional: blockers may prevent the Plausible script from loading. */
export function trackEvent(
  event: AnalyticsEvent,
  props?: Record<string, string>,
) {
  window.plausible?.(event, props && { props })
}
