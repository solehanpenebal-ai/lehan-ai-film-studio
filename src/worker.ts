interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// Workspace data is stored directly in Firebase Firestore.
// This Worker is only a static-asset host; it does not proxy or persist user data.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return env.ASSETS.fetch(request);
  }
};
