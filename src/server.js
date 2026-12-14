"use strict";
/* Zero-dependency demo server.
   - GET  /            -> simple chat page to try the bot in the browser
   - POST /webhook     -> {from, text} JSON (Twilio/WhatsApp API shape adaptable)
   Run: node src/server.js  (PORT env, default 3000) */
const http = require("http");
const { handle, newSession } = require("./bot");

const sessions = new Map();
const sessionFor = id => {
  if (!sessions.has(id)) sessions.set(id, newSession());
  return sessions.get(id);
};

const PAGE = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>بوت طلبات واتساب — تجربة</title>
<style>body{font-family:Tahoma,sans-serif;background:#0d1117;color:#e8ecf3;max-width:520px;margin:20px auto;padding:0 14px}
#log{display:flex;flex-direction:column;gap:8px;min-height:55vh}
.msg{padding:10px 14px;border-radius:14px;white-space:pre-wrap;line-height:1.7;max-width:85%}
.bot{background:#1c2432;align-self:flex-start}.me{background:#14532d;align-self:flex-end}
form{display:flex;gap:8px;margin-top:14px}input{flex:1;padding:12px;border-radius:12px;border:1px solid #273143;background:#161c26;color:#e8ecf3}
button{padding:12px 20px;border:0;border-radius:12px;background:#2ecc71;font-weight:700;cursor:pointer}</style></head>
<body><h2>بوت طلبات واتساب — جرّبه</h2><div id="log"></div>
<form id="f"><input id="t" placeholder="اكتب رسالتك… جرّب: مرحبا" autocomplete="off"><button>إرسال</button></form>
<script>
const log=document.getElementById('log');
function add(t,c){const d=document.createElement('div');d.className='msg '+c;d.textContent=t;log.appendChild(d);d.scrollIntoView()}
async function send(t){add(t,'me');const r=await fetch('/webhook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({from:'web-demo',text:t})});const j=await r.json();add(j.reply,'bot')}
document.getElementById('f').onsubmit=e=>{e.preventDefault();const t=document.getElementById('t');if(t.value.trim())send(t.value.trim());t.value=''};
send('مرحبا');
</script></body></html>`;

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(PAGE);
  }
  if (req.method === "POST" && req.url === "/webhook") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 1e5) req.destroy(); });
    req.on("end", () => {
      try {
        const { from = "guest", text = "" } = JSON.parse(body || "{}");
        const reply = handle(sessionFor(String(from)), text);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ reply }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "bad json" }));
      }
    });
    return;
  }
  res.writeHead(404); res.end("not found");
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  server.listen(port, () => console.log("WhatsApp order bot demo on http://localhost:" + port));
}
module.exports = server;
