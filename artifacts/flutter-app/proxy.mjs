import http from 'http';

const PROXY_PORT = parseInt(process.env.PORT || '20523', 10);
const FLUTTER_PORT = 20524;

const server = http.createServer((req, res) => {
  const path = req.url || '/flutter-app/';

  const options = {
    hostname: '127.0.0.1',
    port: FLUTTER_PORT,
    path,
    method: req.method,
    headers: { ...req.headers, host: `127.0.0.1:${FLUTTER_PORT}` },
  };

  const proxy = http.request(options, (flutterRes) => {
    res.writeHead(flutterRes.statusCode || 200, flutterRes.headers);
    flutterRes.pipe(res, { end: true });
  });

  proxy.on('error', () => {
    res.writeHead(502);
    res.end('Flutter dev server not ready yet — please wait a moment and refresh.');
  });

  req.pipe(proxy, { end: true });
});

server.listen(PROXY_PORT, '0.0.0.0', () => {
  console.log(`Vault proxy listening on :${PROXY_PORT} → Flutter :${FLUTTER_PORT}`);
});
