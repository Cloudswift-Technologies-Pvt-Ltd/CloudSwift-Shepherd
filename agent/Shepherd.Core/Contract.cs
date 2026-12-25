using System.Text.Json;
using System.Text.Json.Serialization;

namespace Shepherd.Core;

// What the app sends to the API. Must match docs/activity-contract.md.

public enum ActivityState { Active, Idle, Locked }

public enum ShiftEventType { ShiftStart, ShiftEnd, BreakStart, BreakEnd }

public enum BreakReason { Lunch, Personal, Internet, System, Meeting, Other }

/// <param name="App">Program file name, only when active. Never a path or a window title.</param>
public sealed record ActivitySpan(
    Guid Id, DateTimeOffset StartedAt, DateTimeOffset EndedAt, ActivityState State, string? App = null);

/// <param name="Reason">Only for <see cref="ShiftEventType.BreakStart"/>.</param>
public sealed record ShiftEvent(Guid Id, DateTimeOffset At, ShiftEventType Type, BreakReason? Reason = null);

public sealed record ActivityBatch(IReadOnlyList<ActivitySpan> Spans, IReadOnlyList<ShiftEvent> Events);

public static class ContractJson
{
    public static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.SnakeCaseLower) },
    };
}
