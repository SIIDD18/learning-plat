// Minimal test server to verify Node.js is working
const http = require('http');

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>Test Server Running!</h1><p>If you see this, Node.js is working correctly.</p>');
});

const PORT = 5001;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Test server running on http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop');
});
