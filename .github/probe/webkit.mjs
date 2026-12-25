import http from 'node:http';
import { webkit } from 'playwright';

const server = http.createServer((_, answer) => { answer.setHeader('content-type', 'text/html'); answer.end('<!doctype html><title>x</title><body>'); }).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await webkit.launch();
console.log('WebKit', browser.version());
const page = await browser.newPage();
await page.goto(url);
console.log(await page.evaluate(async () => {
  const said = [];
  try {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
    const context = canvas.getContext('2d');
    context.fillRect(0, 0, 9, 9);
    said.push(`captureStream ${typeof canvas.captureStream}`, `MediaStream ${typeof globalThis.MediaStream}`, `mediaDevices ${typeof navigator.mediaDevices}`);
    const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true });
    document.body.append(video);
    video.srcObject = canvas.captureStream(10);
    setInterval(() => context.fillRect(0, 0, 9, 9), 100);
    await Promise.race([video.play(), new Promise((_, no) => setTimeout(() => no(new Error('play does not answer')), 8000))]);
    said.push(`plays ${video.videoWidth}`);
  } catch (error) { said.push(`${error.name}: ${error.message}`); }
  return said;
}));
for (const name of ['Invoice 10760.pdf', 'Invoice-10760.pdf', 'فاتورة 10760.pdf']) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.evaluate(name => { const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['x'])), download: name }); document.body.append(link); link.click(); }, name)]);
  console.log(JSON.stringify([name, file.suggestedFilename()]));
}
await browser.close();
server.close();
