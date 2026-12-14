import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoAnalytics, demoIntersections } from '../frontend/data.js';
import { historyCsv, readWatchlist } from '../frontend/traffic-tools.js';

test('the demo applies timing changes to only the selected junction', () => {
    const original = demoIntersections(0);
    const selected = original.find(item => item.key === 'market');
    assert.notEqual(selected.currentGreenTime, selected.recommendedGreenTime);
    const updated = demoIntersections(0, { market: selected.recommendedGreenTime });
    assert.equal(updated.find(item => item.key === 'market').currentGreenTime, selected.recommendedGreenTime);
    assert.deepEqual(updated.filter(item => item.key !== 'market'), original.filter(item => item.key !== 'market'));
});

test('demo history respects the time window, metric, and junction filters', () => {
    const started = Date.UTC(2026, 0, 1);
    const tick = 100;
    const junctions = demoIntersections(tick);
    const all = demoAnalytics('vehicles', 'all', 300, tick, started, {});
    const market = demoAnalytics('density', 'market', 30, tick, started, {});
    assert.equal(all.points.at(-1).time - all.points[0].time, 300_000);
    assert.equal(market.points.at(-1).time - market.points[0].time, 30_000);
    assert.equal(all.summary.current, junctions.reduce((total, item) => total + item.vehiclesPerHour, 0));
    assert.equal(market.summary.current, junctions.find(item => item.key === 'market').density);
    assert.equal(market.insights.busiestIntersection, 'Market St × 3rd');
});

test('simulated discharge can fall while queues grow, and overlapping windows replay the same samples', () => {
    const samples = Array.from({ length: 120 }, (_, t) => demoIntersections(t)[1]);
    assert.ok(samples.some((s,i) => i && s.density > samples[i-1].density && s.vehiclesPerHour < samples[i-1].vehiclesPerHour));
    assert.ok(samples.every(s => s.vehiclesPerHour <= 4320 && s.signalCountdown > 0));
    const previous = demoAnalytics('wait','market',30,120,0,{}).points;
    const next = demoAnalytics('wait','market',30,121,0,{}).points;
    assert.deepEqual(previous.slice(1),next.slice(0,-1));
});

test('watchlist restores only distinct, known junction keys', () => {
    assert.deepEqual(readWatchlist('["market","park","market","missing",null,3]'), ['market', 'park']);
    for (const input of [null, '{}', 'not JSON']) assert.deepEqual(readWatchlist(input), []);
});

test('analytics CSV preserves the displayed filters, timestamps and raw values', () => {
    const snapshot = {
        metric: 'vehicles', intersection: 'market', seconds: 60,
        points: [{ time: Date.UTC(2026, 0, 1), value: 13230.25 }, { time: '2026-01-01T00:00:05.000Z', value: 13000 }]
    };
    assert.equal(historyCsv(snapshot, true), [
        'timestamp_utc,metric,unit,junction,window_seconds,source,value',
        '2026-01-01T00:00:00.000Z,Vehicle flow,veh/h,Market St × 3rd,60,demo,13230.25',
        '2026-01-01T00:00:05.000Z,Vehicle flow,veh/h,Market St × 3rd,60,demo,13000',
        ''
    ].join('\r\n'));
    assert.match(historyCsv({ ...snapshot, metric: 'density', intersection: 'all' }, false), /Traffic density,%,All intersections,60,recorded/);
});
