import { lazy, memo, Suspense, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowRightLeft, ArrowUp, Bookmark, ChevronRight, Radio, Route, SlidersHorizontal, Timer } from 'lucide-react';
import { toneOf } from './NetworkMap';
import JunctionMonitor from './JunctionMonitor';
import { PanelHeader, StatCard } from './WorkspacePanel';
import { average, number } from './data';

const directions = [['north', ArrowUp], ['south', ArrowDown], ['east', ArrowRight], ['west', ArrowLeft]];
const label = status => ({ OPTIMAL: 'Free flow', MONITOR: 'Moderate', 'HIGH LOAD': 'Congested' })[status] ?? 'Unknown';
const WaffleChart = lazy(() => import('./vendor/WaffleChart.js'));
const DirectionShare = memo(function DirectionShare({ north, south, east, west }) {
    const data = [['North', north, '#343e3a'], ['South', south, '#557d77'], ['East', east, '#a97636'], ['West', west, '#838a71']]
        .map(([label, value, color]) => ({ label, value, useColor: true, color }));
    return <Suspense fallback={null}><div className="direction-share">
        <div className="direction-share-caption"><strong>Traffic share</strong><span>1 square ≈ 1% of this junction’s vehicles</span></div>
        <WaffleChart data={data} label="Traffic share by approach" unit="vehicles" gridMax={150}/>
    </div></Suspense>;
});

function WatchButton({ item, watched, toggleWatch }) {
    return <button type="button" className="watch-toggle" aria-label={`Watch ${item.name}`} aria-pressed={watched} title={watched ? 'Remove from watchlist' : 'Add to watchlist'} onClick={() => toggleWatch(item.key)}><Bookmark size={17} aria-hidden="true"/></button>;
}

function SignalPanel({ intersection, pending, loaded, onOptimize, controllerRef, watchlist, toggleWatch }) {
    const statusOf = phase => intersection?.currentPhase !== phase ? ['red', 'STOP'] : intersection.signalStage === 'YELLOW' ? ['amber', 'READY'] : ['green', 'GO'];
    const difference = intersection ? intersection.recommendedGreenTime - intersection.currentGreenTime : 0;
    return <section className="panel signal-panel" aria-labelledby="signal-title">
        <PanelHeader index="02" titleId="signal-title" titleRef={controllerRef} title="Signal controller" description={intersection ? `Junction ${intersection.id} · ${intersection.name}` : 'Waiting for intersection data'}>
            {intersection && <WatchButton item={intersection} watched={watchlist.includes(intersection.key)} toggleWatch={toggleWatch}/>}
        </PanelHeader>
        <div className="signal-cycle">
            <div><div className="eyebrow"><Timer size={13}/> SIGNAL COUNTDOWN</div><div className="cycle-value">{intersection?.signalCountdown ?? '—'}<span> sec</span></div><span className="micro">remaining in this stage</span></div>
            <div className="instrument-stage"><div className="lamp-housing" aria-hidden="true" data-stage={intersection?.signalStage}><i/><i/><i/></div><span>{intersection?.signalStage ?? 'STANDBY'}</span></div>
        </div>
        <div className="phase-list">
            {[['NS', 'North / South', ArrowUp], ['EW', 'East / West', ArrowRightLeft]].map(([phase, name, Icon]) => {
                const [color, status] = intersection ? statusOf(phase) : ['muted', '—'];
                return <div key={phase} className="phase-row"><span><Icon size={16}/>{name}</span><span className={`phase-status ${color}`}><i/>{status}</span></div>;
            })}
        </div>
        <div className="recommendation"><div className="recommendation-left"><Timer size={16}/><div><strong>Recommended green</strong><small>Currently {intersection?.currentGreenTime ?? '—'}s{difference ? ` · ${difference > 0 ? '+' : ''}${difference}s suggested` : ''}</small></div></div><strong>{intersection?.recommendedGreenTime ?? '—'}<small>s</small></strong></div>
        {intersection?.decision && <div className="signal-priority"><div className="eyebrow"><Route size={13}/> PHASE PRIORITY</div><strong>{intersection.decision.priority}</strong><p>{intersection.decision.difference ? `${intersection.decision.difference}% demand imbalance across approaches` : 'Traffic demand is balanced across approaches'}</p></div>}
        <button type="button" className="button primary optimize" disabled={!intersection || !loaded || pending} onClick={onOptimize}><SlidersHorizontal size={16}/>{pending ? 'Optimizing…' : 'Optimize signal timing'}<ArrowRight size={17} className="optimize-arrow"/></button>
    </section>;
}

function Junctions({ intersections, selected, inspect, watchlist, watchedOnly, setWatchedOnly, toggleWatch }) {
    const watchFilter = useRef(null);
    const allFilter = useRef(null);
    const watched = intersections.filter(item => watchlist.includes(item.key));
    const items = watchedOnly ? watched : intersections;
    return <section className="network-section" aria-labelledby="junction-title">
        <div className="section-heading junction-heading"><div><h2 id="junction-title">Intersections</h2><p>Inspect a junction or bookmark it for quick access on this browser.</p></div>
            <div className="junction-filter" role="group" aria-label="Filter intersections">
                <button type="button" ref={allFilter} aria-pressed={!watchedOnly} onClick={() => setWatchedOnly(false)}>All <span>{intersections.length}</span></button>
                <button type="button" ref={watchFilter} aria-pressed={watchedOnly} onClick={() => setWatchedOnly(true)}><Bookmark size={15}/> Watchlist <span>{watched.length}</span></button>
            </div>
        </div>
        {items.length ? <div className="junction-grid">{items.map(item => <article key={item.key} className={`panel junction-card ${selected === item.key ? 'active' : ''}`}>
            <button type="button" aria-pressed={selected === item.key} onClick={() => inspect(item.key)} className="junction junction-select">
                <span className="junction-top"><span className={`junction-dot ${toneOf(item.status)}`}><i/></span><span className="junction-id">NODE {item.id}</span></span>
                <strong>{item.name} <ChevronRight size={14} aria-hidden="true"/></strong>
                <span className="junction-meta"><span>{label(item.status)}</span><b>{item.density}%</b></span>
                <span className={`meter ${toneOf(item.status)}`}><i style={{ width: `${item.density}%` }}/></span>
            </button>
            <WatchButton item={item} watched={watchlist.includes(item.key)} toggleWatch={key => {
                if (watchedOnly) watchFilter.current?.focus();
                toggleWatch(key);
            }}/>
        </article>)}</div> : <div className="panel watch-empty"><Bookmark size={20}/><div><strong>{watchedOnly ? 'No watched intersections' : 'No intersection data yet'}</strong><p>{watchedOnly ? 'Bookmark a junction from the full list to keep it here.' : 'Junctions will appear when the traffic feed is available.'}</p></div>{watchedOnly && <button type="button" className="button secondary" onClick={() => { setWatchedOnly(false); allFilter.current?.focus(); }}>Show all intersections</button>}</div>}
    </section>;
}

function DetailPanels({ intersection, events }) {
    return <div className="detail-grid">
        <section className="panel detail-panel"><PanelHeader index="03" title="Directional demand" description={`${intersection?.name ?? 'No intersection selected'} · vehicles per approach`}/>
            {directions.map(([direction, Icon]) => <div className="direction-row" key={direction}><span><Icon size={15}/>{direction}</span><div className="meter green"><i style={{ width: `${(intersection?.[direction] ?? 0) / 80 * 100}%` }}/></div><b>{intersection?.[direction] ?? '—'}</b></div>)}
            {intersection && directions.some(([key]) => intersection[key] > 0) && <DirectionShare north={intersection.north} south={intersection.south} east={intersection.east} west={intersection.west}/>}
            {intersection?.decision && <div className="insight-note"><Route size={17}/><span><b>{intersection.decision.priority}</b> has priority, with an estimated <b>{intersection.decision.estimatedWaitReduction}%</b> potential wait reduction.</span></div>}
        </section>
        <section className="panel detail-panel" aria-labelledby="activity-title"><PanelHeader index="04" titleId="activity-title" title="Recent activity" description="Latest events across the network"/>
            {events.length ? <ul className="event-list">{events.slice(0, 5).map((event, i) => <li key={event._id ?? `${event.createdAt}-${i}`}><span className="event-icon">{event.type === 'optimized' ? <SlidersHorizontal size={15}/> : <Radio size={15}/>}</span><div><strong>{event.message}</strong><time dateTime={new Date(event.createdAt).toISOString()}>{new Date(event.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time></div></li>)}</ul> : <div className="empty-state">No network events recorded yet.</div>}
        </section>
    </div>;
}

export default function Operations({ data, selected, onSelect, onOptimize, pending, live, demo, watchlist, watchedOnly, setWatchedOnly, toggleWatch }) {
    const controllerRef = useRef(null);
    const { intersections = [], events = [] } = data ?? {};
    const intersection = intersections.find(item => item.key === selected);
    const busiest = intersections.reduce((highest, item) => !highest || item.density > highest.density ? item : highest, null);
    const value = metric => intersections.length ? number(average(intersections.map(item => item[metric]))) : '—';
    const overloaded = intersections.filter(item => item.status === 'HIGH LOAD').length;
    function inspect(key) {
        onSelect(key);
        controllerRef.current?.focus();
    }
    return <>
        <div className="operations-grid">
            <JunctionMonitor intersections={intersections} {...{ selected, onSelect, live, demo }}/>
            <SignalPanel intersection={intersection} pending={pending} loaded={demo || live} onOptimize={onOptimize} controllerRef={controllerRef} {...{ watchlist, toggleWatch }}/>
        </div>
        <section className="network-brief" aria-labelledby="network-brief-title">
            <div className="brief-copy">
                <span className="brief-kicker"><Radio size={14}/> NETWORK BRIEF {busiest && !demo && !live ? '· LAST KNOWN DATA' : ''}</span>
                <h2 id="network-brief-title">{busiest ? overloaded ? `${overloaded} congested ${overloaded === 1 ? 'junction' : 'junctions'}` : 'No congested junctions' : 'Waiting for traffic data'}</h2>
                <p>{busiest ? <>Highest load: <strong>{busiest.name}</strong> · {busiest.density}% density</> : 'The network brief will update once intersection data arrives.'}</p>
            </div>
            {busiest && <button type="button" className="button brief-action" onClick={() => inspect(busiest.key)}>Inspect busiest junction <ArrowRight size={17}/></button>}
        </section>
        <div className="stats-grid" aria-label="Network metrics">
            <StatCard title="Network density" value={value('density')} unit="%" note={overloaded ? `${overloaded} congested ${overloaded === 1 ? 'junction' : 'junctions'}` : 'Mean load across junctions'}/>
            <StatCard title="Vehicle flow" value={intersections.length ? number(intersections.reduce((total, item) => total + item.vehiclesPerHour, 0)) : '—'} unit="veh/h" note="Combined network throughput"/>
            <StatCard title="Average wait" value={value('waitTime')} unit="s" note="Estimated per approach"/>
            <StatCard title="Optimization score" value={value('optimizationScore')} unit="%" note="Mean signal efficiency"/>
        </div>
        <Junctions {...{ intersections, selected, inspect, watchlist, watchedOnly, setWatchedOnly, toggleWatch }}/>
        <DetailPanels intersection={intersection} events={events}/>
    </>;
}
