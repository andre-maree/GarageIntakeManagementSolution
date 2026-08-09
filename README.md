# Garage Intake Management System

An AI-powered garage intake assistant that transforms free-text customer vehicle
fault descriptions into structured, actionable information for service advisers.

The application is a full-stack solution orchestrated with **.NET Aspire**:

- **Backend** — a .NET 8 Isolated Worker **Azure Function** that calls the
  **Google Gemini** API with a strict JSON schema to parse fault descriptions.
- **Frontend** — a **Next.js** (App Router, TypeScript, Tailwind CSS) Service
  Adviser Dashboard.
- **Orchestration** — a **.NET Aspire AppHost** launches both projects, wires
  service discovery, and provides a telemetry dashboard.

---

## Architecture

```
                +-------------------------------+
                |   GarageIntake.AppHost         |
                |   (.NET Aspire orchestrator)   |
                +---------------+---------------+
                                |
            launches & wires    |    service discovery
            +-------------------+-------------------+
            |                                       |
            v                                       v
+-----------------------+              +---------------------------+
|  garage-intake-app     |  HTTP/JSON  |  GarageIntake.Api          |
|  (Next.js frontend)    | ----------> |  (Azure Function backend)  |
|  Service Adviser UI    |  /api/      |  POST /api/diagnose        |
+-----------------------+              +-------------+-------------+
                                                     |
                                                     | HTTPS + X-goog-api-key
                                                     v
                                       +---------------------------+
                                       |  Google Gemini API         |
                                       |  gemini-flash-latest       |
                                       |  (strict JSON schema)      |
                                       +---------------------------+
```

**Data flow:** The Next.js app posts the raw customer description to the Azure
Function (`/api/diagnose`). The function calls Gemini with a strict response
schema, guaranteeing the seven structured fields, then returns them to the UI.

---

## Data Contract

Every analysis returns a strict JSON object:

| Field                    | Type                                      | Description                                                        |
| ------------------------ | ----------------------------------------- | ------------------------------------------------------------------ |
| `primary_issue`          | string                                    | Concise technical summary of the main symptoms.                    |
| `category`               | string                                    | Primary automotive system (Engine, Brakes, Electrical, …).         |
| `urgency_level`          | `Low` \| `Medium` \| `High` \| `Critical` | Severity classification.                                           |
| `estimated_hours`        | integer                                   | Predicted diagnose + repair time.                                  |
| `recommended_specialist` | string                                    | Technician type (Master Mechanic, Auto Electrician, …).            |
| `customer_timeline`      | string                                    | Any scheduling constraints / deadlines mentioned.                  |
| `is_drivable`            | boolean                                   | `true` if safe to operate, `false` if a safety hazard is inferred. |

---

## Prerequisites

- **Visual Studio 2022/2026** (or the **.NET 8 SDK** + **.NET 10 SDK** for the
  Aspire AppHost) with the **.NET Aspire** workload.
- **Node.js** (LTS) and **npm** — installed and on your `PATH`.
- **Azurite** — the storage emulator (bundled with Visual Studio; used for
  `AzureWebJobsStorage` via `UseDevelopmentStorage=true`).
- **Docker Desktop** — optional, only used by the Aspire dashboard/telemetry.

---

## Project Structure

```
GarageIntakeManagementSolution/
├── GarageIntake.AppHost/          # .NET Aspire orchestrator (startup project)
│   └── AppHost.cs
├── GarageIntake.ServiceDefaults/  # Shared Aspire OpenTelemetry / health defaults
├── GarageIntake.Api/              # .NET 8 Isolated Azure Function backend
│   ├── DiagnoseFunction.cs        # POST /api/diagnose -> Gemini
│   ├── Models/                    # DiagnoseRequest / DiagnoseResult
│   ├── host.json                  # CORS + route prefix
│   └── local.settings.json        # Gemini API key + storage settings
└── garage-intake-app/             # Next.js frontend (App Router, TS, Tailwind)
    ├── app/page.tsx               # Split-screen Service Adviser dashboard
    ├── components/                # IntakeForm + ReviewCard
    ├── types/diagnose.ts          # TypeScript data contract
    └── next.config.ts             # /api proxy via Aspire service discovery
```

---

## Running the Application (recommended: via Aspire)

1. Open `GarageIntakeManagementSolution.slnx` in Visual Studio.
2. Ensure **GarageIntake.AppHost** is set as the startup project.
3. Start **Azurite** (Visual Studio starts it automatically for the Functions
   project; or run `azurite` from a terminal).
4. Press **F5** (or `dotnet run --project GarageIntake.AppHost`).
5. The **Aspire dashboard** opens. From there you can open the **frontend**
   endpoint and watch logs/telemetry for both services.

Aspire automatically:

- Starts the Azure Function backend and the Next.js dev server.
- Injects the backend URL into the frontend via service discovery
  (`services__backend__http__0`), which `next.config.ts` uses to proxy `/api/*`.

### Running the frontend standalone (without Aspire)

```bash
cd garage-intake-app
npm install
# Point the frontend at your running backend (default: http://localhost:7071)
$env:NEXT_PUBLIC_BACKEND_URL = "http://localhost:7071"   # PowerShell
npm run dev
```

The backend must be running separately (e.g. `func start` in `GarageIntake.Api`
or F5 on that project) at the URL set in `NEXT_PUBLIC_BACKEND_URL`.

---

## Configuration

Your Gemini AI API key must be added as a parameter in the running Aspire
dashboard. When you start the **GarageIntake.AppHost**, the Aspire dashboard
prompts for the `GeminiApiKey` parameter (defined in `AppHost.cs`); enter your
key there and Aspire injects it into the backend as the `GeminiApiKey`
environment variable. The backend reads it via `IConfiguration` and sends it to
Gemini using the `X-goog-api-key` header.

To avoid re-entering the key on every run, you can persist it in the AppHost's
user secrets:

```bash
cd GarageIntake.AppHost
dotnet user-secrets set "Parameters:GeminiApiKey" "YOUR_GEMINI_API_KEY"
```

When running the Functions project standalone (without Aspire), the key is read
from `GarageIntake.Api/local.settings.json` under `GeminiApiKey` instead.

Rotate this key for any real deployment and never commit production secrets.

---

## Getting a Google AI (Gemini) API Key

The backend uses the **Google Gemini** API through Google AI Studio. To obtain a
key:

1. Go to **[Google AI Studio](https://aistudio.google.com/)** and sign in with a
   Google account.
2. Click **Get API key** (or open
   **[https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)**).
3. Click **Create API key** and choose (or create) a Google Cloud project when
   prompted.
4. Copy the generated key — this is the value used for the `GeminiApiKey`
   parameter above.

The API endpoint the backend calls is:

```
https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent
```

The key is sent in the `X-goog-api-key` request header. Keep the key private,
apply usage restrictions in the Google Cloud console where possible, and be
aware that free-tier keys are subject to rate limits.

---

## How It Works — the AI Call

`DiagnoseFunction` builds a Gemini request that includes a
`generationConfig.responseSchema` describing the exact seven-field object with
`urgency_level` constrained to an enum. Because Gemini is asked for
`application/json` with a strict schema, the response is deterministic and maps
directly onto the C# `DiagnoseResult` record and the matching TypeScript
`DiagnoseResult` interface — no hallucinated or missing fields.

---

## Using the Dashboard

1. The left column loads with a sample fault description (editable).
2. Click **Analyze Intake** to call the backend.
3. The right column renders an editable **Review Draft** with a colour-coded
   urgency badge (green/yellow/orange/red) and a drivability indicator.
4. Adjust any field, then click **Approve & Send to Workshop** to display a
   success toast (mock submission to a workshop queue).

