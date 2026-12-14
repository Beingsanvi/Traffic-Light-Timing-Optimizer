// Deterministic replay: a given junction, signal plan and second produce the
// same observation when revisiting a window or switching between metrics.
const cache = new Map();
const mod = (n, m) => ((n % m) + m) % m;
// Deterministic 32-bit integer hash mapped to [0, 1) so demo ticks replay consistently.
function noise(t, seed) {
    let n = Math.imul(t | 0, 0x45d9f3b) ^ Math.imul(seed + 1, 0x27d4eb2d);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function modelJunction(tick, junction, counts, green) {
    const key = `${tick}:${junction}:${green}`;
    if (cache.has(key)) return cache.get(key);
    // Each phase includes the configured green duration followed by a fixed 3-second yellow clearance.
    const cycle = green + 3;
    const queues = counts.map(n => n / 4);
    let departed = 0, arrivals = 0, queuedSeconds = 0, stage, ns;
    // Warm up queues over 90 seconds before measuring a rolling 15-second discharge rate.
    for (let t = tick - 90; t <= tick; t++) {
        // Stagger signal offsets across junctions so neighboring intersections do not switch in lockstep.
        const offset = t + 6 + junction * 14;
        stage = mod(offset, cycle);
        ns = mod(Math.floor(offset / cycle), 2) === 0;
        for (let d = 0; d < 4; d++) {
            const seed = 4 * junction + d;
            // Combine slow demand drift (57s period) with short vehicle platoons (8s period).
            const demand = counts[d] / 200 * (.65 + noise(Math.floor(t / 57), seed));
            const platoon = .55 + 1.4 * noise(Math.floor((t + d * 3) / 8), seed + 19);
            const incoming = Math.floor(demand * platoon + noise(t, seed + 41));
            // Approaches 0/1 belong to NS and 2/3 belong to EW; vehicles discharge only during green.
            const open = stage < green && (d < 2) === ns;
            const available = Math.min(80, queues[d] + incoming);
            // One lane per approach: slower startup discharge in the first 2s, then ~0.4-0.6 veh/s.
            const exits = open ? Math.min(available, stage < 2 ? .15 : .40 + .20 * noise(t, seed + 61)) : 0;
            queues[d] = available - exits;
            if (t > tick - 15) { departed += exits; arrivals += incoming; queuedSeconds += queues[d]; }
        }
    }
    const waitTime = Math.min(120, Math.round(queuedSeconds / Math.max(1, arrivals)));
    // Scale 15s discharge to vehicles/hour (x240) and penalize wait time plus unserved queue buildup.
    const result = { queues: queues.map(Math.round), vehiclesPerHour: Math.round(departed * 240), waitTime,
        optimizationScore: Math.round(Math.max(25, Math.min(99, 100 - .57 * waitTime - Math.max(0, arrivals - departed) * .35))),
        currentPhase: ns ? 'NS' : 'EW', signalStage: stage < green ? 'GREEN' : 'YELLOW', signalCountdown: (stage < green ? green : cycle) - stage };
    // Bound memo cache size for long-running browser demo sessions.
    if (cache.size >= 3000) cache.clear();
    cache.set(key, result);
    return result;
}
