namespace Lozema.Admin.Tasks;

/// <summary>Whose hours and whose workload a person sees one by one: the own ones, and with the right to it those of the teams they lead. A task that they may not see stays nameless there.</summary>
public static class TimeAccess
{
    /// <param name="column">An expression with the key of the person whose hours they are.</param>
    public static string SeesTimeOf(TaskActor actor, string column)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return actor.Has(TimePermissions.Review) ? Leads(actor, column) : $"({column} = {actor.UserId})";
    }

    /// <summary>The person, and everybody in the teams they lead; with <see cref="TaskPermissions.All"/> everybody. Whoever calls has asked for the right to it.</summary>
    internal static string Leads(TaskActor actor, string column)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return actor.HasAll ? "(true)"
            : $"""
                ({column} = {actor.UserId} OR {column} IN (SELECT m."UserId" FROM "TeamMembers" l JOIN "Teams" t ON t."TeamId" = l."TeamId" AND t."IsActive" = 1 AND t."CompanyId" = {actor.CompanyId}
                    JOIN "TeamMembers" m ON m."TeamId" = l."TeamId" WHERE l."UserId" = {actor.UserId} AND l."IsLead"))
                """;
    }
}
