/** Stands in for the server of a page: gives a text word by word. In a page, `ask` calls your own server: `const response = await fetch('/products/describe', { method: 'POST', body, signal }); return textOf(response);` */
export async function* pretend(text: string, wait = 60): AsyncGenerator<string> {
  for (const word of text.split(/(?<= )/)) {
    // oxlint-disable-next-line no-await-in-loop -- one word comes after the other
    await new Promise(resolve => { setTimeout(resolve, wait); });
    yield word;
  }
}
