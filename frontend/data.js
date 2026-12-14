export const metrics = {
    density: { label: 'Traffic density', field: 'density', unit: '%', max: 100 },
    vehicles: { label: 'Vehicle flow', field: 'vehiclesPerHour', unit: ' veh/h' },
    wait: { label: 'Average wait', field: 'waitTime', unit: 's' },
    score: { label: 'Optimization score', field: 'optimizationScore', unit: '%', max: 100 }
};

export const number = value => Math.round(value).toLocaleString();
export const formatMetric = (metric, value) => `${number(value)}${metrics[metric].unit}`;
export const average = list => list.length ? list.reduce((sum, n) => sum + n, 0) / list.length : 0;

export async function request(path, { signal, method = 'GET', body } = {}) {
    const response = await fetch(`/api${path}`, {
        signal, method, credentials: 'same-origin',
        ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    if (response.status === 204) return;
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        throw Object.assign(new Error(data?.error?.details?.[0]?.message ?? data?.error?.message ?? 'Could not reach SmartFlow. Please try again.'), { status: response.status });
    }
    return data;
}

export const nodes = [
    { key: 'central', id: '001', short: 'CENTRAL', name: 'Central Ave × 5th', x: 343, y: 149, counts: [30, 28, 52, 47], baselineScore: 84 },
    { key: 'market', id: '002', short: 'MARKET', name: 'Market St × 3rd', x: 502, y: 237, counts: [44, 48, 57, 66], baselineScore: 86 },
    { key: 'park', id: '003', short: 'PARK', name: 'Park Ave × 8th', x: 172, y: 237, counts: [23, 19, 21, 28], baselineScore: 94 },
    { key: 'main', id: '004', short: 'MAIN ST', name: 'Main St × 2nd', x: 623, y: 82, counts: [63, 58, 78, 71], baselineScore: 88 }
];

export function demoIntersections(tick = 0, changes = {}) {
    const step = Math.floor(tick / 4);
    const rush = 8 * Math.sin(step / 1.6) + 5 * Math.sin(step / 3.2);
    return nodes.map(({ key, name, id, counts, baselineScore }, i) => {
        const [north, south, east, west] = counts.map((count, d) => Math.max(0, Math.min(80, count + Math.round(rush + 3 * Math.sin(step / 4 + d + i)))));
        const ns = north + south;
        const ew = east + west;
        const total = ns + ew;
        const density = Math.round(total / 320 * 100);
        const difference = Math.round(Math.abs(ns - ew) / total * 100);
        const recommendedGreenTime = Math.round(25 + density * 0.35);
        const currentGreenTime = changes[key] ?? 30 + i * 3;
        const offset = tick + 6 + i * 14;
        const cycle = currentGreenTime + 3;
        const stage = ((offset % cycle) + cycle) % cycle;
        return {
            key, id, name, north, south, east, west, density, baselineScore,
            currentPhase: Math.floor(offset / cycle) % 2 ? 'NS' : 'EW',
            signalStage: stage < currentGreenTime ? 'GREEN' : 'YELLOW',
            signalCountdown: (stage < currentGreenTime ? currentGreenTime : currentGreenTime + 3) - stage,
            currentGreenTime, recommendedGreenTime, vehiclesPerHour: total * 18,
            waitTime: Math.round(8 + density * 0.45), optimizationScore: Math.min(98, Math.round(100 - Math.abs(ns - ew) * 0.4)),
            status: density >= 80 ? 'HIGH LOAD' : density >= 60 ? 'MONITOR' : 'OPTIMAL',
            decision: { priority: ns >= ew ? 'NORTH / SOUTH' : 'EAST / WEST', difference, estimatedWaitReduction: Math.min(35, Math.max(5, Math.round(difference * 0.8))) }
        };
    });
}

export function demoAnalytics(metric, intersection, seconds, tick, started, changes) {
    const select = items => intersection === 'all' ? items : items.filter(item => item.key === intersection);
    const value = items => {
        const list = select(items).map(item => item[metrics[metric].field]);
        return metric === 'vehicles' && intersection === 'all' ? list.reduce((a, b) => a + b, 0) : average(list);
    };
    const intersections = demoIntersections(tick, changes);
    const items = select(intersections);
    const busiest = [...items].sort((a, b) => b.density - a.density)[0];
    const points = Array.from({ length: 31 }, (_, i) => {
        const offset = Math.round(seconds * (i / 30 - 1));
        return { time: started + (tick + offset) * 1000, value: value(demoIntersections(tick + offset, changes)) };
    });
    const values = points.map(point => point.value);
    const delta = values.at(-1) - values.at(-5);
    const baseline = average(items.map(item => item.baselineScore));
    const current = average(items.map(item => item.optimizationScore));
    return {
        metric, intersection, seconds, points, intersections,
        summary: { current: values.at(-1), average: average(values), peak: Math.max(...values), trend: Math.abs(delta) < (metric === 'vehicles' ? 40 : 2) ? 'STABLE' : delta > 0 ? 'RISING' : 'FALLING' },
        insights: { busiestIntersection: busiest.name, peakLoad: busiest.density, priority: busiest.decision.priority, condition: busiest.density >= 80 ? 'High congestion detected' : 'Traffic is moving' },
        performance: { baseline, current, improvement: current - baseline }
    };
}
