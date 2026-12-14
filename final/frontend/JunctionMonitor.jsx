import { useState } from 'react';
import { ArrowUpRight, Map, GitMerge } from 'lucide-react';
import NetworkMap from './NetworkMap';
import { PanelHeader } from './WorkspacePanel';

const arms = [['north', 0, 'NS'], ['east', 90, 'EW'], ['south', 180, 'NS'], ['west', 270, 'EW']];

// Use the same projection for road markings, facades and lit windows.
const project = (x,y,z=0) => `${280 + .95*(x-y)},${135 + .45*(x+y)-z}`;
const buildings = [[-163,-115,48,36,31],[-96,-149,37,50,45],[67,-163,48,45,34],[65,-96,33,36,28],[-173,61,49,45,45],[-95,66,32,41,27],[63,70,40,34,31],[129,65,38,45,42]].sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
function CityBlock({ block:[x,y,w,d,h] }) {
    const p=(u,v,z)=>project(x+u,y+v,z);
    return <g stroke="#3c5354" strokeWidth=".7"><polygon points={[p(0,d,0),p(w,d,0),p(w,d,h),p(0,d,h)].join(' ')} fill="#21343a"/><polygon points={[p(w,0,0),p(w,d,0),p(w,d,h),p(w,0,h)].join(' ')} fill="#15282c"/><polygon points={[p(0,0,h),p(w,0,h),p(w,d,h),p(0,d,h)].join(' ')} fill="#334a4d"/>
        {[8,17,26].filter(z=>z<h-2).flatMap((z,row)=>[6,16,26,36].filter(u=>u<w-4).map((u,col)=><polygon key={`${z}-${u}`} stroke="none" fill={(row+col)%3===0?'#c4c99c':'#536b6b'} points={[p(u,d,z),p(u+4,d,z),p(u+4,d,z+3),p(u,d,z+3)].join(' ')}/>))}</g>;
}

function JunctionDiagram({ item }) {
    return <div className="junction-stage"><svg viewBox="0 0 560 260" role="img" aria-label={item ? `${item.name}: ${item.currentPhase === 'NS' ? 'north and south' : 'east and west'} phase, ${item.signalStage.toLowerCase()}.` : 'Waiting for signal data'}>
        <defs><pattern id="scope-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="var(--plot-grid)"/></pattern></defs>
        <rect width="560" height="260" fill="url(#scope-dots)"/>
        <g transform="matrix(.95 .45 -.95 .45 280 135)">
            <path d="M-38 -336H38V-54Q38 -38 54 -38H336V38H54Q38 38 38 54V336H-38V54Q-38 38 -54 38H-336V-38H-54Q-38 -38 -38 -54Z" fill="#26383c" stroke="#738783" strokeWidth="2"/>
            {arms.map(([key, angle, phase]) => {
                const lamp = !item ? '#8991a1' : phase !== item.currentPhase ? '#ff856f' : item.signalStage === 'YELLOW' ? '#ffd16a' : '#86e8bd';
                const cars = Math.min(6, Math.ceil((item?.[key] || 0) / 12));
                return <g key={key} transform={`rotate(${angle})`}>
                    <path d="M0 -280V-47" stroke="#8190a4" strokeDasharray="8 7"/><path d="M-32 -44H-3" stroke="#c1cfdb" strokeWidth="2"/>
                    {Array.from({length:6},(_,i)=><path key={i} d={`M${-29+i*11} -34v5`} stroke="#9caabc" strokeWidth="5"/>)}
                    {Array.from({length:cars},(_,i)=><g key={i} transform={`translate(${-30+(i%2)*15} ${-70-Math.floor(i/2)*24})`}><rect width="9" height="16" rx="3" fill={i%2 ? '#b7cacc' : '#e5d8b6'}/><rect x="1.5" y="4" width="6" height="5" rx="1" fill="#506966"/></g>)}
                    <circle cx="-44" cy="-48" r="6" fill={lamp}/><circle cx="-44" cy="-48" r="10" fill="none" stroke={lamp} opacity=".4"/>
                </g>;
            })}
        </g>
        {buildings.map(block=><CityBlock key={`${block[0]}-${block[1]}`} block={block}/>)}
        <circle cx="280" cy="135" r="13" fill="var(--atlas-night)" stroke="var(--atlas-lime)"/><text x="280" y="139" textAnchor="middle" fill="var(--atlas-lime)" fontSize="11" fontFamily="monospace">{item?.id.slice(-2) ?? '—'}</text>
        {[[486,38,'N'],[486,237,'E'],[63,237,'S'],[63,38,'W']].map(([x,y,t])=><text key={t} x={x} y={y} fill="#dbe6d4" fontFamily="monospace" fontSize="13">{t}</text>)}
    </svg></div>;
}

export default function JunctionMonitor({intersections, selected, onSelect, live, demo}) {
    const [network, setNetwork] = useState(true);
    const item = intersections.find(i=>i.key === selected);
    return <section className="panel monitor console-surface" aria-labelledby="monitor-title"><PanelHeader index="01" titleId="monitor-title" title="Intersection monitor" description={`${demo ? 'Simulation' : live ? 'Connected' : 'Standby'} · ${item?.name ?? 'No junction selected'}`}><div className="view-switch" role="group" aria-label="Monitor view">{[[false,GitMerge,'Junction'],[true,Map,'Map']].map(([mode, Icon, name])=><button type="button" key={name} aria-pressed={network===mode} onClick={()=>setNetwork(mode)}><Icon size={14}/>{name}</button>)}</div></PanelHeader>
        {network ? <><NetworkMap {...{intersections,selected,onSelect,live,demo}}/>{item && <div className="map-selection"><span>SF / {item.id} <strong>{item.name}</strong></span><button className="button secondary" onClick={()=>setNetwork(false)}>Inspect junction <ArrowUpRight size={15}/></button></div>}</> : <><JunctionDiagram item={item}/><div className="arm-readings" aria-label="Vehicles by approach">{arms.map(([dir])=><div key={dir}><span>{dir}</span><strong>{item?.[dir] ?? '—'}</strong><small> vehicles</small></div>)}</div></>}
        <div className="monitor-stations" role="group" aria-label="Select monitored intersection">{intersections.map(i=><button type="button" key={i.key} aria-pressed={i.key===selected} onClick={()=>onSelect(i.key)}><span>{i.id}</span>{i.name.split(' × ')[0]}</button>)}</div>
    </section>;
}
