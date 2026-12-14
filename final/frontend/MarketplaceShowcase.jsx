import { useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import FeaturesCards from './vendor/FeaturesCards.js';
import GlowingBeamButton from './vendor/GlowingBeamButton.js';

const fontFamily = 'Inter Tight, system-ui, sans-serif';
const demo = '/dashboard.html?demo=1';
const items = [
    {
        tab: 'Dashboard', eyebrow: '01 / Operations', title: 'Spot the bottleneck.',
        description: 'See which junction carries the most traffic, then open its signal controller.',
        featureOne: 'Live simulation and junction watchlist',
        image: { src: '/imagery/city-network.webp', alt: 'A night-time aerial view of an intersection network' },
        primaryLabel: 'Explore the dashboard', primaryLink: demo, visualLink: demo
    },
    {
        tab: 'Traffic Lab', eyebrow: '02 / Simulation', title: 'See the signals in action.',
        description: 'Explore a 3D intersection and watch traffic react as the lights change.',
        featureOne: 'Interactive city view',
        image: { src: '/hero-assets/traffic-wide.webp', alt: 'Marked roads and cars in the SmartFlow night-city scene' },
        primaryLabel: 'Enter the Traffic Lab', primaryLink: '/smartflow.html#traffic-lab', visualLink: '/smartflow.html#traffic-lab'
    },
    {
        tab: 'Analytics', eyebrow: '03 / History', title: 'Read the traffic patterns.',
        description: 'Compare junctions over time and export the observations behind each chart.',
        featureOne: 'Filtered history and CSV export',
        image: { src: '/imagery/city-patterns.webp', alt: 'A city grid illustrating traffic patterns' },
        primaryLabel: 'View traffic history', primaryLink: '/analytics.html?demo=1', visualLink: '/analytics.html?demo=1'
    }
];

export default function MarketplaceShowcase({ fallback }) {
    const reduced = useReducedMotion();
    useEffect(() => {
        fallback.hidden = true;
        return () => { fallback.hidden = false; };
    }, [fallback]);
    return <FeaturesCards items={items} sectionLabel="Explore SmartFlow"
        style={{ width: '100%', height: 'var(--tour-height)' }} gap={12} contentRadius={18} imageRadius={18}
        contentBackground="#e9efe7" imageBackground="#192c36" borderColor="#ccd8ce"
        textColor="#172b25" mutedTextColor="#3e564b" tabColor="#294239" accentColor="#24533f" accentSoft="#dce8db"
        primaryTextColor="#fff" sectionFont={{ fontFamily, fontSize: '12px', letterSpacing: '.13em', fontWeight: 700 }}
        tabFont={{ fontFamily, fontSize: '14px', fontWeight: 650 }}
        titleFont={{ fontFamily, fontSize: 'clamp(33px, 4vw, 57px)', letterSpacing: '-.055em', lineHeight: '.98em' }}
        bodyFont={{ fontFamily, fontSize: '16px', lineHeight: '1.5em' }}
        imageZoom={reduced ? 1 : 1.025} animationSpeed={reduced ? 0 : .36}/>;
}

export function DemoButton({ fallback }) {
    const reduced = useReducedMotion();
    useEffect(() => {
        fallback.hidden = !reduced;
        return () => { fallback.hidden = false; };
    }, [fallback, reduced]);
    if (reduced) return null;
    return <GlowingBeamButton text="Launch dashboard demo" href={demo} showIcon iconName="ArrowUpRight"
        font={{ family: fontFamily, size: 16, weight: 700, lineHeight: '1.2em' }}
        backgroundColorChoice="Custom" customBackgroundColor="#111c2c" colorStyle="Custom"
        customColors={['#243b46', '#a4dc87', '#d6ff9b', '#507b71']}
        glowSettings={{ style: 'Default', outer: .4, inner: .18, speed: .65 }}
        glare={{ withGlare: false, playOnce: false, color: '#fff', opacity: .1, angle: -45, duration: 650 }}
        particleSettings={{ count: 0, speed: 1, minSize: 1.5, maxSize: 4, minBlur: .1, maxBlur: 1.5 }}
        sizingAndRadius={{ paddingX: 22, paddingY: 15, radius: 999 }}/>;
}
