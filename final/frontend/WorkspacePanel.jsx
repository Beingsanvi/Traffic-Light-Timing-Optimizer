export function StatCard({ title, value, unit, note }) {
    return <article className="stat"><div className="stat-label">{title}</div><div className="stat-value">{value}{unit && <span>{unit}</span>}</div><p>{note}</p></article>;
}

export function PanelHeader({ index, title, description, titleId, titleRef, children }) {
    return <header className="workspace-panel-head">
        <span className="panel-index" aria-hidden="true">{index}</span>
        <div className="panel-copy"><h2 id={titleId} ref={titleRef} tabIndex={titleRef ? -1 : undefined}>{title}</h2>{description && <p>{description}</p>}</div>
        {children && <div className="panel-tools">{children}</div>}
    </header>;
}
