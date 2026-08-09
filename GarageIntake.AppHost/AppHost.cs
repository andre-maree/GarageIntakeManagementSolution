var builder = DistributedApplication.CreateBuilder(args);

var geminiApiKey = builder.AddParameter("GeminiApiKey", secret: true);

var backend = builder.AddAzureFunctionsProject<Projects.GarageIntake_Api>("backend")
    .WithEnvironment("GeminiApiKey", geminiApiKey);

builder.AddNextJsApp("frontend", "../garage-intake-app")
    .WithReference(backend)
    .WaitFor(backend)
    .WithEnvironment("BROWSER", "none");

builder.Build().Run();
