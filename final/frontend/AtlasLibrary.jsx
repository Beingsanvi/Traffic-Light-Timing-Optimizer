import React from 'react';
import { templates } from './atlas';

function Diagram({ index }) {
    return <svg className="atlas-diagram" viewBox="0 0 320 155" aria-hidden="true" fill="none" stroke="currentColor">
        {Array.from({ length: 11 }, (_, i) => {
            const d = i * 6;
            const path = [
                `M-30 ${28+d} H70 Q85 ${28+d} 100 ${13+d} L140 ${-27+d} Q155 ${-42+d} 170 ${-27+d} L242 ${45+d} Q257 ${60+d} 272 ${60+d} H350`,
                `M${30+d} 175 V105 Q${30+d} ${33+d/3} ${115+d} ${33+d/3} H350`,
                `M-30 ${112-d} H58 L103 ${67-d} H150 L206 ${123-d} H246 L343 ${26-d}`
            ][index];
            return <path key={i} d={path} strokeWidth={i === 5 ? 3.5 : 1.25}/>;
        })}
        <g fill="currentColor" stroke="none"><path d="M6 12h9m-4.5-4.5v9M300 136h10m-5-5v10" stroke="currentColor"/></g>
    </svg>;
}

function TemplateCard({ template, index }) {
    return <a className="atlas-card" href={`/analytics.html?demo=1&template=${template.id}`}>
        <div className="atlas-plate" style={{ backgroundColor: template.color }}>
            <span className="atlas-micro">Fig. 0{index + 1} / {template.id}</span><Diagram index={index}/>
        </div>
        <div className="atlas-card-body"><span className="atlas-micro">{template.scope}</span><h3>{template.title}</h3><p>{template.caption}</p><span className="atlas-open">Use template <b aria-hidden="true">↗</b></span></div>
    </a>;
}

export default function AtlasLibrary({ fallback }) {
    React.useEffect(() => { fallback.hidden = true; return () => { fallback.hidden = false; }; }, [fallback]);
    return <div className="atlas-grid">{templates.map((template, index) => <TemplateCard key={template.id} {...{ template, index }}/>)}</div>;
}
