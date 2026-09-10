// Analytics — a.i./plan/tech-stack.md §5, a.i./plan/proposal.md §6.
// A lightweight track(event, props) wrapper, per tech-stack.md §5's own
// framing ("PostHog is a reasonable default... not a commitment"). Batches
// via PostHog's own client-side queueing rather than firing one network call
// per event.
//
// No PostHog project exists yet — that's an account the user provisions, not
// something this build can create — so without VITE_POSTHOG_KEY set, this
// degrades to a dev-console log instead of erroring or silently no-op-ing
// forever. Set VITE_POSTHOG_KEY (and optionally VITE_POSTHOG_HOST) in a
// .env.local to light it up for real. posthog-js is dynamically imported so
// it never bloats the bundle for players when no key is configured.

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const POSTHOG_HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ?? 'https://us.i.posthog.com';

let client: typeof import('posthog-js').default | null = null;
let clientLoading: Promise<void> | null = null;

function ensureInit(): Promise<void> {
  if (client || !POSTHOG_KEY) return Promise.resolve();
  if (!clientLoading) {
    clientLoading = import('posthog-js').then(({ default: posthog }) => {
      posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        capture_pageview: false,
        autocapture: false,
        persistence: 'localStorage',
      });
      client = posthog;
    });
  }
  return clientLoading;
}

export function track(event: string, props?: Record<string, unknown>): void {
  if (!POSTHOG_KEY) {
    if (import.meta.env.DEV) console.debug('[analytics]', event, props ?? {});
    return;
  }
  void ensureInit().then(() => client?.capture(event, props));
}
