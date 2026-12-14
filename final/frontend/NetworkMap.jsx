import { useState, useId } from 'react';
import { Crosshair, Layers2, LocateFixed, Minus, Plus, Radio } from 'lucide-react';
import { nodes } from './data';

const cols = [-14, 35, 79, 123, 172, 223, 276, 343, 390, 445, 502, 550, 590, 623, 676, 735, 794];
const rows = [-15, 28, 57, 82, 115, 149, 182, 210, 237, 272, 300, 335, 377];
const water = 'M-35 343 C53 342 68 306 112 298 C154 289 188 329 226 338 C273 350 300 353 344 342 C417 321 423 286 468 282 C515 277 528 303 574 309 C621 313 647 285 677 267 C706 250 736 254 812 226 L812 400 L-35 400 Z';
const parkAreas = [[82, 86, 36, 25], [177, 154, 40, 23], [227, 239, 43, 29], [396, 61, 43, 17], [554, 184, 33, 22], [629, 31, 42, 22], [681, 116, 49, 29]];
const roads = [
    'M-15 237H535Q553 237 565 225L596 195Q607 184 625 184H795',
    'M-15 149H519Q537 149 551 136L598 92Q608 82 625 82H795',
    'M-15 82H202Q217 82 232 73L288 38Q303 28 321 28H775',
    'M172 -10V260L145 322V390', 'M343 -10V370', 'M502 -10V360', 'M623 -10V325'
];
const routeLines = [
    ['M-12 149H343V31', 'central'], ['M343 149V237H172V338', 'park'],
    ['M343 149H519Q537 149 551 136L598 92Q608 82 625 82H774', 'main'],
    ['M623 -10V82', 'main'], ['M172 237H535Q553 237 565 225L596 195Q607 184 625 184H774', 'market'], ['M502 237V149', 'market']
];

export const toneOf = status => ({ OPTIMAL: 'green', MONITOR: 'amber', 'HIGH LOAD': 'red' })[status] ?? 'muted';

export default function NetworkMap({ intersections, selected, onSelect, live, demo }) {
    const [zoom, setZoom] = useState(1);
    const [traffic, setTraffic] = useState(true);
    const id = useId();
    const active = nodes.find(node => node.key === selected) ?? nodes[0];
    const centerX = Math.min(760-380/zoom, Math.max(380/zoom, active.x));
    const centerY = Math.min(355-177.5/zoom, Math.max(177.5/zoom, active.y));
    const byKey = Object.fromEntries(intersections.map(item => [item.key, item]));
    const enlarge = step => setZoom(current => Math.max(1, Math.min(1.8, +(current + step).toFixed(2))));

    return <section className="panel map-panel" aria-labelledby="network-map-title">
        <div className="panel-head map-head">
            <div className="panel-title"><span className="plate-number">01</span><div><h2 id="network-map-title">Junction atlas</h2><p>Street plan · {intersections.length || '—'} monitored intersections</p></div></div>
            <span className={`map-status ${live || demo ? 'map-online' : ''}`}><Radio size={14} /> {demo ? 'SIMULATION' : live ? 'LIVE FEED' : 'STANDBY'}</span>
        </div>
        <div className="map-viewport">
            <svg className="city-map" viewBox={`0 0 ${760} ${355}`} aria-label="Interactive schematic of the SmartFlow traffic network">
                <defs>
                    <pattern id={`${id}-water`} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#24605b" strokeOpacity=".27" strokeWidth="1" /></pattern>
                </defs>
                <rect width="760" height="355" fill="var(--atlas-night)"/>
                <g className="map-scale" style={{ transform: `translate(380px, 177.5px) scale(${zoom}) translate(${-centerX}px, ${-centerY}px)` }}>
                    <rect x="-30" y="-25" width="850" height="425" fill="#172829" />
                    <g aria-hidden="true">
                        {cols.slice(0, -1).flatMap((x, i) => rows.slice(0, -1).map((y, j) => {
                            const w = cols[i + 1] - x - 5;
                            const h = rows[j + 1] - y - 5;
                            const offset = (i * 7 + j * 5) % 15;
                            return <g key={`${i}-${j}`} transform={`translate(${x + 2.5} ${y + 2.5})`}><rect width={w} height={h} rx="1.5" fill={['#233637', '#233332', '#293b3c', '#203332'][offset % 4]} stroke="#39504b" strokeWidth=".65" />
                                {h > 17 && <g fill="#6e8580" opacity={.20 + offset / 85}><rect x="3" y="3" width={Math.max(4, w * .36)} height={h * .38} rx=".8"/><rect x={w * .52} y="3" width={w * .4} height={h * .28} rx=".8"/><rect x="4" y={h * .58} width={w * .25} height={h * .29} rx=".8"/><rect x={w * .42} y={h * .51} width={w * .47} height={h * .37} rx=".8"/></g>}
                            </g>;
                        }))}
                        {parkAreas.map(([x, y, w, h]) => <g key={x}><rect {...{ x, y, width: w, height: h }} rx="2" fill="#36533f"/><path d={`M${x + 3} ${y + h - 4} l${w / 2} ${-h / 2} ${w / 3} ${h / 3}`} fill="none" stroke="#abbc98" strokeOpacity=".5" strokeDasharray="2 2" /></g>)}
                        <path d={water} fill="#203f46" stroke="#456967" strokeWidth="2"/>
                        <path d={water} fill={`url(#${id}-water)`} />
                        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                            {roads.map(d => <path key={d} d={d} stroke="#62746b" strokeWidth="9"/>)}
                            {roads.map(d => <path key={d} d={d} stroke="#35433f" strokeWidth="6.5"/>)}
                            {roads.map(d => <path key={d} d={d} stroke="#4c6251" strokeWidth=".65" strokeDasharray="4 5"/>)}
                        </g>
                        <g className="map-landmarks"><text x="56" y="65">WEST END</text><text x="391" y="106">CIVIC DISTRICT</text><text x="556" y="207">EAST WARD</text><text x="238" y="282">RIVER PARK</text><text x="405" y="334" transform="rotate(-18 405 334)">S M A R T   R I V E R</text></g>
                        {traffic && <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                            {routeLines.map(([d, key]) => <path key={d} d={d} className={`route-${toneOf(byKey[key]?.status)}`} strokeWidth="8" opacity=".15"/>)}
                            {routeLines.map(([d, key]) => <path key={d} d={d} className={`route-${toneOf(byKey[key]?.status)}`} strokeWidth="2.7" opacity=".83"/>)}
                        </g>}
                    </g>
                    {nodes.map(({ key, id: nodeId, short, x, y }) => {
                        const focused = selected === key;
                        const color = toneOf(byKey[key]?.status);
                        return <g key={key} className={`map-node ${color}${focused ? ' selected' : ''}`} transform={`translate(${x} ${y})`} tabIndex={0} role="button" aria-label={`Select ${byKey[key]?.name ?? short}`} aria-pressed={focused} onClick={() => onSelect(key)} onKeyDown={event => {
                            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(key); }
                        }}>
                            {focused && <circle r="23" className="node-halo"/>}
                            <circle r="31" fill="transparent"/><circle r={focused ? 15 : 12} className="node-ring"/><text className="atlas-node-id" textAnchor="middle" y="4">{nodeId.slice(-2)}</text>
                            <rect x="-51" y="19" width="102" height="26" rx="4" className="node-label"/><text textAnchor="middle" y="37">{short}</text>
                        </g>;
                    })}
                </g>
            </svg>
            <div className="map-coordinate"><Crosshair size={12}/> CITY GRID / 01</div>
            <button className="map-layers" title="Toggle traffic routes" aria-pressed={traffic} aria-label="Toggle traffic routes" onClick={() => setTraffic(value => !value)}><Layers2 size={16}/></button>
            <div className="map-controls" aria-label="Map zoom controls"><button aria-label="Zoom in" title="Zoom in" onClick={() => enlarge(.2)} disabled={zoom >= 1.8}><Plus size={15}/></button><button aria-label="Zoom out" title="Zoom out" onClick={() => enlarge(-.2)} disabled={zoom <= 1}><Minus size={15}/></button><button aria-label="Reset map view" title="Reset map view" onClick={() => setZoom(1)}><LocateFixed size={15}/></button></div>
            <div className="map-scale-label"><i/> SCHEMATIC VIEW</div>
        </div>
        <div className="map-footer"><div className="map-legend"><span><i className="green"/> Free flow</span><span><i className="amber"/> Moderate</span><span><i className="red"/> Congested</span></div><span className="map-hint"><LocateFixed size={13}/> Select a node to inspect</span></div>
    </section>;
}
