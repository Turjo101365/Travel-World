// https://vite.dev/guide/env-and-mode.html
//
// Where the Laravel API lives.
// - Set VITE_BACKEND_ENDPOINT when the frontend and API are deployed separately.
// - Leave it empty when one server serves both (the Docker image does this):
//   the app then calls the API on its own domain.
const sameOrigin = typeof window !== 'undefined' ? window.location.origin : '';

const configuredBackendEndpoint = (import.meta.env.VITE_BACKEND_ENDPOINT || '').trim() || sameOrigin;

// A production build must never call localhost; fall back to its own domain instead.
const backendEndpoint =
  import.meta.env.PROD && /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(configuredBackendEndpoint)
    ? sameOrigin
    : configuredBackendEndpoint;

export const secrets = {
  backendEndpoint,
};
