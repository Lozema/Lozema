namespace Shop;

public sealed record LateOrder(int Number, int DaysLate);

/// <summary>The figure and what stands behind it come from the same rows, so they never differ.</summary>
public sealed record LateOrders(int Count, IReadOnlyList<LateOrder> First)
{
    public static LateOrders Of(IEnumerable<(int Number, DateOnly DueOn)> open, DateOnly today, int most = 5)
    {
        LateOrder[] late = [.. open.Where(one => one.DueOn < today).OrderBy(one => one.DueOn).Select(one => new LateOrder(one.Number, today.DayNumber - one.DueOn.DayNumber))];
        return new LateOrders(late.Length, [.. late.Take(most)]);
    }
}
