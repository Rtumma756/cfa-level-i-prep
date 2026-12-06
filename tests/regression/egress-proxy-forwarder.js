// Scratch CONNECT forwarder (NOT part of the repo) — lets headless
// Chromium reach the internet through this sandbox's egress proxy.
// Why it exists: Chromium cannot authenticate to the egress proxy
// on its own — credentials embedded in --proxy-server are dropped
// (ERR_NO_SUPPORTED_PROXIES), and the 407 retry fails because the
// egress proxy closes the tunnel (ERR_TUNNEL_CONNECTION_FAILED).
// curl/Node work because they send Proxy-Authorization preemptively.
// This forwarder adds that header preemptively and speaks plain
// proxy protocol to Chromium on localhost, no auth. Credentials are
// read from HTTPS_PROXY at runtime and never printed or stored.
const net = require("net");

const u = new URL(process.env.HTTPS_PROXY);
const auth =
  "Basic " +
  Buffer.from(
    `${decodeURIComponent(u.username)}:${decodeURIComponent(u.password)}`
  ).toString("base64");
const UPSTREAM_HOST = u.hostname;
const UPSTREAM_PORT = Number(u.port) || 3128;
const LISTEN_PORT = 18080;

const server = net.createServer((client) => {
  let head = Buffer.alloc(0);
  let handled = false;
  const pending = []; // client chunks arriving before the pipes are up
  client.on("data", (chunk) => {
    if (handled) {
      pending.push(chunk);
      return;
    }
    head = Buffer.concat([head, chunk]);
    const end = head.indexOf("\r\n\r\n");
    if (end === -1) return;
    handled = true;
    const headStr = head.slice(0, end).toString("latin1");
    const rest = head.slice(end + 4);
    const [method, target] = headStr.split("\r\n")[0].split(" ");
    const up = net.connect(UPSTREAM_PORT, UPSTREAM_HOST, () => {
      if (method === "CONNECT") {
        up.write(
          `CONNECT ${target} HTTP/1.1\r\nHost: ${target}\r\nProxy-Authorization: ${auth}\r\nProxy-Connection: keep-alive\r\n\r\n`
        );
      } else {
        // Plain HTTP, absolute-form target: forward with auth injected.
        const lines = headStr.split("\r\n");
        lines.splice(1, 0, `Proxy-Authorization: ${auth}`);
        up.write(lines.join("\r\n") + "\r\n\r\n");
        if (rest.length) up.write(rest);
      }
    });
    const flushPending = () => {
      for (const c of pending.splice(0)) up.write(c);
    };
    if (method === "CONNECT") {
      let upHead = Buffer.alloc(0);
      const onUpData = (c) => {
        upHead = Buffer.concat([upHead, c]);
        const e = upHead.indexOf("\r\n\r\n");
        if (e === -1) return;
        const status = upHead.slice(0, e).toString("latin1").split("\r\n")[0];
        up.removeListener("data", onUpData);
        if (!/^HTTP\/\d\.\d 200/.test(status)) {
          client.end(
            `HTTP/1.1 502 Bad Gateway\r\n\r\nUpstream CONNECT failed: ${status}`
          );
          up.destroy();
          return;
        }
        const leftover = upHead.slice(e + 4);
        client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
        if (leftover.length) up.unshift(leftover);
        flushPending();
        up.pipe(client);
        client.pipe(up);
      };
      up.on("data", onUpData);
    } else {
      flushPending();
      up.pipe(client);
      client.pipe(up);
    }
    up.on("error", () => client.destroy());
    client.on("error", () => up.destroy());
  });
  client.on("error", () => {});
});

server.listen(LISTEN_PORT, "127.0.0.1", () =>
  console.log(`forwarder listening on 127.0.0.1:${LISTEN_PORT}`)
);
