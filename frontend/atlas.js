export const templates = [
    { id: 'network', title: 'Network pulse', scope: 'Network / Density', caption: 'Read traffic density across all four junctions over the last five minutes.', metric: 'density', intersection: 'all', seconds: 300, color: '#cfeb95' },
    { id: 'queue', title: 'Queue study', scope: 'Market St / Delay', caption: 'Isolate Market Street and see how the average wait changes minute to minute.', metric: 'wait', intersection: 'market', seconds: 60, color: '#f5b297' },
    { id: 'signal', title: 'Signal review', scope: 'Central Ave / Timing', caption: 'Follow Central Avenue’s optimization score over a fifteen-minute window.', metric: 'score', intersection: 'central', seconds: 900, color: '#b6cfee' }
];
