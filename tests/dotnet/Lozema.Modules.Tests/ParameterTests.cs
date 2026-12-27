using System.Text.Json.Nodes;
using Xunit;

namespace Lozema.Modules.Tests;

/// <summary>What a module gives to a command arrives there, also when it is empty.</summary>
public sealed class ParameterTests
{
    [Fact]
    public void An_empty_value_stays_a_parameter()
    {
        var values = ModuleCommand.Of("UPDATE notes SET text = @text WHERE note_id = @noteId", new { Text = (string?)null, NoteId = 7, Extra = new { Color = (string?)null } }).Values;
        Assert.Equal(["extra", "noteId", "text"], values.Select(one => one.Key).Order(StringComparer.Ordinal));
        Assert.Null(values["text"]);
        // Inside a value nothing changes: it is stored as JSON, and that leaves empty parts out.
        Assert.Equal(new JsonObject().ToJsonString(), values["extra"]!.ToJsonString());
    }

    [Fact]
    public void A_dictionary_and_a_command_without_values_work()
    {
        Assert.Equal(["day"], ModuleCommand.Of("SELECT @day::date", new Dictionary<string, object?> { ["day"] = null }).Values.Select(one => one.Key));
        Assert.Empty(ModuleCommand.Of("SELECT 1").Values);
    }
}
