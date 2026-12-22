export const UMAMI_DOMAINS = 'tjhorwood.com,www.tjhorwood.com';

const requestsDoNotTrack = (value) =>
  value === '1' || value === 1 || value === 'yes';

// Called only after hydration: opted-out visitors never request the tracker.
export function getUmamiScriptProps({
  environment,
  websiteId,
  hostname,
  navigator = {},
  doNotTrack,
}) {
  if (
    environment !== 'production' ||
    !websiteId?.trim() ||
    !UMAMI_DOMAINS.split(',').includes(hostname) ||
    navigator.globalPrivacyControl === true ||
    [doNotTrack, navigator.doNotTrack, navigator.msDoNotTrack].some(
      requestsDoNotTrack,
    )
  ) {
    return null;
  }

  return {
    'data-do-not-track': 'true',
    'data-domains': UMAMI_DOMAINS,
    'data-host-url': 'https://analytics.tjhorwood.com',
    'data-website-id': websiteId.trim(),
    defer: true,
    id: 'umami-analytics',
    src: 'https://analytics.tjhorwood.com/script.js',
    strategy: 'afterInteractive',
  };
}
