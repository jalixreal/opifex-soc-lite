const http = require("http");
const os = require("os");

const PORT = Number(process.env.PORT) || 4820;
const SENSOR_PORT = Number(process.env.SENSOR_PORT) || 4821;
const events = [];

const sensor = http.createServer((req, res) => {
  const sus = /(\.env|admin|wp-login|select|<script|\.\.)/i.test(req.url);
  events.unshift({
    at: new Date().toISOString(),
    ip: req.socket.remoteAddress,
    method: req.method,
    url: req.url,
    ua: req.headers["user-agent"] || "",
    level: sus ? "HIGH" : "INFO",
  });
  if (events.length > 100) events.pop();
  res.writeHead(404); res.end("Not Found");
});
sensor.listen(SENSOR_PORT, "0.0.0.0");

const HTML = `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"/><title>OPİFEX SOC LITE</title><style>
*{box-sizing:border-box}body{margin:0;background:#08080d;color:#ececf1;font:13px/1.5 Inter,'Segoe UI',system-ui,sans-serif}
.top{height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:#101016;border-bottom:1px solid #23232f}
.brand{display:flex;align-items:center;gap:8px;font-weight:600}.wrap{max-width:1040px;margin:24px auto;padding:0 18px}
.card{background:#101016;border:1px solid #23232f;border-radius:10px;padding:16px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:14px}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mono{font-family:'JetBrains Mono',Consolas,monospace}
.muted{color:#9898a6;font-size:12px}.btn{height:34px;padding:0 14px;border-radius:6px;border:1px solid #23232f;background:#16161e;color:#ececf1;cursor:pointer;font:inherit}
.btn.p{background:#7c6cff;border-color:#7c6cff;color:#fff;font-weight:500}.btn.d{border-color:#ff6b81;color:#ff6b81}
.in{background:#16161e;border:1px solid #23232f;color:#ececf1;border-radius:6px;padding:7px 10px;font:inherit;outline:none}
.in:focus{border-color:#7c6cff}.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11px;background:rgba(124,108,255,.15);color:#b9adff}
.badge.ok{background:rgba(61,220,151,.15);color:#3ddc97}.badge.err{background:rgba(255,107,129,.15);color:#ff6b81}
.item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#16161e;border:1px solid #23232f;border-radius:8px;margin-bottom:8px}
</style></head><body>
<div class="top"><div class="brand"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l8.66 5v10L12 22l-8.66-5V7L12 2z" fill="rgba(124,108,255,0.2)" stroke="#7c6cff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" fill="#7c6cff"/></svg><span>OPİFEX SOC LITE</span><span class="badge ok">Sensör :${SENSOR_PORT}</span></div><a class="muted" href="https://opifex.com.tr/" target="_blank">opifex.com.tr</a></div>
<div class="wrap" id="app"></div>
<script>
async function tick(){
  const d=await (await fetch('/api/feed')).json();
  app.innerHTML='<div class="grid"><div class="card"><div class="muted">Toplam Olay</div><h2 class="mono">'+d.total+'</h2></div><div class="card"><div class="muted">Yüksek Risk</div><h2 class="mono" style="color:#ff6b81">'+d.high+'</h2></div><div class="card"><div class="muted">RAM Kullanımı</div><h2 class="mono">'+d.memPct+'%</h2></div></div>'+
  '<div class="card"><h3>Canlı Honeypot Sensör Akışı (Port '+d.sensorPort+')</h3>'+
  (d.events.map(e=>'<div class="item"><div><span class="badge '+(e.level==='HIGH'?'err':'')+'">'+e.level+'</span> <strong class="mono">'+e.method+' '+e.url+'</strong> <span class="muted">'+e.ip+'</span></div><span class="muted mono">'+e.at.slice(11,19)+'</span></div>').join('')||'<p class="muted">Henüz sensöre istek gelmedi. Test için http://127.0.0.1:'+d.sensorPort+'/.env adresini açabilirsiniz.</p>')+'</div>';
}
tick(); setInterval(tick, 2500);
</script></body></html>`;

http.createServer((req, res) => {
  if (req.url === "/api/feed") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      sensorPort: SENSOR_PORT,
      total: events.length,
      high: events.filter((e) => e.level === "HIGH").length,
      memPct: Math.round(((os.totalmem() - os.freemem()) / os.totalmem()) * 100),
      events,
    }));
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(HTML);
}).listen(PORT, "127.0.0.1", () => console.log("OPİFEX SOC LITE -> http://127.0.0.1:" + PORT));
