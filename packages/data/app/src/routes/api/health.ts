/**
 * @file packages/data/app/src/routes/api/health.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export async function GET() {
  return Response.json({ ok: true, app: "stats" })
}
