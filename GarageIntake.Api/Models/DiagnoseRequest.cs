using System.Text.Json.Serialization;

namespace GarageIntake.Api.Models;

public record DiagnoseRequest
{
    [JsonPropertyName("customerDescription")]
    public string CustomerDescription { get; init; } = string.Empty;
}
