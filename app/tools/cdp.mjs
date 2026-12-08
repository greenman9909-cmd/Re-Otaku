// Debug helper: evaluate JavaScript inside the app's WebView (debug builds only) through Chrome DevTools Protocol.
//   adb forward tcp:9333 localabstract:webview_devtools_remote_<pid>
//   node cdp.mjs "<expression>"            (await allowed; result printed as JSON)
const port = process.env.CDP_PORT || 9333;
const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = targets.find((t) => t.type === "page" && /reotaku\.com/.test(t.url)) || targets[0];
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok) => ws.addEventListener("open", ok));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params) => new Promise((ok) => { const i = ++id; pending.set(i, ok); ws.send(JSON.stringify({ id: i, method, params })); });
// "@path/to/file.js" reads the expression from a file (avoids shell quoting)
const arg = process.argv[2] || "location.href";
const expr = arg.startsWith("@") ? (await import("node:fs")).readFileSync(arg.slice(1), "utf8") : arg;
const r = await send("Runtime.evaluate", { expression: `(async () => { return (${expr}); })()`, awaitPromise: true, returnByValue: true, timeout: 120000 });
if (r.result && r.result.exceptionDetails) {
  console.error("EXCEPTION", JSON.stringify(r.result.exceptionDetails).slice(0, 800));
  process.exitCode = 1;
}
else console.log(JSON.stringify(r.result && r.result.result && r.result.result.value, null, 1));
ws.close();
