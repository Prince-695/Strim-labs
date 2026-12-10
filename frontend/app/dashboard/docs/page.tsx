"use client"

import * as React from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import {
  BookOpen,
  Rocket,
  Activity,
  Terminal,
  Copy,
  Check,
  ExternalLink,
  Code2,
  Layers,
  ShieldCheck,
  Zap,
  Server,
  ArrowRight,
  Flame,
  Gauge,
  Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { PageHeader } from "@/components/shell/page-header"
import { CornerCrosshairs } from "@/components/landing/corner-crosshairs"
import { projectApi } from "@/lib/project-api"
import { useUIStore } from "@/lib/stores/ui-store"

type DocTab = "monitoring" | "loadtesting" | "wordly" | "quickstart"

export default function DocsPage() {
  const [activeTab, setActiveTab] = React.useState<DocTab>("monitoring")
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null)
  const { currentOrgId, currentProjectId } = useUIStore()

  // Fetch projects to dynamically inject active project key
  const { data: projectsRes } = useQuery({
    queryKey: ["projects_list", currentOrgId],
    queryFn: () => projectApi.list(currentOrgId!),
    enabled: Boolean(currentOrgId),
  })

  const projects = projectsRes?.data || []
  const activeProject =
    projects.find((p) => p.id === currentProjectId) || projects[0]
  const apiKey = "strim_live_YOUR_PROJECT_API_KEY"
  const projectId = activeProject?.id || "proj_wordly_demo"

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(id)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const nextJsSnippet = `// 1. Install SDK: npm install @strim-labs/node
// 2. Add to .env.local:
// STRIM_API_KEY=${apiKey}
// STRIM_ENDPOINT=https://api.strimlabs.com
// STRIM_SERVICE=wordly-service

// 3. Wrap any Next.js App Router handler in 1 line:
import { NextRequest, NextResponse } from 'next/server';
import { withStrim } from '@strim-labs/node';

export const GET = withStrim(async (req: NextRequest) => {
  return NextResponse.json({ status: 'ok' });
}, { route: '/api/health' });`

  const wordlyRouteSnippet = `// app/api/guess/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { withStrim } from '@strim-labs/node';

export const POST = withStrim(async (req: NextRequest) => {
  const body = await req.json();
  const guess = body.guess?.trim().toUpperCase();

  if (!guess || guess.length !== 5) {
    return NextResponse.json(
      { error: 'Wordly guess must be 5 letters' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    status: 'VALID',
    guess,
    match: guess === 'CRANE' ? 'CORRECT' : 'INCORRECT',
  });
}, { route: '/api/guess' });`

  const curlIngestSnippet = `curl -X POST https://api.strimlabs.com/v1/ingest/events \\
  -H "X-API-Key: ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "service": "wordly-service",
    "events": [
      {
        "ts": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",
        "method": "POST",
        "path": "/api/guess",
        "route": "/api/guess",
        "status": 200,
        "duration_ms": 14.5
      }
    ]
  }'`

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <PageHeader
        title="Documentation & Guides"
        description="Comprehensive guides for onboarding live traffic telemetry and executing server load tests entirely from the Strim Labs frontend."
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Documentation" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/dashboard/runner" />}
              className="font-mono text-xs"
            >
              <Rocket className="mr-1.5 size-3.5 text-brand" />
              Open Load Runner
            </Button>
            <Button
              size="sm"
              render={<Link href="/dashboard/metrics" />}
              className="font-mono text-xs"
            >
              <Activity className="mr-1.5 size-3.5" />
              Live Observability
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <Button
          variant={activeTab === "monitoring" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTab("monitoring")}
          className="font-mono text-xs"
        >
          <Activity className="mr-1.5 size-3.5" />
          Live Monitoring & Telemetry
        </Button>
        <Button
          variant={activeTab === "loadtesting" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTab("loadtesting")}
          className="font-mono text-xs"
        >
          <Flame className="mr-1.5 size-3.5" />
          E2E Server Load Testing
        </Button>
        <Button
          variant={activeTab === "wordly" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTab("wordly")}
          className="font-mono text-xs"
        >
          <Code2 className="mr-1.5 size-3.5" />
          Next.js "Wordly" E2E Guide
        </Button>
        <Button
          variant={activeTab === "quickstart" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTab("quickstart")}
          className="font-mono text-xs"
        >
          <Sparkles className="mr-1.5 size-3.5" />
          Frontend-Only Onboarding
        </Button>
      </div>

      {/* Active Project Hint */}
      {activeProject && (
        <div className="flex items-center justify-between rounded border border-border-subtle bg-surface-raised/40 px-4 py-2 font-mono text-xs">
          <div className="flex items-center gap-2 text-foreground-muted">
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            <span>Active Project Context:</span>
            <span className="font-semibold text-foreground">
              {activeProject.name}
            </span>
            <span className="text-foreground-muted/60">
              ({activeProject.id})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-foreground-muted">API Key:</span>
            <code className="rounded bg-black/40 px-1.5 py-0.5 text-brand">
              {apiKey.slice(0, 12)}...
            </code>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => handleCopy(apiKey, "top-key")}
              title="Copy Project API Key"
            >
              {copiedKey === "top-key" ? (
                <Check className="size-3 text-emerald-400" />
              ) : (
                <Copy className="size-3 text-foreground-muted" />
              )}
            </Button>
          </div>
        </div>
      )}

      {/* TAB 1: Live Monitoring */}
      {activeTab === "monitoring" && (
        <div className="space-y-6 font-mono text-sm">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="relative overflow-hidden border-border bg-surface">
              <CornerCrosshairs />
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <div className="flex size-5 items-center justify-center rounded bg-brand/10 text-brand">
                    1
                  </div>
                  <span>Create Project</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Generate project credentials in Strim Labs.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-foreground-muted">
                Navigate to{" "}
                <Link
                  href="/dashboard/projects"
                  className="text-brand underline"
                >
                  Projects
                </Link>
                , create your application container (e.g. <code>Wordly</code>),
                and copy the Project API Key.
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-border bg-surface">
              <CornerCrosshairs />
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <div className="flex size-5 items-center justify-center rounded bg-brand/10 text-brand">
                    2
                  </div>
                  <span>Mount Telemetry</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Non-blocking background batching.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-foreground-muted">
                Use <code>@strim-labs/node</code> in Next.js/Express or{" "}
                <code>strim-labs</code> in Python. Events are buffered in memory
                and flushed periodically.
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-border bg-surface">
              <CornerCrosshairs />
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <div className="flex size-5 items-center justify-center rounded bg-brand/10 text-brand">
                    3
                  </div>
                  <span>Live Observability</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Real-time SSE metrics and discovery.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-foreground-muted">
                As requests hit your app, endpoints are discovered automatically
                in{" "}
                <Link
                  href="/dashboard/endpoints"
                  className="text-brand underline"
                >
                  Endpoints
                </Link>{" "}
                and metrics stream live into{" "}
                <Link
                  href="/dashboard/metrics"
                  className="text-brand underline"
                >
                  Metrics
                </Link>
                .
              </CardContent>
            </Card>
          </div>

          {/* Next.js & Node Code Section */}
          <Card className="relative overflow-hidden border-border bg-surface">
            <CornerCrosshairs />
            <CardHeader className="flex flex-row items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Code2 className="size-4 text-brand" />
                  <span>Next.js App Router Telemetry (TypeScript)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  High-performance wrapper with zero overhead and automatic 5xx
                  error tracking.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(nextJsSnippet, "snippet-next")}
                className="font-mono text-xs"
              >
                {copiedKey === "snippet-next" ? (
                  <>
                    <Check className="mr-1.5 size-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 size-3.5" />
                    Copy Code
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              <pre className="overflow-x-auto rounded border border-border-subtle bg-black/60 p-4 font-mono text-xs leading-relaxed text-foreground-muted">
                <code>{nextJsSnippet}</code>
              </pre>
            </CardContent>
          </Card>

          {/* cURL Raw Ingestion */}
          <Card className="relative overflow-hidden border-border bg-surface">
            <CornerCrosshairs />
            <CardHeader className="flex flex-row items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Terminal className="size-4 text-brand" />
                  <span>Direct HTTP Ingestion (`POST /v1/ingest/events`)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Send raw telemetry directly without any SDK.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(curlIngestSnippet, "snippet-curl")}
                className="font-mono text-xs"
              >
                {copiedKey === "snippet-curl" ? (
                  <>
                    <Check className="mr-1.5 size-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 size-3.5" />
                    Copy cURL
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              <pre className="overflow-x-auto rounded border border-border-subtle bg-black/60 p-4 font-mono text-xs leading-relaxed text-foreground-muted">
                <code>{curlIngestSnippet}</code>
              </pre>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: Load Testing */}
      {activeTab === "loadtesting" && (
        <div className="space-y-6 font-mono text-sm">
          <Card className="relative overflow-hidden border-border bg-surface">
            <CornerCrosshairs />
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Rocket className="size-5 text-brand" />
                <span>Configuring Server Load Tests from the Frontend</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Execute controlled, high-concurrency HTTP stress runs directly
                against your application.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-2 text-xs">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded bg-brand/10 font-bold text-brand">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">
                      Open Load Runner
                    </h4>
                    <p className="mt-1 leading-relaxed text-foreground-muted">
                      Go to{" "}
                      <Link
                        href="/dashboard/runner"
                        className="text-brand underline"
                      >
                        Testing &rarr; Load Runner
                      </Link>{" "}
                      in the dashboard.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded bg-brand/10 font-bold text-brand">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">
                      Target Specification
                    </h4>
                    <p className="mt-1 leading-relaxed text-foreground-muted">
                      Provide the exact endpoint URL (e.g.{" "}
                      <code>http://localhost:3001/api/guess</code> or your
                      deployed URL), HTTP Method (<code>GET</code>,{" "}
                      <code>POST</code>, etc.), and request body.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded bg-brand/10 font-bold text-brand">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">
                      Select Load Profile
                    </h4>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded border border-border-subtle bg-surface-raised/40 p-2.5">
                        <span className="font-bold text-foreground">
                          Ramp-up
                        </span>
                        : Gradually increments concurrent virtual users to find
                        where latency begins degrading.
                      </div>
                      <div className="rounded border border-border-subtle bg-surface-raised/40 p-2.5">
                        <span className="font-bold text-foreground">
                          Constant
                        </span>
                        : Sustains steady concurrency (e.g. 25 users for 60s) to
                        evaluate server endurance and memory leaks.
                      </div>
                      <div className="rounded border border-border-subtle bg-surface-raised/40 p-2.5">
                        <span className="font-bold text-foreground">Spike</span>
                        : Sends an immediate flood of traffic to verify
                        cold-start latency and autoscaling behavior.
                      </div>
                      <div className="rounded border border-border-subtle bg-surface-raised/40 p-2.5">
                        <span className="font-bold text-foreground">
                          Stress
                        </span>
                        : Pushes past rated limits to discover hard server
                        failure thresholds.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded bg-brand/10 font-bold text-brand">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">
                      Analyze Live Execution & Results
                    </h4>
                    <p className="mt-1 leading-relaxed text-foreground-muted">
                      During the run, observe real-time charts in{" "}
                      <Link
                        href="/dashboard/runs"
                        className="text-brand underline"
                      >
                        Test Runs
                      </Link>
                      :
                    </p>
                    <ul className="mt-2 list-inside list-disc space-y-1 text-foreground-muted">
                      <li>
                        <strong>Throughput (RPS)</strong>: Requests successfully
                        handled per second.
                      </li>
                      <li>
                        <strong>Latency Percentiles (p50, p95, p99)</strong>:
                        Tail latency experienced by real users.
                      </li>
                      <li>
                        <strong>Error Rate</strong>: Percentage of 4xx and 5xx
                        responses.
                      </li>
                      <li>
                        <strong>Capacity Score</strong>: Automatically computed
                        capacity rating in{" "}
                        <Link
                          href="/dashboard/capacity"
                          className="text-brand underline"
                        >
                          Capacity Analysis
                        </Link>
                        .
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: Next.js Wordly E2E Walkthrough */}
      {activeTab === "wordly" && (
        <div className="space-y-6 font-mono text-sm">
          <Card className="relative overflow-hidden border-border bg-surface">
            <CornerCrosshairs />
            <CardHeader className="flex flex-row items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sparkles className="size-4 text-brand" />
                  <span>Wordly App: `app/api/guess/route.ts`</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Full route handler instrumented with @strim-labs/node for the
                  Wordly 5-letter word game.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(wordlyRouteSnippet, "snippet-wordly")}
                className="font-mono text-xs"
              >
                {copiedKey === "snippet-wordly" ? (
                  <>
                    <Check className="mr-1.5 size-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 size-3.5" />
                    Copy Handler
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              <pre className="overflow-x-auto rounded border border-border-subtle bg-black/60 p-4 font-mono text-xs leading-relaxed text-foreground-muted">
                <code>{wordlyRouteSnippet}</code>
              </pre>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-border bg-surface">
            <CornerCrosshairs />
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-foreground">
                E2E Testing Procedure for Wordly
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-foreground-muted">
              <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                <span className="font-semibold text-foreground">
                  Step 1 &middot; Generate Initial Traffic
                </span>
                <p className="mt-1">
                  Start Wordly (<code>npm run dev -- -p 3001</code>) and send 2
                  guesses (1 valid, 1 invalid).
                </p>
              </div>

              <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                <span className="font-semibold text-foreground">
                  Step 2 &middot; Check API Discovery
                </span>
                <p className="mt-1">
                  Open{" "}
                  <Link
                    href="/dashboard/endpoints"
                    className="text-brand underline"
                  >
                    Endpoints
                  </Link>
                  . You will see <code>POST /api/guess</code> automatically
                  registered with route discovery metadata.
                </p>
              </div>

              <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                <span className="font-semibold text-foreground">
                  Step 3 &middot; Execute Stress Test from Load Runner
                </span>
                <p className="mt-1">
                  Open{" "}
                  <Link
                    href="/dashboard/runner"
                    className="text-brand underline"
                  >
                    Load Runner
                  </Link>
                  , target <code>http://localhost:3001/api/guess</code> with
                  payload <code>{`{"guess": "REACT"}`}</code>, 25 concurrent
                  users for 30s. Observe p95 latency and peak RPS live in Strim
                  Labs!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: Frontend-Only Quickstart */}
      {activeTab === "quickstart" && (
        <div className="space-y-6 font-mono text-sm">
          <Card className="relative overflow-hidden border-border bg-surface">
            <CornerCrosshairs />
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                Complete Frontend-Only Workflow
              </CardTitle>
              <CardDescription className="text-xs">
                Zero terminal commands required for configuring projects and
                running tests.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span className="rounded bg-brand/10 px-1.5 py-0.5 text-brand">
                      1
                    </span>
                    Projects Management
                  </div>
                  <p className="mt-1 text-foreground-muted">
                    Create organizations and projects directly in the UI. Domain
                    verification status updates automatically.
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    render={<Link href="/dashboard/projects" />}
                    className="mt-2 h-auto p-0 text-xs text-brand"
                  >
                    Go to Projects &rarr;
                  </Button>
                </div>

                <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span className="rounded bg-brand/10 px-1.5 py-0.5 text-brand">
                      2
                    </span>
                    One-Click Middleware Modal
                  </div>
                  <p className="mt-1 text-foreground-muted">
                    Open Integrations &rarr; "Add Live Traffic Telemetry" to
                    copy pre-filled code with your exact project API key.
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    render={<Link href="/dashboard/integrations" />}
                    className="mt-2 h-auto p-0 text-xs text-brand"
                  >
                    Go to Integrations &rarr;
                  </Button>
                </div>

                <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span className="rounded bg-brand/10 px-1.5 py-0.5 text-brand">
                      3
                    </span>
                    Load Runner Dashboard
                  </div>
                  <p className="mt-1 text-foreground-muted">
                    Point-and-click interface to configure concurrency, ramp-up
                    schedules, target headers, and payloads.
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    render={<Link href="/dashboard/runner" />}
                    className="mt-2 h-auto p-0 text-xs text-brand"
                  >
                    Go to Load Runner &rarr;
                  </Button>
                </div>

                <div className="rounded border border-border-subtle bg-surface-raised/40 p-3">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span className="rounded bg-brand/10 px-1.5 py-0.5 text-brand">
                      4
                    </span>
                    Real-Time Telemetry & Capacity
                  </div>
                  <p className="mt-1 text-foreground-muted">
                    Inspect SSE live metrics, endpoint latencies, degradation
                    thresholds, and bottleneck diagnostics.
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    render={<Link href="/dashboard/capacity" />}
                    className="mt-2 h-auto p-0 text-xs text-brand"
                  >
                    Go to Capacity Analysis &rarr;
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
