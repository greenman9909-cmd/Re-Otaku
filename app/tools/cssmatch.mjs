const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
const page = list.find((x) => x.type === 'page');
if (!page) throw new Error('no page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    if (m.error) reject(new Error(JSON.stringify(m.error))); else resolve(m.result);
  }
});
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id;
  pending.set(n, { resolve, reject });
  ws.send(JSON.stringify({ id: n, method, params }));
});
await send('DOM.enable');
await send('CSS.enable');
const { root } = await send('DOM.getDocument', { depth: -1 });
const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: '.eps a.ep' });
const styles = await send('CSS.getMatchedStylesForNode', { nodeId });
console.log('rules', (styles.matchedCSSRules || []).length, 'inline', JSON.stringify(styles.inlineStyle?.cssProperties || []));
for (const [i, m] of (styles.matchedCSSRules || []).entries()) {
  const text = m.rule.selectorList.text;
  const props = (m.rule.style.cssProperties || []).filter((p) => /align|place/i.test(p.name || ''));
  if (!props.length) continue;
  console.log(i, text, JSON.stringify(props), 'media', JSON.stringify(m.rule.media));
}
const evalRes = await send('Runtime.evaluate', { expression: `(()=>{const a=document.querySelector('.eps a.ep');return {align:getComputedStyle(a).alignItems,sheets:[...document.styleSheets].map(s=>({href:s.href,count:s.cssRules?.length,disabled:s.disabled}))}})()`, returnByValue: true });
console.log(JSON.stringify(evalRes.result.value, null, 2));
ws.close();
