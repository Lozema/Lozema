using System.Text.Json;
using Lozema.AspNetCore.Dates;
using Serenity.Data;
using Serenity.Services;

namespace Shop;

/// <summary>What Timeline asks for. The page adds which record it is, and how many entries it has already.</summary>
public sealed class HistoryRequest : ServiceRequest
{
    public int OrderId { get; set; }
    public string? Search { get; set; }
    public string[]? Kinds { get; set; }
    public JsonElement? Period { get; set; }
}

public static class OrderHistory
{
    /// <summary>The filter for one order. Whether the person may see this order is asked before.</summary>
    /// <param name="today">Today where the company is.</param>
    public static BaseCriteria Of(HistoryRequest request, DateOnly today, DayOfWeek weekStart)
    {
        ArgumentNullException.ThrowIfNull(request);
        BaseCriteria filter = new Criteria("OrderId") == request.OrderId;
        if (!string.IsNullOrWhiteSpace(request.Search))
            filter &= new Criteria("Text").Contains(request.Search.Trim());
        if (request.Kinds is { Length: > 0 } kinds)
            filter &= new Criteria("Kind").In(kinds);
        if (request.Period is not { ValueKind: JsonValueKind.Object } saved)
            return filter;
        if (!DateRule.TryRead(saved, out var rule))
            throw new ValidationError("Period", "This is no period.");
        var (from, to) = rule.Resolve(today, weekStart);
        var time = new Criteria("Time");
        if (from is { } first)
            filter &= time >= first.ToDateTime(default);
        // The last day ends where the next one begins.
        if (to is { } last)
            filter &= time < last.AddDays(1).ToDateTime(default);
        return filter;
    }
}
