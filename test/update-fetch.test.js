'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { fetchUpdateJson } = require('../update-fetch');

function listen(handler) {
    return new Promise(function (resolve) {
        const server = http.createServer(handler);
        server.listen(0, '127.0.0.1', function () { resolve(server); });
    });
}

test('update check gives up on a server that never answers', async function () {
    const server = await listen(function () { /* accept the request, never reply */ });
    try {
        const url = 'http://127.0.0.1:' + server.address().port + '/package.json';
        await assert.rejects(fetchUpdateJson(url, { timeoutMs: 200 }), { name: 'TimeoutError' });
    } finally {
        server.closeAllConnections();
        server.close();
    }
});

test('update check gives up when the body stalls after the headers', async function () {
    const server = await listen(function (req, res) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.write('{"version":');
    });
    try {
        const url = 'http://127.0.0.1:' + server.address().port + '/package.json';
        await assert.rejects(fetchUpdateJson(url, { timeoutMs: 200 }), { name: 'TimeoutError' });
    } finally {
        server.closeAllConnections();
        server.close();
    }
});

test('update check returns the parsed JSON and rejects HTTP errors', async function () {
    const server = await listen(function (req, res) {
        if (req.url === '/missing') { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end('{"version":"1.2.3"}');
    });
    try {
        const base = 'http://127.0.0.1:' + server.address().port;
        assert.deepEqual(await fetchUpdateJson(base + '/package.json'), { version: '1.2.3' });
        await assert.rejects(fetchUpdateJson(base + '/missing'), /HTTP 404/);
    } finally {
        server.closeAllConnections();
        server.close();
    }
});
