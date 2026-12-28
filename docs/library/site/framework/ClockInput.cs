using System.Globalization;
using Serenity.Services;

namespace Shop;

public static class MachineLog
{
    /// <summary>The page sends `22:30` or `22:30:05`. The button with the present time takes the clock of the device, so the server allows it to be a little ahead.</summary>
    public static TimeOnly StartOf(string text, TimeOnly now)
    {
        if (!TimeOnly.TryParseExact(text, ["HH:mm", "HH:mm:ss"], CultureInfo.InvariantCulture, DateTimeStyles.None, out var start))
            throw new ValidationError("Time", null, "اكتب وقتًا مثل 10:30:05." /* Enter a time such as 10:30:05. */);
        if (start > now.Add(TimeSpan.FromMinutes(1), out var days) && days == 0)
            throw new ValidationError("Future", null, "لم يحن هذا الوقت بعد." /* This time has not come yet. */);
        return start;
    }
}
