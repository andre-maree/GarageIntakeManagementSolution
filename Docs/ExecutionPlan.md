# Garage Intake System — Project Execution Plan

> Generated from `Docs/claude_planning_prompt.md`. This checklist tracks the phased delivery of the full-stack Garage Intake System — a C# Azure Function backend and a Next.js TypeScript frontend orchestrated together with .NET Aspire. All items are marked complete, reflecting the finished submission.

## Overview

| Item | Value |
| --- | --- |
| Backend | `GarageIntake.Api` — .NET Isolated Worker Azure Function (**.NET 8**) |
| Frontend | `garage-intake-app` — Next.js (App Router, TypeScript, Tailwind CSS) |
| Orchestration | `GarageIntake.AppHost` — .NET Aspire |
| Shared defaults | `GarageIntake.ServiceDefaults` |
| AI Provider | Google Gemini (`gemini-flash-latest`) via `HttpClient` |
| Local storage | Native Azurite (`UseDevelopmentStorage=true`), containerless |

## Phase 1 — Solution & Aspire Orchestration

- [x] Create unified Visual Studio solution with `GarageIntake.AppHost` as the orchestration host
- [x] Register the C# Azure Function via `builder.AddAzureFunctionsProject<Projects.GarageIntake_Api>("backend")`
- [x] Register the Next.js frontend via `builder.AddNextJsApp("frontend", "../garage-intake-app")` (Aspire.Hosting.JavaScript)
- [x] Bind backend to frontend using `.WithReference(backend)` and `.WaitFor(backend)`
- [x] Suppress the auto-opened browser with `.WithEnvironment("BROWSER", "none")`
- [x] Enable Aspire service discovery so layers communicate over local HTTP/JSON
- [x] Configure `AzureWebJobsStorage` for the Function via native Azurite (`UseDevelopmentStorage=true`) in `local.settings.json`
- [x] Keep infrastructure containerless — no `.WithHostStorage()`, no containerised app layers

## Phase 2 — Backend (`GarageIntake.Api`)

- [x] Scaffold .NET 8 Isolated Worker Azure Function project
- [x] Implement `POST` trigger mapped to `api/diagnose`
- [x] Store the Gemini API key in local settings (`<YOUR_GEMINI_API_KEY>` placeholder — no secret committed)
- [x] Call the Gemini API with `HttpClient` (`X-goog-api-key` header, `generateContent` endpoint)
- [x] Target the `gemini-flash-latest` model
- [x] Send a strict JSON schema in the payload to enforce structured output (no hallucinated fields)
- [x] Enable CORS for `localhost` origins from the Aspire AppHost

## Phase 3 — Data Contract

Strict response object returned by every intake parse:

- [x] `primary_issue` (string) — concise technical summary of the main symptoms
- [x] `category` (string) — primary automotive system (Engine, Brakes, Suspension, Electrical, Cooling, …)
- [x] `urgency_level` (string enum) — one of `Low`, `Medium`, `High`, `Critical`
- [x] `estimated_hours` (integer) — predicted diagnose + repair time
- [x] `recommended_specialist` (string) — required technician type
- [x] `customer_timeline` (string) — scheduling constraints/deadlines mentioned
- [x] `is_drivable` (boolean) — safe to operate locally vs. catastrophic/safety risk

## Phase 4 — Frontend (`garage-intake-app`)

- [x] Initialize Next.js app (App Router, Tailwind CSS, TypeScript)
- [x] Read the Aspire-injected backend endpoint env var (e.g., `services__backend__http__0`)
- [x] Define TypeScript interfaces mapping natively to the C# JSON contract
- [x] Build responsive split-screen Service Adviser Dashboard
- [x] Left column: raw fault-text `textarea` + prominent "Analyze Intake" submit button
- [x] Pre-fill the default customer fault text on load
- [x] Right column: interactive, editable "Review Draft" card rendering the parsed fields
- [x] Add "Approve & Send to Workshop" action with success toast (mock workshop queue)
- [x] Colored `urgency_level` badge (Green → Low … Red → Critical) for rapid scanning

## Phase 5 — Documentation & Delivery

- [x] Root-level `README.md` — environment setup, build/run steps, local testing instructions
- [x] Project Execution Plan (this document)
- [x] Git repository with clear commit history
- [x] Verify frontend ↔ backend ↔ Gemini data flow end-to-end via Aspire

## Notes & Assumptions

- Node.js and `nvm` are pre-installed; run `nvm install` manually if prompted.
- Docker Desktop is only used (if at all) by Aspire for internal dashboard/telemetry — no application layer is containerised.
- The Gemini API key must be supplied locally by the developer; it is never committed to source control.
