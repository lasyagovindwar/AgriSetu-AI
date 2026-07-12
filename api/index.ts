// Vercel serverless entry point.
//
// This imports the pre-bundled Express app produced by
// `artifacts/api-server/build.vercel.mjs` (run as part of the Vercel build
// command -- see /vercel.json). The bundle has all its dependencies inlined,
// so this file has no bare-specifier imports that pnpm's strict workspace
// resolution would need to resolve.
//
// Express app instances are callable as (req, res) => void, which is exactly
// the signature Vercel's Node.js runtime expects from a function handler.
import type { IncomingMessage, ServerResponse } from "node:http";

let appPromise: Promise<any> | null = null;

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  if (!appPromise) {
    appPromise = import("../artifacts/api-server/dist/vercel.mjs").then(
      (mod) => mod.default,
    );
  }
  const app = await appPromise;
  return app(req, res);
}
