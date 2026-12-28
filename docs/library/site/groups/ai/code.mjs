/* What the server of a page does. The library brings no service: `writer` stands for the one that the application has chosen. */
export const code = {
  AiAnswer: {
    csharp: `// The page: useAiAnswer((question, signal) =>
//   fetch('/products/describe', { method: 'POST', signal, headers, body: JSON.stringify(question) }).then(textOf))
[HttpPost("/products/describe"), ValidateAntiForgeryToken]
public async Task Describe([FromBody] DescribeQuestion question, CancellationToken cancellationToken)
{
    // Rights, limits and the sentence for the model belong here, not into the page.
    Response.ContentType = "text/plain; charset=utf-8";
    await foreach (var part in writer.WriteAsync(question, cancellationToken))
    {
        await Response.WriteAsync(part, cancellationToken);
        await Response.Body.FlushAsync(cancellationToken);
    }
}`,
  },
  AiReview: {
    csharp: `// The page: onSave={decisions => save(product.Id, decisions)}
[HttpPost("/products/{id:int}/suggestions"), ValidateAntiForgeryToken]
public async Task<IActionResult> Decide(int id, [FromBody] ReviewDecision[] decisions)
{
    // What was suggested comes from the store of the server, never from the page.
    IReadOnlyCollection<Proposal> offered = await suggestions.OpenAsync(id);
    if (!ReviewedProposals.TryJoin(offered, decisions, out var reviewed))
        return BadRequest();

    // Check each changed value like everything that a person types. Then save, and write into the audit log
    // what was suggested, what was decided, and who decided: the server knows who is signed in.
    await suggestions.SaveAsync(id, reviewed, User.Identity!.Name!);
    return NoContent();
}`,
  },
};
