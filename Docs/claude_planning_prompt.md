# Role & Context
Act as a Senior .NET and Next.js Full-Stack Developer and Architect.
I am building a full-stack Garage Intake System for a take-home interview assignment. Help me plan and execute the code for a C# Azure Function backend and a Next.js TypeScript frontend running concurrently within this single Visual Studio solution, orchestrated using .NET Aspire.

# System Overview & Interview Assignment Background
- **Overview:** The application should be relevant to a garage management system and be achievable in a single evening.
- **Scenario:** A garage receives free-text descriptions of vehicle faults from customers. Build a small application that helps transform this information into something more useful for a service adviser or workshop. The exact functionality, user experience, and implementation are for you to decide.
- **Expectations:** Submission must include a working application, a Git repository with complete source code, a clear commit history, documentation explaining how to build and run the application, and any supporting material demonstrating the development process.

# Technical Specifications
Please initialize a step-by-step developer plan based on the following exact technical specifications:

## 1. Architecture & Orchestration Pattern
- **Aspire:** One unified solution managed by a `.NET Aspire AppHost` project. The AppHost will orchestrate and launch both the backend C# function API and the external Next.js project. The layers will use .NET Aspire service discovery to communicate locally over HTTP/JSON via localhost, passing the backend URL to the frontend via environment variables. 
- **Container Boundary & Docker Role:** Docker Desktop is running locally and may be used by the .NET Aspire orchestration host for internal dashboard/telemetry components (only if Docker Desktop is needed). 
- **Containerless Infrastructure:** Do not containerise any application layers or dependencies. Do not use `.WithHostStorage()`. Instead, map the C# Azure Function to the standalone Azurite instance managed natively by Visual Studio using `builder.AddConnectionString("AzureWebJobsStorage", "UseDevelopmentStorage=true")`.
- **Data Flow:** The Next.js app makes an HTTP API call to the C# Azure Function backend in this solution. The Azure Function then makes the HTTP API call to the Gemini AI API endpoint, and returns the result to the Next.js frontend app in the same solution in Visual Studio.

## 2. Aspire Orchestration Specifications (GarageIntake.AppHost)
- Use `builder.AddProject` to register the C# Azure Function.
- Use `builder.AddNpmApp` to register the Next.js frontend project (located in a sibling folder named `"garage-intake-app"`).
- Bind the backend to the frontend using `.WithReference()`.
- Pass the local dynamic hosting port to Next.js using `.WithHttpEndpoint(env: "PORT")`.

## 3. Backend Specifications (GarageIntake.Api)
- **Runtime:** .NET Isolated Worker Azure Function targeting **.NET 8**.
- **HTTP Endpoint:** A `POST` trigger mapped to `api/diagnose`.
a free development API key stored in local settings. Set the key to your own Gemini API key value in the local settings: `"<YOUR_GEMINI_API_KEY>"`. 
- **Reference Request Pattern (C# HttpClient equivalent needed):**
```bash
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent" \
  -H 'Content-Type: application/json' \
  -H 'X-goog-api-key: <YOUR_GEMINI_API_KEY>' \
  -X POST \
  -d '{"contents": [{"parts": [{"text": "Explain how AI works in a few words"}]}]}'
```
- **Model Choice:** Explicitly target a free model that supports strict structured outputs: `"gemini-2.5-flash"`.
- **JSON Handling:** Pass a strict JSON schema configuration in the payload request to enforce the required return fields exactly without hallucinations.
- **Security:** Enable CORS globally via the Azure Functions `host.json` or application builder middleware to allow `localhost` origins from the Aspire AppHost.

## 4. Data Contract (Target JSON Schema)
Every customer intake parsing request must return a strict object containing:
- `primary_issue` (string: A concise technical summary of the main mechanical or electrical symptoms described by the client)
- `category` (string: The primary automotive system affected, e.g., 'Engine', 'Brakes', 'Suspension', 'Electrical', 'Cooling')
- `urgency_level` (string enum: Must strictly be one of: 'Low', 'Medium', 'High', 'Critical')
- `estimated_hours` (integer: The predicted time required to diagnose and repair the issue based on standard mechanical benchmarks)
- `recommended_specialist` (string: The specific type of technician needed, e.g., 'Master Mechanic', 'Auto Electrician', 'Transmission Specialist')
- `customer_timeline` (string: Any specific scheduling constraints, dates, or deadlines mentioned by the client)
- `is_drivable` (boolean: Set to true if the vehicle sounds safe to operate locally; set to false if the symptoms indicate a risk of immediate catastrophic failure or safety hazard)

## 5. Frontend Specifications (garage-intake-app)
- **Framework:** Next.js (App Router, Tailwind CSS, TypeScript).
- **node.js and nvm** both of these are already installed and available. When it is needed to run 'nvm install', you should ask me to run it and I will tell you to continue after I ran it.
- **Integration:** Read the auto-injected Aspire environment variable (e.g., `services__backend__http__0`) to target the API endpoint. Define explicit TypeScript interfaces that map natively to the C# JSON attributes.
- **User Interface (Service Adviser Dashboard):** A single-page, responsive split-screen workflow layout:
  - **Left Column:** An input text area where the adviser pastes or types the raw customer fault text, alongside a prominent "Analyze Intake" submit button. Clicking this executes the API call to the C# Azure Function.
  - **Default Text on Load:** `"My car does not seem to be working 100%. There is a strange noise coming from the engine and there seems to be water leaking from the engine. The noise is almost like a belt that screaks. I can still drive with it, but I need my car in 2 weeks time to travel far, so I urgently want to have this issue fixed before then."`
  - **Right Column:** An interactive, editable "Review Draft" card area that renders the parsed data contract fields dynamically once the C# Azure Function HTTP API call responds.
  - **Interactive Controls:** Include an "Approve & Send to Workshop" action button on the right column. When clicked, it displays a success toast message (mocking submission to a backend workshop queue).
  - **Visual Polish:** Use a colored badge for the `urgency_level` state (e.g., Green for Low, Red for Critical) to enable rapid visual scanning.

## 6. Required Documentation Output
- **Project Execution Plan:** The interactive checklist generated by this execution phase.
- **readme.md:** A root-level markdown file explaining local development environment setup, execution steps, and system local testing instructions.
- **AzureSetup.md:** A document stating what is needed to make this proof of concept production-ready and how to deploy it to the Azure Cloud.
- **Supporting Material:** Any additional strategic materials demonstrating an advanced architectural development process.

## 7. Verification & Testing Step (Mandatory per Phase)
- **Local Runtime Verification:** For every phase, provide explicit instructions on how I can verify that the layer is working before moving to the next step.
- **Integration Test Strategy:** Include specific console log checks for the Next.js terminal to confirm it reads the Aspire environment variables correctly.
- **Mock Payload Simulation:** Provide a mock JSON payload matching the Gemini data contract so I can test the Azure Function endpoint via a local curl command or HTTP file before linking the frontend.

# Output Requirement
Please structure your complete response into an interactive checklist of sequential steps. Ensure that we generate the shared data contract definitions and the .NET Aspire host infrastructure first so the core configuration, C# attributes, and TypeScript interfaces map perfectly. Let's start with Step 1. Currently there is only the blank solution called 'GarageIntakeManagementSolution' with no projects added.