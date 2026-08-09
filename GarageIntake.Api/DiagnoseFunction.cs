using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using GarageIntake.Api.Models;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace GarageIntake.Api;

public class DiagnoseFunction
{
    private const string GeminiEndpoint =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly HttpClient _httpClient;
    private readonly string _apiKey;

    public DiagnoseFunction(IHttpClientFactory httpClientFactory, IConfiguration configuration)
    {
        _httpClient = httpClientFactory.CreateClient("gemini");
        _apiKey = configuration["GeminiApiKey"]
            ?? throw new InvalidOperationException("GeminiApiKey is not configured.");
    }

    [Function("Diagnose")]
    public async Task<HttpResponseData> Run(
        [HttpTrigger(AuthorizationLevel.Anonymous, "post", Route = "diagnose")] HttpRequestData req,
        FunctionContext executionContext)
    {
        var logger = executionContext.GetLogger<DiagnoseFunction>();

        DiagnoseRequest? request;
        try
        {
            request = await req.ReadFromJsonAsync<DiagnoseRequest>();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to deserialize request body.");
            var badRequest = req.CreateResponse(System.Net.HttpStatusCode.BadRequest);
            await badRequest.WriteStringAsync("Invalid request body.");
            return badRequest;
        }

        if (request is null || string.IsNullOrWhiteSpace(request.CustomerDescription))
        {
            var badRequest = req.CreateResponse(System.Net.HttpStatusCode.BadRequest);
            await badRequest.WriteStringAsync("customerDescription is required.");
            return badRequest;
        }

        var prompt = $"""
            You are an expert automotive service adviser.
            Parse the following customer vehicle fault description and extract structured intake information.
            Customer description: "{request.CustomerDescription}"
            """;

        var payload = new
        {
            contents = new[]
            {
                new
                {
                    parts = new[] { new { text = prompt } }
                }
            },
            generationConfig = new
            {
                responseMimeType = "application/json",
                responseSchema = new
                {
                    type = "OBJECT",
                    properties = new
                    {
                        primary_issue = new { type = "STRING" },
                        category = new { type = "STRING" },
                        urgency_level = new
                        {
                            type = "STRING",
                            @enum = new[] { "Low", "Medium", "High", "Critical" }
                        },
                        estimated_hours = new { type = "INTEGER" },
                        recommended_specialist = new { type = "STRING" },
                        customer_timeline = new { type = "STRING" },
                        is_drivable = new { type = "BOOLEAN" }
                    },
                    required = new[]
                    {
                        "primary_issue", "category", "urgency_level",
                        "estimated_hours", "recommended_specialist",
                        "customer_timeline", "is_drivable"
                    }
                }
            }
        };

        using var httpRequest = new HttpRequestMessage(HttpMethod.Post, GeminiEndpoint);
        httpRequest.Headers.Add("X-goog-api-key", _apiKey);
        httpRequest.Content = new StringContent(
            JsonSerializer.Serialize(payload),
            Encoding.UTF8,
            "application/json");

        HttpResponseMessage geminiResponse;
        try
        {
            geminiResponse = await _httpClient.SendAsync(httpRequest);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to call Gemini API.");
            var errorResponse = req.CreateResponse(System.Net.HttpStatusCode.BadGateway);
            await errorResponse.WriteStringAsync("Failed to reach the AI service.");
            return errorResponse;
        }

        if (!geminiResponse.IsSuccessStatusCode)
        {
            var body = await geminiResponse.Content.ReadAsStringAsync();
            logger.LogError("Gemini returned {StatusCode}: {Body}", geminiResponse.StatusCode, body);
            var errorResponse = req.CreateResponse(System.Net.HttpStatusCode.BadGateway);
            await errorResponse.WriteStringAsync($"AI service error: {geminiResponse.StatusCode}");
            return errorResponse;
        }

        var geminiJson = await geminiResponse.Content.ReadFromJsonAsync<JsonNode>();
        var textContent = geminiJson?["candidates"]?[0]?["content"]?["parts"]?[0]?["text"]?.GetValue<string>();

        if (string.IsNullOrWhiteSpace(textContent))
        {
            logger.LogError("Gemini returned an empty or unexpected response structure.");
            var errorResponse = req.CreateResponse(System.Net.HttpStatusCode.InternalServerError);
            await errorResponse.WriteStringAsync("AI service returned an unexpected response.");
            return errorResponse;
        }

        DiagnoseResult? result;
        try
        {
            result = JsonSerializer.Deserialize<DiagnoseResult>(textContent, JsonOptions);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to deserialize Gemini structured output: {Text}", textContent);
            var errorResponse = req.CreateResponse(System.Net.HttpStatusCode.InternalServerError);
            await errorResponse.WriteStringAsync("Failed to parse AI response.");
            return errorResponse;
        }

        var okResponse = req.CreateResponse(System.Net.HttpStatusCode.OK);
        okResponse.Headers.Add("Content-Type", "application/json");
        await okResponse.WriteStringAsync(JsonSerializer.Serialize(result, JsonOptions));
        return okResponse;
    }
}
