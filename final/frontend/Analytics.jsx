import { useState } from 'react';

import { Activity, ArrowUpRight, Download, Pause, Play } from 'lucide-react';

import { toneOf } from './NetworkMap';
import { PanelHeader, StatCard } from './WorkspacePanel';
import { formatMetric, metrics, nodes, number } from './data';
import { historyCsv } from './traffic-tools.js';
import './observation-desk.css';

const formatTimeLabel = value => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function HistoryChart({ points, metric, widen, paused, junction }) {
    const [selectedSampleIndex, setSelectedSampleIndex] = useState(null);
    if (points.length < 2) {
        const point = points[0];
        return <div className="observation-sheet">
            <div className="observation-meta"><span>FIELD NOTE / {point ? '001' : '000'}</span><span>{paused ? 'Paused' : 'Selected window'}</span></div>
            <div className="observation-body"><div><span className="observation-label">{point ? metrics[metric].label : 'Observation history'}</span>
                <strong className="observation-value">{point ? formatMetric(metric, point.value) : 'No readings yet'}</strong>
                <p>{junction}{point && <> · <time dateTime={new Date(point.time).toISOString()}>{formatTimeLabel(point.time)}</time></>}</p></div>
                <svg className="observation-mark" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M32 0v28q0 5-5 5H0m100 0H73q-5 0-5-5V0M0 67h27q5 0 5 5v28m36 0V72q0-5 5-5h27"/><path strokeDasharray="3 5" d="M50 0v34m0 32v34M0 50h34m32 0h34"/></g><circle cx="50" cy="50" r="9" fill="none" stroke="currentColor"/><circle cx="50" cy="50" r="3" fill="currentColor"/></svg>
            </div>
            <div className="observation-foot"><span>{point ? 'One reading in this window. A trend needs two.' : 'No observations in this window.'}</span>{widen && <button type="button" onClick={widen}>Widen time window <ArrowUpRight size={15}/></button>}</div>
        </div>;
    }
    const values = points.map(point => point.value);
    const yAxisMax = metrics[metric].max ?? Math.max(4, Math.ceil(Math.max(...values) * 1.12 / 4) * 4);
    const windowStartMs = new Date(points[0].time).getTime();
    const windowEndMs = new Date(points.at(-1).time).getTime();
    const plotCoordinates = points.map(({ time, value }) => [700 * (new Date(time).getTime() - windowStartMs) / (windowEndMs - windowStartMs || 1), 200 * (1 - value / yAxisMax)]);
    const polylinePoints = plotCoordinates.map(point => point.join(',')).join(' ');
    const activeIndex = Math.min(selectedSampleIndex ?? points.length - 1, points.length - 1);
    return <><div className="history-field"><div className="history-readout"><strong>{formatMetric(metric, values[activeIndex])}</strong><span>{selectedSampleIndex === null ? 'Latest sample' : 'Selected sample'}<time>{formatTimeLabel(points[activeIndex].time)}</time></span></div><div className="chart" role="img" aria-label={`${metrics[metric].label} from ${formatTimeLabel(windowStartMs)} to ${formatTimeLabel(windowEndMs)}. First ${formatMetric(metric, values[0])}; latest ${formatMetric(metric, values.at(-1))}.`}>
        <div className="chart-labels" aria-hidden="true">{[1, .75, .5, .25, 0].map(scale => <span key={scale}>{number(yAxisMax * scale)}</span>)}</div>
        <svg viewBox="0 -4 700 208" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100, 150, 200].map(y => <line key={y} x1="0" x2="700" y1={y} y2={y} stroke="var(--plot-grid)" strokeDasharray="3 6"/>)}
            <polygon points={`0,200 ${polylinePoints} ${plotCoordinates.at(-1)[0]},200`} fill="var(--trace)" opacity=".08"/>
            <polyline points={polylinePoints} fill="none" stroke="var(--trace)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
            <line x1={plotCoordinates[activeIndex][0]} x2={plotCoordinates[activeIndex][0]} y1="0" y2="200" stroke="#d4d8ce" strokeDasharray="2 4"/><circle cx={plotCoordinates[activeIndex][0]} cy={plotCoordinates[activeIndex][1]} r="4" fill="#fff"/>
        </svg>
        <div className="chart-times" aria-hidden="true"><span>{formatTimeLabel(windowStartMs)}</span><span>{formatTimeLabel(windowEndMs)}</span></div>
    </div></div><label className="sample-scrubber">Inspect samples<input type="range" min="0" max={points.length-1} value={activeIndex} aria-valuetext={`${formatTimeLabel(points[activeIndex].time)}, ${formatMetric(metric,values[activeIndex])}`} onChange={e=>setSelectedSampleIndex(+e.target.value === points.length-1 ? null : +e.target.value)}/></label></>;
}

export default function Analytics({ data, metric, intersection, seconds, setMetric, setIntersection, setSeconds, paused, setPaused, demo, simulated, historySource, setHistorySource, feedError }) {
    const pointCount = data?.points.length ?? 0;
    const formatSummaryMetric = key => data && (key === 'current' || pointCount) ? formatMetric(metric, data.summary[key]) : '—';
    const chartTitle = metrics[metric].label;
    const selectedJunctionLabel = intersection === 'all' ? 'All monitored intersections' : nodes.find(item => item.key === intersection)?.name;
    const rankedIntersections = [...(data?.intersections ?? [])].sort((a, b) => b.density - a.density);
    const busiestIntersection = rankedIntersections[0];
    function exportCsv() {
        if (!pointCount) return;
        const file = new Blob(['\ufeff', historyCsv(data, demo, simulated)], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = `smartflow-${demo ? 'demo' : simulated ? 'simulated' : 'recorded'}-${data.metric}-${data.intersection}-${data.seconds}s.csv`;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return <>
        <div className="history-workbench">
        <section className="panel analytics-filters" aria-labelledby="analytics-filter-title">
            <PanelHeader index="01" titleId="analytics-filter-title" title="History filters" description={paused ? 'Updates paused' : 'Observation settings'}><button className="button secondary pause-button" type="button" disabled={!data} aria-label={paused ? 'Resume updates' : 'Pause updates'} onClick={() => setPaused(!paused)}>{paused ? <Play size={15}/> : <Pause size={15}/>} {paused ? 'Resume' : 'Pause'}</button></PanelHeader>
            <div className="filter-panel">
            {!demo && <label><span>Data source</span><select value={historySource} disabled={paused} onChange={e => setHistorySource(e.target.value)}><option value="simulation">Traffic simulation</option><option value="recorded">Recorded history</option></select></label>}
            <label><span id="metric-label">Metric</span><select aria-labelledby="metric-label" value={metric} disabled={paused} onChange={event => setMetric(event.target.value)}>{Object.entries(metrics).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
            <label><span id="intersection-label">Intersection</span><select aria-labelledby="intersection-label" value={intersection} disabled={paused} onChange={event => setIntersection(event.target.value)}><option value="all">All intersections</option>{nodes.map(node => <option key={node.key} value={node.key}>{node.name}</option>)}</select></label>
            <label><span id="window-label">Time window</span><select aria-labelledby="window-label" value={seconds} disabled={paused} onChange={event => setSeconds(Number(event.target.value))}><option value="30">Last 30 seconds</option><option value="60">Last minute</option><option value="300">Last 5 minutes</option><option value="900">Last 15 minutes</option><option value="3600">Last hour</option></select></label>
            </div>
             <div className="export-block"><span>{number(pointCount)} {pointCount === 1 ? 'observation' : 'observations'} · UTC</span><button type="button" className="button primary csv-button" onClick={exportCsv} disabled={!pointCount}><Download size={16}/> Download CSV</button></div>
        </section>
        <section className="panel chart-panel console-surface" aria-labelledby="chart-title">
            <PanelHeader index="02" titleId="chart-title" title={data && pointCount < 2 ? 'Observation snapshot' : `${chartTitle} over time`} description={`${selectedJunctionLabel} · ${simulated ? 'Simulated traffic' : 'Recorded history'}${paused ? ' · Paused' : feedError ? ' · Last available' : ''}`}/>
            {data ? <HistoryChart key={`${metric}-${intersection}-${seconds}`} points={data.points} metric={metric} paused={paused} junction={selectedJunctionLabel} widen={!paused && seconds < 3600 ? () => setSeconds([300,900,3600].find(value => value > seconds)) : null}/> : <div className="chart-empty"><Activity size={26}/><span>{paused ? 'Updates paused' : 'Waiting for analytics…'}</span></div>}
        </section>
        </div>
        <div className="stats-grid">
            <StatCard title="Current" value={formatSummaryMetric('current')} note={chartTitle}/>
             <StatCard title="Window average" value={formatSummaryMetric('average')} note={simulated ? 'Across simulated observations' : 'Across recorded observations'}/>
             <StatCard title="Window peak" value={formatSummaryMetric('peak')} note="Highest value in this window"/>
            <StatCard title="Recent trend" value={pointCount >= 5 ? data.summary.trend[0] + data.summary.trend.slice(1).toLowerCase() : '—'} note="Latest five observations"/>
        </div>
        <div className="detail-grid">
            <section className="panel detail-panel"><PanelHeader index="03" title="Intersection comparison" description="All junctions · busiest first"/>
                {rankedIntersections.map((item, index) => <div className={`comparison-row${item.key === intersection ? ' comparison-selected' : ''}`} key={item.key}><div><strong><span className="comparison-rank">{String(index + 1).padStart(2, '0')}</span> {item.name}</strong><span>{item.density}% load · {item.optimizationScore}% score</span></div><div className={`meter ${toneOf(item.status)}`}><i style={{ width: `${item.density}%` }}/></div></div>)}
                {!rankedIntersections.length && <div className="empty-state">No observations to compare yet.</div>}
            </section>
            <section className="panel detail-panel"><PanelHeader index="04" title="Traffic insights" description={selectedJunctionLabel}/>
                {data ? <><dl className="insight-list"><div><dt>Condition</dt><dd>{data.insights.condition}</dd></div>{busiestIntersection && <div><dt>Busiest in the network</dt><dd>{busiestIntersection.name} · {busiestIntersection.density}%</dd></div>}<div><dt>Priority direction</dt><dd>{data.insights.priority}</dd></div></dl><div className="insight-note"><ArrowUpRight size={18}/><span><b>{number(data.performance.baseline)}% → {number(data.performance.current)}%</b> efficiency ({data.performance.improvement >= 0 ? '+' : ''}{number(data.performance.improvement)} pp vs baseline)</span></div></> : <div className="empty-state">No insights yet.</div>}
            </section>
        </div>
    </>;
}
