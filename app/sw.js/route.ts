import { serviceWorkerSource } from "@/infrastructure/service-worker-source"

// Rendered once at build time; the version changes with every deployment.
export const dynamic = "force-static"

const version =
  process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? new Date().toISOString()

export function GET() {
  return new Response(serviceWorkerSource(version), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      // Browsers must always revalidate the worker so updates reach installed apps.
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  })
}
