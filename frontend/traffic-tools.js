import { metrics, nodes } from './data.js';

export const watchlistKey = 'smartflow.junction-watchlist.v1';

export function readWatchlist(raw) {
    try {
        const keys = JSON.parse(raw);
        return Array.isArray(keys) ? [...new Set(keys.filter(key => nodes.some(node => node.key === key)))] : [];
    } catch { return []; }
}

const csvField = value => /[",\r\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : value;

export function historyCsv({ metric, intersection, seconds, points }, demo, simulated = false) {
    const name = intersection === 'all' ? 'All intersections' : nodes.find(node => node.key === intersection).name;
    const rows = [['timestamp_utc', 'metric', 'unit', 'junction', 'window_seconds', 'source', 'value']];
    for (const point of points) {
        rows.push([new Date(point.time).toISOString(), metrics[metric].label, metrics[metric].unit.trim(), name, seconds, demo ? 'demo' : simulated ? 'simulated' : 'recorded', point.value]);
    }
    return `${rows.map(row => row.map(csvField).join(',')).join('\r\n')}\r\n`;
}
