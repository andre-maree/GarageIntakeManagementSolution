using System.Text.Json.Serialization;

namespace GarageIntake.Api.Models;

public record DiagnoseResult
{
    [JsonPropertyName("primary_issue")]
    public string PrimaryIssue { get; init; } = string.Empty;

    [JsonPropertyName("category")]
    public string Category { get; init; } = string.Empty;

    [JsonPropertyName("urgency_level")]
    public string UrgencyLevel { get; init; } = string.Empty;

    [JsonPropertyName("estimated_hours")]
    public int EstimatedHours { get; init; }

    [JsonPropertyName("recommended_specialist")]
    public string RecommendedSpecialist { get; init; } = string.Empty;

    [JsonPropertyName("customer_timeline")]
    public string CustomerTimeline { get; init; } = string.Empty;

    [JsonPropertyName("is_drivable")]
    public bool IsDrivable { get; init; }
}
