using FluentMigrator;

namespace Lozema.Admin.Migrations;

/// <summary>
/// TM-06 and TM-07. The indexes of the list, the archive and the board. The table <c>TaskLayouts</c> of the migration before is no longer used, because
/// layouts are kept with the saved views. It stays, so that nothing that somebody saved is deleted.
/// </summary>
[Migration(202612241210, "Indexes of the task lists")]
public sealed class M202612241210_TaskListIndexes : Migration
{
    public override void Up() => Execute.Sql("""
        -- Everything that says who sees a task and in which group it stands. A count over all tasks reads this and not the table, which is ten times as large.
        CREATE INDEX "IX_Tasks_Seen" ON "Tasks" ("CompanyId", "State") INCLUDE ("TaskId", "Visibility", "OwnerId", "AssigneeId", "TeamId", "ProjectId", "StatusId", "Priority", "Position") WHERE "ArchivedDate" IS NULL;
        CREATE INDEX "IX_Tasks_Archived" ON "Tasks" ("CompanyId", "TaskId") INCLUDE ("Visibility", "OwnerId", "AssigneeId", "TeamId", "ProjectId") WHERE "ArchivedDate" IS NOT NULL;
        -- A board leaves out what was finished long ago.
        CREATE INDEX "IX_Tasks_Finished" ON "Tasks" ("CompanyId", (COALESCE("CompletedDate", "UpdateDate", "InsertDate"))) WHERE "ArchivedDate" IS NULL AND "State" IN ('done', 'cancelled');
        CREATE INDEX "IX_Tasks_LastChanged" ON "Tasks" ((COALESCE("UpdateDate", "InsertDate")), "TaskId");
        """);

    public override void Down() => Execute.Sql("""
        DROP INDEX "IX_Tasks_Seen", "IX_Tasks_Archived", "IX_Tasks_Finished", "IX_Tasks_LastChanged";
        """);
}
