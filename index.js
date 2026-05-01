const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const SERVER_PORT = 2000;
const VISITORS_LOG = path.join(__dirname, 'visitors.log');
function now() {
	return new Date().toISOString();
}
function json(res, statusCode, body) {
	res.writeHead(statusCode, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify(body));
}
function readLog() {
	return fs.existsSync(VISITORS_LOG) ? fs.readFileSync(VISITORS_LOG, 'utf-8') : '';
}
function addVisitor() {
	const timestamp = now();
	fs.appendFileSync(VISITORS_LOG, `Visitor logged at: ${timestamp}\n`, 'utf-8');
	return timestamp;
}
const server = http.createServer((req, res) => {
	const { pathname } = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
	const method = req.method;
	if (method === 'GET' && pathname === '/visitorList') {
		const timestamp = addVisitor();
		return json(res, 200, { message: 'Visitor added', timestamp });
	}
	if (method === 'GET' && pathname === '/userLog') {
		return json(res, 200, { message: 'Visitor log retrieved', content: readLog(), timestamp: now() });
	}
	if (method === 'POST' && pathname === '/backup') {
		fs.writeFileSync(path.join(__dirname, 'backup.log'), readLog(), 'utf-8');
		return json(res, 200, { message: 'Backup created successfully', timestamp: now() });
	}
	if (method === 'GET' && pathname === '/clearLog') {
		fs.writeFileSync(VISITORS_LOG, '', 'utf-8');
		return json(res, 200, { message: 'Log cleared successfully', timestamp: now() });
	}
	if (method === 'GET' && pathname === '/serverInfo') {
		return json(res, 200, {
			hostname: os.hostname(),
			platform: os.platform(),
			architecture: os.arch(),
			uptime: os.uptime(),
			cpus: os.cpus().length,
			totalMemory: os.totalmem(),
			freeMemory: os.freemem(),
			serverPort: SERVER_PORT,
			timestamp: now()
		});
	}
	return json(res, 404, {
		error: 'Not Found',
		message: `Route ${method} ${pathname} does not exist`,
		timestamp: now()
	});
});
server.listen(SERVER_PORT, () => {
	console.log(`HTTP Server running on port ${SERVER_PORT}`);
	console.log('Available routes:');
	console.log('  GET  /visitorList - Add a new visitor entry');
	console.log('  GET  /userLog     - Retrieve visitor log');
	console.log('  POST /backup      - Create backup of visitor log');
	console.log('  GET  /clearLog    - Create visitor log');
	console.log('  GET  /serverInfo  - Get server system information');
});