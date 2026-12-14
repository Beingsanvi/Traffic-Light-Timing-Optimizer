import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, ChartNoAxesColumnIncreasing, Crosshair, Radar, TrafficCone } from 'lucide-react';

const wideMotion = '(min-width: 821px) and (prefers-reduced-motion: no-preference)';
const chapters = [
    { label: 'Observe', title: 'Find the bottleneck.', text: 'See where demand builds up. Compare congestion and directional traffic before making a change.', image: 'city-network', icon: Radar, panelTitle: 'JUNCTION SCAN', panelText: 'Directional demand' },
    { label: 'Optimize', title: 'Change the timing.', text: 'Compare the current cycle with the recommended green time, then try it at the junction you select.', image: 'city-signal', icon: TrafficCone, panelTitle: 'SIGNAL PHASE', panelText: 'Adaptive green time' },
    { label: 'Measure', title: 'See what changed.', text: 'Compare recorded traffic and signal scores. Filter the history down to the metric and junction that matter.', image: 'city-patterns', icon: ChartNoAxesColumnIncreasing, panelTitle: 'HISTORICAL VIEW', panelText: 'Network trend' }
];
const span = [0, .5, 1];
const clamp = value => Math.max(0, Math.min(1, value));
const ramp = (value, start, end) => clamp((value - start) / (end - start));
const ease = value => value * value * (3 - 2 * value);

export function CityImage({ image, className = '', priority = false }) {
    return <picture className={className} aria-hidden="true">
        <source media="(max-width: 820px)" srcSet={`/imagery/${image}-small.webp`}/>
        <img src={`/imagery/${image}.webp`} alt="" decoding="async" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}/>
    </picture>;
}

export function useLandingMotion(root) {
    useEffect(() => {
        const page = root.current;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const desktop = window.matchMedia('(min-width: 821px)');
        const hero = page.querySelector('.product-hero-shell');
        let raf = 0;
        const draw = () => {
            raf = 0;
            const total = document.documentElement.scrollHeight - window.innerHeight;
            page.style.setProperty('--page-progress', clamp(window.scrollY / (total || 1)));
            if (!motion.matches && desktop.matches) {
                const { height, top } = hero.getBoundingClientRect();
                page.style.setProperty('--hero-shift', `${clamp(-top / height) * 106}px`);
            } else page.style.removeProperty('--hero-shift');
        };
        const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
        const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            if (!motion.matches) entry.target.dataset.entered = 'true';
            reveal.unobserve(entry.target);
        }), { threshold: .12 });
        page.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        motion.addEventListener('change', schedule);
        const resize = new ResizeObserver(schedule);
        resize.observe(page);
        schedule();
        return () => {
            cancelAnimationFrame(raf);
            resize.disconnect(); reveal.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            motion.removeEventListener('change', schedule);
        };
    }, [root]);
}

function ChapterTrace({ index }) {
    if (index === 1) return <div className="story-lamps" aria-hidden="true"><i/><i/><i/></div>;
    const trace = index === 0 ? 'M7 71h40V57h42V35h34V16h39' : 'M7 76L31 61 47 68 71 51 89 56 115 29 131 33 161 12';
    return <svg className="story-trace" viewBox="0 0 168 85" fill="none" aria-hidden="true">
        <path d="M7 16h154M7 35h154M7 54h154M7 73h154" stroke="currentColor" strokeOpacity=".24" strokeDasharray="3 4"/>
        <path className="story-ink" d={trace} pathLength="1" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        {index === 0 && <><circle cx="47" cy="57" r="3" fill="currentColor"/><circle cx="89" cy="35" r="3" fill="currentColor"/><circle cx="123" cy="16" r="3" fill="currentColor"/></>}
    </svg>;
}

function ChapterPanel({ index }) {
    const { icon: Icon, panelTitle, panelText } = chapters[index];
    return <div className="story-instrument" aria-hidden="true"><div><Icon size={17}/><span>{panelTitle}</span><Crosshair size={14}/></div><ChapterTrace index={index}/><strong>{panelText}</strong><small>ILLUSTRATIVE DATA / 0{index + 1}</small></div>;
}

function ChapterCopy({ index }) {
    const { label, title, text } = chapters[index];
    return <><span className="story-step">0{index + 1} / {label}</span><h3>{title}</h3><p>{text}</p></>;
}

function ScrollStage() {
    const track = useRef(null);
    const pin = useRef(null);
    const [active, setActive] = useState(0);
    useLayoutEffect(() => {
        const runway = track.current;
        const frame = pin.current;
        const shots = [...frame.querySelectorAll('.story-shot')];
        let raf = 0;
        let last = -1;
        let visibleChapter = 0;
        const paint = () => {
            raf = 0;
            const { height, top } = runway.getBoundingClientRect();
            const progress = clamp(-top / Math.max(1, height - frame.clientHeight));
            if (progress === last) return;
            last = progress;
            const next = ease(ramp(progress, .22, .43));
            const end = ease(ramp(progress, .57, .79));
            const chapter = end >= .5 ? 2 : next >= .5 ? 1 : 0;
            frame.style.setProperty('--story-progress', progress);
            frame.style.setProperty('--trace', .35 + .65 * clamp(1 - Math.abs(progress - span[chapter]) * 3));
            shots[0].style.setProperty('--show', 1);
            shots[1].style.setProperty('--show', next);
            shots[2].style.setProperty('--show', end);
            shots.forEach((shot, i) => shot.style.setProperty('--pan', `${(progress - span[i]) * 49}px`));
            if (chapter !== visibleChapter) {
                visibleChapter = chapter;
                setActive(chapter);
            }
        };
        const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        paint();
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, []);

    function jump(index) {
        const { height, top } = track.current.getBoundingClientRect();
        window.scrollTo({ top: top + window.scrollY + (height - pin.current.clientHeight) * span[index], behavior: 'smooth' });
    }

    return <div className="story-runway" ref={track}>
        <div className="story-pin" ref={pin} data-chapter={active + 1}>
            {chapters.map(({ image, label }, i) => <div key={label} className={`story-shot shot-${i}`}><CityImage image={image}/></div>)}
            <div className="story-scrim" aria-hidden="true"/>
            <div className="story-stage product-wrap">
                <div className="story-stage-top"><span><Crosshair size={16}/> SMARTFLOW / FIELD NOTES</span><span>CH. 0{active + 1} <i/> 03</span></div>
                <div key={active} className="story-beat"><div className="story-caption" id="current-chapter"><ChapterCopy index={active}/></div><ChapterPanel index={active}/></div>
                <div className="story-stage-bottom">
                    <div className="story-progress" aria-hidden="true"><i/></div>
                    <div className="story-chapters" role="group" aria-label="Jump to a chapter">{chapters.map(({ label }, i) => <button type="button" key={label} aria-current={active === i ? 'step' : undefined} onClick={() => jump(i)}><span>0{i + 1}</span> {label}</button>)}</div>
                    <div className="story-cue"><ArrowDownRight size={15}/> SCROLL TO EXPLORE</div>
                </div>
            </div>
        </div>
    </div>;
}

export default function CityStory() {
    const [animated, setAnimated] = useState(() => window.matchMedia(wideMotion).matches);
    useEffect(() => {
        const media = window.matchMedia(wideMotion);
        const change = event => setAnimated(event.matches);
        media.addEventListener('change', change);
        return () => media.removeEventListener('change', change);
    }, []);
    return <section id="city-story" className="city-story" aria-labelledby="city-story-title">
        <div className="product-wrap story-intro" data-reveal><div><span className="product-index"><Activity size={14}/> THE NIGHT SHIFT / 01–03</span><h2 id="city-story-title">A city in motion<span>.</span></h2></div><a href="#capabilities">Skip to capabilities <ArrowUpRight size={15}/></a></div>
        {animated ? <ScrollStage/> : <div className="story-stack">{chapters.map(({ label, image }, i) => <article className={`story-still still-${i}`} key={label} data-reveal>
            <CityImage image={image}/><div className="story-scrim" aria-hidden="true"/><div className="story-caption product-wrap"><ChapterCopy index={i}/></div>
        </article>)}</div>}
    </section>;
}
