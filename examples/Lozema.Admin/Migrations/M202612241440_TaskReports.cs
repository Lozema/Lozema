using FluentMigrator;

namespace Lozema.Admin.Migrations;

/// <summary>TM-17. When a task had which meaning is read from its history. Reports ask it for one meaning at a time.</summary>
[Migration(202612241440, "Task reports")]
public sealed class M202612241440_TaskReports : Migration
{
    public override void Up() => Execute.Sql("""
        CREATE INDEX "IX_TaskEvents_State" ON "TaskEvents" ((COALESCE("Data"->>'ToState', "Data"->>'To')), "Time") INCLUDE ("TaskId") WHERE "Kind" IN ('created', 'status');
        """);

    public override void Down() => Execute.Sql("""DROP INDEX "IX_TaskEvents_State";""");
}
