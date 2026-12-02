import { createRemoteJWKSet, jwtVerify } from "jose";

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}
interface D1Database {
  prepare(query: string): D1Statement;
}
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB: D1Database;
  FIREBASE_PROJECT_ID: string;
}

type WorkspacePayload = {
  projects: unknown[];
  assets: unknown[];
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
let jwksIssuer = "";

async function getOwner(request: Request, env: Env): Promise<string | null> {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  if (!token || !projectId) return null;
  const issuer = `https://securetoken.google.com/${projectId}`;
  try {
    if (!jwks || jwksIssuer !== issuer) {
      jwks = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
      jwksIssuer = issuer;
    }
    const verified = await jwtVerify(token, jwks, { issuer, audience: projectId });
    const email = verified.payload.email;
    return typeof email === "string" ? email.toLowerCase() : null;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    const owner = await getOwner(request, env);
    if (!owner) return json({ error: "unauthorized", message: "Firebase sign-in required. Send a Firebase ID token in the Authorization: Bearer header." }, 401);

    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        const result = await env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
        return json({ ok: result?.ok === 1, storage: "cloudflare-d1" });
      } catch {
        return json({ ok: false, storage: "cloudflare-d1", error: "database_unavailable" }, 503);
      }
    }

    if (url.pathname === "/api/workspace" && request.method === "GET") {
      try {
        const row = await env.DB.prepare(
          "SELECT data_json, updated_at FROM workspace_snapshots WHERE owner_email = ?"
        ).bind(owner).first<{ data_json: string; updated_at: string }>();
        if (!row) return json({ workspace: null, updatedAt: null, storage: "cloudflare-d1" });
        return json({ workspace: JSON.parse(row.data_json), updatedAt: row.updated_at, storage: "cloudflare-d1" });
      } catch {
        return json({ error: "read_failed", message: "Could not read workspace from D1." }, 500);
      }
    }

    if (url.pathname === "/api/workspace" && request.method === "PUT") {
      let payload: { workspace?: WorkspacePayload };
      try { payload = await request.json() as { workspace?: WorkspacePayload }; }
      catch { return json({ error: "invalid_json" }, 400); }

      const workspace = payload.workspace;
      if (!workspace || !Array.isArray(workspace.projects) || !Array.isArray(workspace.assets)) {
        return json({ error: "invalid_workspace", message: "Expected projects[] and assets[] arrays." }, 422);
      }
      if (JSON.stringify(workspace).length > 2_000_000) {
        return json({ error: "payload_too_large", message: "Workspace JSON limit is 2 MB." }, 413);
      }

      const now = new Date().toISOString();
      try {
        await env.DB.prepare(`
          INSERT INTO workspace_snapshots (owner_email, data_json, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(owner_email) DO UPDATE SET
            data_json = excluded.data_json,
            updated_at = excluded.updated_at
        `).bind(owner, JSON.stringify(workspace), now).run();
        return json({ saved: true, updatedAt: now, storage: "cloudflare-d1" });
      } catch {
        return json({ error: "write_failed", message: "Could not save workspace to D1." }, 500);
      }
    }

    return json({ error: "not_found" }, 404);
  }
};
