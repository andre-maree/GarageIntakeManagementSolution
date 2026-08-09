var builder = DistributedApplication.CreateBuilder(args);

var backend = builder.AddAzureFunctionsProject<Projects.GarageIntake_Api>("backend");

builder.AddNextJsApp("frontend", "../garage-intake-app")
    .WithReference(backend)
    .WaitFor(backend)
    .WithEnvironment("BROWSER", "none");

builder.Build().Run();
