import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Box, ChartNoAxesColumnIncreasing, Crosshair, Layers3, Pause, Play, Radio, Route, ScanLine, Sparkles } from 'lucide-react';
import CityStory, { CityImage, useLandingMotion } from './CityStory';
import './landing.css';
import './story.css';

const demo = '/dashboard.html?demo=1';
const projects = [
    { title: 'Read the network.', description: 'See which junctions are backing up, where traffic is moving, and how much demand is coming from each approach.', icon: Crosshair, style: 'monitor' },
    { title: 'Give green time where it counts.', description: 'Inspect the current phase and apply an adaptive green-time recommendation to the intersection you select.', icon: Sparkles, style: 'optimize' },
    { title: 'See how traffic changes.', description: 'Compare junctions, replay recent trends, and measure signal performance against its recorded baseline.', icon: ChartNoAxesColumnIncreasing, style: 'measure' }
];

function ProductLink({ href, navigate, children, ...props }) {
    return <a {...props} href={href} onClick={event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(href);
    }}>{children}</a>;
}

function CityBlueprint() {
    const blocks = Array.from({ length: 16 }, (_, i) => ({ x: i % 4 * 56 - 84, y: Math.floor(i / 4) * 56 - 84, h: 17 + i * 23 % 74 }));
    return <svg className="city-blueprint" viewBox="0 0 640 450" aria-hidden="true">
        <defs><linearGradient id="blueprint-base" x2="1" y2="1"><stop stopColor="#284d58"/><stop offset="1" stopColor="#0b232d"/></linearGradient></defs>
        <g transform="translate(321 242) matrix(1.15 .55 -1.15 .55 0 0)">
            <rect x="-118" y="-118" width="236" height="236" fill="url(#blueprint-base)" stroke="#5f9693" strokeWidth="2" />
            {[-56, 0, 56].map(n => <g key={n} fill="none" stroke="#80c6ab" strokeOpacity=".55" strokeWidth="2" strokeDasharray="10 6"><path d={`M${n} -112v224`}/><path d={`M-112 ${n}h224`}/></g>)}
            {blocks.map(({ x, y, h }) => <g key={`${x}/${y}`}><rect x={x - 21} y={y - 21} width="42" height="42" fill="#35595d" stroke="#527e7c"/><path d={`M${x - 13} ${y - 12}h25v25h-25z`} fill={h > 45 ? '#638c8a' : '#476d75'} stroke="#82a8a4"/></g>)}
            {[[-56, -56], [0, 0], [56, -56], [-56, 56]].map(([x, y]) => <circle key={`${x}/${y}`} cx={x} cy={y} r="8" fill="#82f494" fillOpacity=".36" stroke="#a5ffab" strokeWidth="2"/>)}
        </g>
    </svg>;
}

function CityLab() {
    const canvas = useRef(null);
    const instance = useRef(null);
    const drag = useRef(null);
    const [ready, setReady] = useState(false);
    const [fallback, setFallback] = useState(false);
    const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [paused, setPaused] = useState(false);
    const [mode, setMode] = useState('adaptive');
    const [yaw, setYaw] = useState(0);
    const [timing, setTiming] = useState(null);
    const state = useRef({ mode, paused, yaw, reduced });

    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = e => setReduced(e.matches);
        preference.addEventListener('change', update);
        return () => preference.removeEventListener('change', update);
    }, []);
    useEffect(() => {
        let active = true;
        const element = canvas.current;
        const contextLost = event => {
            event.preventDefault();
            instance.current?.dispose();
            instance.current = null;
            setReady(false);
            setFallback(true);
        };
        element.addEventListener('webglcontextlost', contextLost);
        if (!('WebGL2RenderingContext' in window)) setFallback(true);
        else import('./city').then(({ mountCity }) => {
            if (!active) return;
            try {
                if (!element.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) { setFallback(true); return; }
                instance.current = mountCity(element, setTiming);
                instance.current.update(state.current);
                setReady(true);
            } catch { setFallback(true); }
        }).catch(() => { if (active) setFallback(true); });
        return () => {
            active = false;
            element.removeEventListener('webglcontextlost', contextLost);
            instance.current?.dispose();
            instance.current = null;
        };
    }, []);
    useEffect(() => {
        state.current = { mode, paused, yaw, reduced };
        instance.current?.update(state.current);
    }, [mode, paused, yaw, reduced]);

    return <figure className="city-lab" data-city-state={ready ? 'ready' : fallback ? 'fallback' : 'loading'} aria-labelledby="lab-title">
        <div className="lab-grid" aria-hidden="true"/>
        <div className="lab-top"><div><div className="lab-id"><Box size={14}/> SIMULATION / 01</div><h2 id="lab-title">The traffic lab</h2></div><span className="lab-live"><i/>{fallback ? 'BLUEPRINT' : paused || reduced ? 'STILL FRAME' : 'RUNNING'}</span></div>
        {!ready && <CityBlueprint/>}
        <canvas ref={canvas} className={ready ? 'lab-canvas ready' : 'lab-canvas'} aria-hidden="true"
            onPointerDown={event => {
                if (!ready || (event.pointerType === 'mouse' && event.button !== 0)) return;
                drag.current = { id: event.pointerId, x: event.clientX, yaw };
                event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={event => {
                if (event.pointerId === drag.current?.id) setYaw(drag.current.yaw + (drag.current.x - event.clientX) * .009);
            }}
            onLostPointerCapture={() => { drag.current = null; }}
        />
        <div className="lab-telemetry"><div><Activity size={14}/><span>{ready ? timing?.phase : fallback ? 'SCHEMATIC VIEW' : 'LOADING CITY MODEL'}</span></div><small>{ready && timing ? `E/W ${timing.eastWest}s · N/S ${timing.northSouth}s` : 'Illustrative traffic network'}</small></div>
        {ready && <span className="lab-orbit-hint"><Crosshair size={13}/> Drag to orbit</span>}
        <div className="lab-bottom">
            <div className="lab-modes" role="group" aria-label="Simulation mode">
                <button type="button" aria-pressed={mode === 'adaptive'} onClick={() => setMode('adaptive')} disabled={!ready}>Adaptive</button>
                <button type="button" aria-pressed={mode === 'fixed'} onClick={() => setMode('fixed')} disabled={!ready}>Fixed cycle</button>
            </div>
            <div className="lab-controls" role="group" aria-label="City view controls">
                <button type="button" title="Rotate left" aria-label="Rotate city left" onClick={() => setYaw(value => value - Math.PI / 4)} disabled={!ready}><ArrowLeft size={17}/></button>
                <button type="button" title="Rotate right" aria-label="Rotate city right" onClick={() => setYaw(value => value + Math.PI / 4)} disabled={!ready}><ArrowRight size={17}/></button>
                <button type="button" title={reduced ? 'Reduced motion is enabled' : paused ? 'Resume animation' : 'Pause animation'} aria-label={paused ? 'Resume animation' : 'Pause animation'} onClick={() => setPaused(value => !value)} disabled={!ready || reduced}>{paused || reduced ? <Play size={16}/> : <Pause size={16}/>}</button>
            </div>
        </div>
    </figure>;
}

function FeatureArt({ style }) {
    if (style === 'monitor') return <div className="feature-art monitor-art" aria-hidden="true"><div className="mini-grid"><i/><i/><i/><i/></div><span><i/> FOUR JUNCTIONS</span></div>;
    if (style === 'optimize') return <div className="feature-art optimize-art" aria-hidden="true"><div className="mini-signal"><i/><i/><i/></div><div className="mini-phase"><span>GREEN PHASE</span><strong>Adaptive</strong></div></div>;
    return <div className="feature-art measure-art" aria-hidden="true"><svg viewBox="0 0 250 64" preserveAspectRatio="none"><path d="M0 52Q18 42 40 46T77 38T111 33T149 40T181 22T209 18T250 4V64H0Z" fill="currentColor" opacity=".12"/><path d="M0 52Q18 42 40 46T77 38T111 33T149 40T181 22T209 18T250 4" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg><span>TRAFFIC HISTORY</span></div>;
}

export default function Landing({ navigate }) {
    const root = useRef(null);
    useLandingMotion(root);
    return <div className="product-page" ref={root}>
        <a href="#product-content" className="skip-link">Skip to content</a>
        <div className="product-reading-line" aria-hidden="true"><i/></div>
        <header className="product-nav"><div className="product-wrap product-nav-inner">
            <ProductLink className="product-brand" href="/smartflow.html" navigate={navigate}><span><AudioLines size={22}/></span>SmartFlow<b>.</b></ProductLink>
            <nav aria-label="Product"><a href="#traffic-lab">3D Lab</a><a href="#city-story">The Night Shift</a><a href="#capabilities">Capabilities</a></nav>
            <ProductLink className="product-nav-action" href="/login.html" navigate={navigate}>Operator sign in <ArrowUpRight size={16}/></ProductLink>
        </div></header>
        <main id="product-content">
            <section className="product-hero-shell" aria-labelledby="product-heading">
                <CityImage image="city-hero" className="hero-photo" priority/>
                <div className="hero-scrim" aria-hidden="true"/>
                <div className="product-hero product-wrap">
                <div className="product-hero-copy">
                    <div className="product-kicker"><span><Radio size={15}/></span> ADAPTIVE TRAFFIC INTELLIGENCE</div>
                    <h1 id="product-heading">A smarter<br className="hero-break"/> way to <em>move<span>.</span></em></h1>
                    <p>See the whole traffic network, spot bottlenecks, and tune signals from a single workspace.</p>
                    <div className="product-actions"><ProductLink className="product-primary" href={demo} navigate={navigate}>Launch the demo <ArrowUpRight size={19}/></ProductLink><a href="#city-story" className="product-secondary">Explore the night shift <ArrowDown size={17}/></a></div>
                    <div className="product-footnote"><ScanLine size={15}/> SIMULATED NETWORK <span/> NO ACCOUNT REQUIRED</div>
                </div>
                <div id="traffic-lab" className="hero-lab"><CityLab/></div>
                </div>
                <div className="hero-caption product-wrap" aria-hidden="true"><span><Crosshair size={13}/> CONTROL ROOM / 01</span><span>SCROLL FOR THE NIGHT SHIFT <ArrowDown size={13}/></span></div>
            </section>
            <div className="product-wrap product-specs" aria-label="SmartFlow at a glance">
                <div><span>01 / NETWORK</span><strong><Route size={19}/> 4 modeled junctions</strong></div>
                <div><span>02 / SIGNALS</span><strong><Activity size={19}/> Adaptive timing</strong></div>
                <div><span>03 / HISTORY</span><strong><Layers3 size={19}/> Filterable analytics</strong></div>
            </div>
            <CityStory/>
            <section id="capabilities" className="product-capabilities product-wrap" aria-labelledby="capabilities-title">
                <div className="product-section-title" data-reveal><div><span className="product-index">THE WORKSPACE</span><h2 id="capabilities-title">From congestion<br/> to <em>clear decisions.</em></h2></div><p>Monitor, adjust, and review the network without losing sight of what’s happening at street level.</p></div>
                <div className="product-feature-grid">{projects.map(({ title, description, icon: Icon, style }, i) => <article className="product-feature" key={title} data-reveal style={{ '--reveal-delay': `${i * 85}ms` }}><FeatureArt style={style}/><div className="feature-body"><div className="feature-index"><Icon size={17}/><span>0{i + 1}</span></div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
            </section>
            <section className="product-wrap product-end" aria-labelledby="end-title" data-reveal><div><span className="product-index">TRY SMARTFLOW</span><h2 id="end-title">Take the controls.</h2><p>Explore the dashboard and try a signal change in the simulation.</p></div><ProductLink className="product-primary" href={demo} navigate={navigate}>Open demo dashboard <ArrowUpRight size={18}/></ProductLink><ArrowDownRight className="end-deco" size={185} aria-hidden="true"/></section>
        </main>
        <footer className="product-wrap product-footer"><span><AudioLines size={17}/> SmartFlow Traffic Intelligence</span></footer>
    </div>;
}
