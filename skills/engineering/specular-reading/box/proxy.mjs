// The box's only way out: CONNECT to the hosts named in ALLOW, port 443, nothing else.
import http from "node:http";
import net from "node:net";
const allow = new Set((process.env.ALLOW ?? "").split(",").filter(Boolean));
const say = (verdict, target) => console.log(JSON.stringify({ at: new Date().toISOString(), verdict, target }));
const server = http.createServer((req, res) => { say("refused-http", req.url); res.writeHead(403).end(); });
server.on("connect", (req, client, head) => {
  const [host, port] = (req.url ?? "").split(":");
  client.on("error", () => {});
  if (!allow.has(host) || port !== "443") { say("refused", req.url); client.end("HTTP/1.1 403 Forbidden\r\n\r\n"); return; }
  say("allowed", req.url);
  const up = net.connect(443, host, () => { client.write("HTTP/1.1 200 OK\r\n\r\n"); up.write(head); up.pipe(client); client.pipe(up); });
  up.on("error", () => client.destroy()); client.on("close", () => up.destroy());
});
server.listen(3128, "0.0.0.0", () => say("listening", [...allow].join(",")));
