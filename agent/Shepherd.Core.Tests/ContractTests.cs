using System.Text.Json;
using System.Text.Json.Nodes;
using Shepherd.Core;

namespace Shepherd.Core.Tests;

public class ContractTests
{
    [Fact]
    public void App_sends_exactly_the_shared_sample()
    {
        var batch = new ActivityBatch(
            [new ActivitySpan(
                Guid.Parse("5f0c6a52-6d0e-4c0b-9a53-1f6f2f1b7c11"),
                Utc(4, 0, 0), Utc(4, 6, 30), ActivityState.Active, "excel.exe")],
            [new ShiftEvent(
                Guid.Parse("b1c5a4de-2f43-4c55-8a55-0d2f5f0c9e42"),
                Utc(7, 30, 0), ShiftEventType.BreakStart, BreakReason.Lunch)]);

        // The API's tests read the same file, so both sides stay in step.
        var sample = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "activity.json"));
        var expected = JsonSerializer.Deserialize<ActivityBatch>(sample, ContractJson.Options);

        Assert.True(JsonNode.DeepEquals(
            JsonSerializer.SerializeToNode(expected, ContractJson.Options),
            JsonSerializer.SerializeToNode(batch, ContractJson.Options)));
        Assert.Contains("\"type\":\"break_start\"", JsonSerializer.Serialize(batch, ContractJson.Options));
    }

    [Fact]
    public void Idle_time_has_no_app()
    {
        var span = new ActivitySpan(Guid.NewGuid(), Utc(4, 0, 0), Utc(4, 1, 0), ActivityState.Idle);

        Assert.DoesNotContain("\"app\"", JsonSerializer.Serialize(span, ContractJson.Options));
    }

    private static DateTimeOffset Utc(int hour, int minute, int second) =>
        new(2027, 1, 18, hour, minute, second, TimeSpan.Zero);
}
