'use strict';

const UPDATE_FETCH_TIMEOUT_MS = 15000;

// Fetch a small JSON file for the update check. Without a deadline a stalled
// server leaves the "check for updates" button showing "..." for minutes.
async function fetchUpdateJson(url, options) {
    const timeoutMs = options && options.timeoutMs || UPDATE_FETCH_TIMEOUT_MS;
    const fetchImpl = options && options.fetchImpl || fetch;
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
}

module.exports = { fetchUpdateJson, UPDATE_FETCH_TIMEOUT_MS };
