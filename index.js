const http = require('http');
const httpProxy = require('http-proxy');

// CONFIGURATION
const TARGET_SERVER = 'wss://zentic.cc'; // The blocked server
const LOCAL_PORT = 8080;

// Create the proxy server
const proxy = httpProxy.createProxyServer({
  target: TARGET_SERVER,
  ws: true,             // Enable WebSocket support (crucial for Eaglercraft)
  changeOrigin: true,   // Tricks Zentic into thinking you are connecting directly
  secure: true          // Required for wss:// connections
});

// Error handling (prevents the script from crashing if connection drops)
proxy.on('error', function (err, req, res) {
  console.error('Proxy Error:', err.message);
});

// Create the HTTP server that listens for your school laptop
const server = http.createServer(function(req, res) {
  // We only care about WebSockets, but this handles basic HTTP checks
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.write('EaglerRelay is running! Connect via WSS.');
  res.end();
});

// Listen for the "upgrade" event (when HTTP turns into WebSocket)
server.on('upgrade', function (req, socket, head) {
  console.log('Client connected! Forwarding to ' + TARGET_SERVER);
  proxy.ws(req, socket, head);
});

console.log(`Bridge listening on port ${LOCAL_PORT}...`);
server.listen(LOCAL_PORT);
