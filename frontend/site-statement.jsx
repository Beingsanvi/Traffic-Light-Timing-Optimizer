import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import ApertureAccordion from './vendor/ApertureAccordion';

const illustrations = [
    `<path d="M91 135h178M91 184h178M91 233h178M129 103v150M180 103v150M231 103v150" opacity=".34"/><path d="M106 223h35l42-65h55l25-33" stroke="#c6ff2e" stroke-width="8"/><circle cx="183" cy="158" r="20" fill="#1b3028" stroke="#c6ff2e"/><circle cx="183" cy="158" r="5" fill="#c6ff2e" stroke="none"/>`,
    `<path d="M75 154h79V75m52 0v79h79M75 206h79v79m52 0v-79h79" stroke-width="6"/><path d="M180 97v31m0 104v31m-83-83h31m104 0h31" stroke-dasharray="8 8"/><rect x="159" y="159" width="42" height="42" rx="9" fill="#b4edff" stroke="none"/><path d="M168 180h24m-12-12v24" stroke="#274351"/>`,
    `<rect x="136" y="86" width="88" height="176" rx="24" stroke-width="5"/><circle cx="180" cy="126" r="15" fill="#d58462" stroke="none"/><circle cx="180" cy="174" r="15" fill="#eec782" stroke="none"/><circle cx="180" cy="222" r="22" fill="#c6ff2e" stroke="none"/><path d="M243 222h28m-23-14 15-12m-15 40 15 12" stroke="#c6ff2e"/>`,
    `<path d="M99 98v156h167" stroke-width="5"/><path d="M112 196l34-21 42 17 41-35 34-9" opacity=".5" stroke-dasharray="6 9"/><path d="M112 222l34-24 42 7 41-49 34-38" stroke="#e2c9ff" stroke-width="8"/><circle cx="263" cy="118" r="10" fill="#e2c9ff" stroke="none"/>`
];

function artwork(index) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360"><defs><linearGradient id="plate" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#284051"/><stop offset="1" stop-color="#111e30"/></linearGradient><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0v18" fill="none" stroke="#b2c8d5" opacity=".12"/></pattern></defs><rect x="34" y="45" width="292" height="292" rx="26" fill="#112335" opacity=".3"/><rect x="34" y="30" width="292" height="292" rx="25" fill="url(#plate)" stroke="#627788"/><rect x="50" y="46" width="260" height="260" rx="17" fill="url(#grid)"/><g fill="none" stroke="#a8bfcd" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${illustrations[index]}</g></svg>`;
    return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: '' };
}

function Statement({ items, fallback }) {
    useEffect(() => {
        fallback.hidden = true;
        return () => { fallback.hidden = false; };
    }, [fallback]);
    return <ApertureAccordion items={items} initialOpen={1} collapsible={false} hoverToOpen={false} autoplay={false}
        breakpoint={780} closedWidth={96} minOpenWidth={390} cardHeight={456} mobileHeaderHeight={76}
        titleFont={{ fontFamily: 'Inter Tight, sans-serif', fontSize: 28, fontWeight: 600 }}
        bodyFont={{ fontFamily: 'Inter Tight, sans-serif', fontSize: 16 }}
        colors={{ text: '#101a25', secondary: '#182836', coverText: '#eaf1f5', focus: '#c6ff2e' }}
        padding="22px" compactPadding="16px" gap="8px" radius="13px"/>;
}

export function mountStatement(host, fallback) {
    const items = [...fallback.querySelectorAll('details')].map((panel, index) => {
        const link = panel.querySelector('a');
        return {
            title: panel.querySelector('summary').textContent,
            description: panel.querySelector('p').textContent,
            link: link.getAttribute('href'), linkLabel: link.textContent,
            tone: panel.dataset.tone, coverColor: '#202c42', image: artwork(index)
        };
    });
    createRoot(host).render(<Statement items={items} fallback={fallback}/>);
}

export async function mountShowcase(host, fallback) {
    const { default: MarketplaceShowcase } = await import('./MarketplaceShowcase.jsx');
    createRoot(host).render(<MarketplaceShowcase fallback={fallback}/>);
}

export async function mountLibrary(host, fallback) {
    const { default: AtlasLibrary } = await import('./AtlasLibrary');
    createRoot(host).render(<AtlasLibrary fallback={fallback}/>);
}

export async function mountDemoButton(host, fallback) {
    const { DemoButton } = await import('./MarketplaceShowcase.jsx');
    createRoot(host).render(<DemoButton fallback={fallback}/>);
}
