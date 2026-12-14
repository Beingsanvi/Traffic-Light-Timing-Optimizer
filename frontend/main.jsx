import React, { Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, ChartNoAxesColumnIncreasing, CircleAlert, CircleCheck, Clock3, Eye, EyeOff, FlaskConical, LayoutDashboard, LoaderCircle, LogIn, LogOut, Route, ShieldCheck } from 'lucide-react';
import Operations from './Operations';
import Analytics from './Analytics';
import { demoAnalytics, demoIntersections, request } from './data';
import { templates } from './atlas';
import { readWatchlist, watchlistKey } from './traffic-tools.js';
import './style.css';
import './workspace-refresh.css';
import './control-studio.css';
import './workspace-type.css';

const currentRoute = () => `${window.location.pathname}${window.location.search}`;
const Landing = lazy(() => import('./Landing'));
const demoOverview = '/dashboard.html?demo=1';
const modeFor = route => {
    const [path, query] = route.split('?');
    return {
        landing: path === '/smartflow.html',
        auth: path === '/login.html' || path === '/signup.html',
        signup: path === '/signup.html',
        analytics: path === '/analytics.html',
        demo: ['/dashboard.html', '/analytics.html'].includes(path) && new URLSearchParams(query).get('demo') === '1'
    };
};

function useFeed(endpoint, enabled, version, onExpired) {
    const [record, setRecord] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => {
        if (!enabled) return;
        const controller = new AbortController();
        let timer;
        async function poll() {
            try {
                const payload = await request(endpoint, { signal: controller.signal });
                if (controller.signal.aborted) return;
                setRecord({ endpoint, payload });
                setError('');
            } catch (err) {
                if (controller.signal.aborted) return;
                if (err.status === 401) { onExpired(); return; }
                setError(err.message);
            }
            if (!controller.signal.aborted) timer = setTimeout(poll, endpoint.startsWith('/analytics') ? 3000 : 1000);
        }
        poll();
        return () => { controller.abort(); clearTimeout(timer); };
    }, [endpoint, enabled, version, onExpired]);
    return [record?.endpoint === endpoint ? record.payload : null, error];
}

function Link({ href, navigate, children, ...props }) {
    return <a href={href} {...props} onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(href);
    }}>{children}</a>;
}

function Brand() {
    return <a href="/" className="brand" aria-label="SmartFlow home"><span className="brand-icon"><AudioLines size={23}/></span><span><strong>SmartFlow<span>.</span></strong><small>TRAFFIC INTELLIGENCE</small></span></a>;
}

function AuthPage({ signup, navigate, onLogin, onRegistered, registeredEmail }) {
    const [error, setError] = useState('');
    const [pending, setPending] = useState(false);
    const [visible, setVisible] = useState({});
    const [mismatch, setMismatch] = useState(false);
    async function submit(event) {
        event.preventDefault();
        if (pending) return;
        const fields = event.currentTarget;
        const form = new FormData(fields);
        const email = form.get('email').trim();
        const password = form.get('password');
        setError('');
        if (signup && password !== form.get('confirm')) {
            setMismatch(true);
            fields.elements.confirm.focus();
            return;
        }
        setPending(true);
        try {
            if (signup) {
                await request('/auth/signup', { method: 'POST', body: { name: form.get('name'), email, password } });
                onRegistered(email);
            } else {
                const { user } = await request('/auth/login', { method: 'POST', body: { email, password, remember: form.get('remember') === 'on' } });
                onLogin(user);
            }
        } catch (err) { setError(err.message); }
        finally { setPending(false); }
    }
    const registered = !signup && registeredEmail && new URLSearchParams(window.location.search).has('registered');
    const passwordField = (name, label, description) => {
        const invalid = name === 'confirm' && mismatch;
        const id = `operator-${name}`;
        const fieldLabel = label.toLowerCase() === 'password' ? 'password' : 'confirmation password';
        return <div className="auth-field"><label htmlFor={id}>{label}</label><span className="password-wrap">
            <input id={id} type={visible[name] ? 'text' : 'password'} name={name} autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 6 : undefined} maxLength={72}
                aria-invalid={invalid || undefined} aria-describedby={invalid || description ? `${id}-help` : undefined} onChange={() => setMismatch(false)}/>
            <button type="button" aria-label={`${visible[name] ? 'Hide' : 'Show'} ${fieldLabel}`} onClick={() => setVisible(old => ({ ...old, [name]: !old[name] }))}>{visible[name] ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
        </span>{(invalid || description) && <small id={`${id}-help`} className={invalid ? 'field-error' : undefined} role={invalid ? 'alert' : undefined}>{invalid ? 'Passwords don’t match.' : description}</small>}</div>;
    };
    return <div className="access-page">
        <header className="access-header"><a href="/" className="brand" aria-label="SmartFlow home"><span className="brand-icon"><AudioLines size={23}/></span><span><strong>SmartFlow<span>.</span></strong><small>TRAFFIC INTELLIGENCE</small></span></a><a className="access-home" href="/"><ArrowLeft size={16}/> Back to home</a></header>
        <main className="access-main">
            <aside className="access-story" aria-label="About the traffic workspace">
                <span className="access-eyebrow"><span/> THE OPERATOR WORKSPACE</span>
                <div className="access-story-copy"><p>Better timing.<br/><em>Clearer streets.</em></p><span>See where traffic builds, test signal timings, and compare results across the simulated network.</span></div>
                <div className="access-caption"><span>01 / SMARTFLOW NETWORK</span><span>SIMULATION</span></div>
            </aside>
            <section className="auth-form" aria-labelledby="access-title"><div className="access-form-tag"><ShieldCheck size={16}/> OPERATOR ACCESS</div><h1 id="access-title">{signup ? 'Create your account' : 'Sign in to SmartFlow'}</h1><p>{signup ? 'Set up your operator account to monitor intersections and test signal timing.' : 'Open your workspace to monitor signals and review traffic data.'}</p>
                {registered && <div className="notice success" role="status"><CircleCheck size={17}/> Account created. Sign in to continue.</div>}
                <form onSubmit={submit} aria-busy={pending}>
                    {signup && <label>Full name<input name="name" placeholder="Alex Morgan" autoComplete="name" required maxLength={100}/></label>}
                    <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete={signup ? 'email' : 'username'} defaultValue={registered ? registeredEmail : undefined} required maxLength={254}/></label>
                    {passwordField('password', 'Password', signup ? 'Use at least 6 characters.' : '')}
                    {signup ? passwordField('confirm', 'Confirm password') : <label className="remember"><input type="checkbox" name="remember"/> Keep me signed in</label>}
                    {error && <div role="alert" className="notice error"><CircleAlert size={17}/>{error}</div>}
                    <button type="submit" className="button primary" disabled={pending}>{pending ? signup ? 'Creating account…' : 'Signing in…' : signup ? 'Create account' : 'Sign in'} {pending ? <LoaderCircle size={17} className="access-spinner"/> : <ArrowRight size={17}/>}</button>
                </form>
                <p className="auth-switch">{signup ? 'Already an operator?' : 'New to SmartFlow?'} <Link href={signup ? '/login.html' : '/signup.html'} navigate={navigate}>{signup ? 'Sign in' : 'Create an account'}</Link></p>
                <Link className="access-demo" href={demoOverview} navigate={navigate}><FlaskConical size={16}/> Try the demo without an account <ArrowUpRight size={15}/></Link>
            </section>
        </main>
    </div>;
}

function Sidebar({ navigate, analytics, demo, user, onLogout }) {
    return <aside className="sidebar">
        <Brand/>
        <nav aria-label="Workspace"><div className="nav-label">WORKSPACE</div>
            <Link href={demo ? demoOverview : '/dashboard.html'} navigate={navigate} className={`nav-item ${!analytics ? 'active' : ''}`} aria-current={!analytics ? 'page' : undefined}><LayoutDashboard size={18}/> <span>Overview</span>{!analytics && <i/>}</Link>
            <Link href={demo ? '/analytics.html?demo=1' : '/analytics.html'} navigate={navigate} className={`nav-item ${analytics ? 'active' : ''}`} aria-current={analytics ? 'page' : undefined}><ChartNoAxesColumnIncreasing size={18}/> <span>Analytics</span>{analytics && <i/>}</Link>
        </nav>
        <div className="sidebar-bottom">
            <div className="environment"><div className="environment-icon">{demo ? <FlaskConical size={18}/> : <ShieldCheck size={18}/>}</div><div><strong>{demo ? 'Demo workspace' : 'Operator workspace'}</strong><small>{demo ? 'Simulated traffic data' : 'Connected to SmartFlow'}</small></div></div>
            {demo ? <Link href="/login.html" navigate={navigate} className="sidebar-user" aria-label="Operator sign in" title="Operator sign in"><span className="avatar"><LogIn size={17}/></span><span><strong>Operator sign in</strong><small>Open live workspace</small></span><ArrowUpRight size={15}/></Link>
                : <div className="sidebar-user"><span className="avatar">{user?.name.slice(0, 2).toUpperCase() ?? 'SF'}</span><span><strong>{user?.name ?? 'Operator'}</strong><small>Traffic operations</small></span><button aria-label="Sign out" title="Sign out" className="plain-icon" onClick={onLogout}><LogOut size={16}/></button></div>}
        </div>
    </aside>;
}

function Workspace({ route, navigate, analytics, demo, user, onExpired, onLogout }) {
    const [selected, setSelected] = useState('central');
    const [started] = useState(Date.now);
    const [tick, setTick] = useState(0);
    const [clock, setClock] = useState(Date.now);
    const [changes, setChanges] = useState({});
    const [events, setEvents] = useState(() => [{ type: 'started', message: 'Started the demo traffic simulation', createdAt: new Date(started).toISOString() }]);
    const [notice, setNotice] = useState(null);
    const [version, setVersion] = useState(0);
    const [pending, setPending] = useState(false);
    const [preset] = useState(() => demo && analytics && templates.find(item => item.id === new URLSearchParams(location.search).get('template')));
    const [metric, setMetric] = useState(preset?.metric ?? 'density');
    const [intersection, setIntersection] = useState(preset?.intersection ?? 'all');
    const [seconds, setSeconds] = useState(preset?.seconds ?? 30);
    const [paused, setPaused] = useState(false);
    const [pausedData, setPausedData] = useState(null);
    const [historySource, setHistorySource] = useState('simulation');
    const simulated = demo || (analytics && historySource === 'simulation');
    const [watchlist, setWatchlist] = useState(() => {
        try { return readWatchlist(localStorage.getItem(watchlistKey)); }
        catch { return []; }
    });
    const [watchedOnly, setWatchedOnly] = useState(false);
    const query = new URLSearchParams({ metric, intersection, seconds });
    const endpoint = analytics ? `/analytics?${query}` : '/dashboard';
    const [liveData, lastError] = useFeed(endpoint, !simulated && !!user && (!analytics || !paused), version, onExpired);
    const feedError = !simulated && lastError;
    const data = analytics && paused ? pausedData : !simulated ? liveData : analytics ? demoAnalytics(metric, intersection, seconds, demo ? tick : Math.floor(clock / 1000), demo ? started : 0, changes) : { intersections: demoIntersections(tick, changes), events };

    useEffect(() => {
        try { localStorage.setItem(watchlistKey, JSON.stringify(watchlist)); }
        catch { /* Watchlist remains usable for this visit. */ }
    }, [watchlist]);

    function toggleWatch(key) {
        setWatchlist(keys => keys.includes(key) ? keys.filter(item => item !== key) : [...keys, key]);
    }

    useEffect(() => {
        const interval = setInterval(() => { const now = Date.now(); setTick(Math.floor((now - started) / 1000)); setClock(now); }, 1000);
        return () => clearInterval(interval);
    }, [started]);
    useEffect(() => { setNotice(null); }, [route]);
    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), 4800);
        return () => clearTimeout(timer);
    }, [notice]);

    async function optimize() {
        const target = data?.intersections.find(item => item.key === selected);
        if (!target || pending) return;
        setPending(true);
        try {
            if (demo) {
                setChanges(old => ({ ...old, [selected]: target.recommendedGreenTime }));
                setEvents(old => [{ type: 'optimized', message: `Demo timing optimized at ${target.name}`, createdAt: new Date().toISOString() }, ...old].slice(0, 10));
            } else {
                await request(`/intersections/${selected}/optimize`, { method: 'POST', body: {} });
                setVersion(value => value + 1);
            }
            setNotice({ message: `Signal timing updated for ${target.name}.`, success: true });
        } catch (err) {
            if (err.status === 401) onExpired();
            else setNotice({ message: err.message });
        } finally { setPending(false); }
    }

    async function logout() {
        try { await request('/auth/logout', { method: 'POST' }); onLogout(); }
        catch (err) { setNotice({ message: err.message }); }
    }

    const clockText = new Date(clock).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const live = Boolean(liveData && !feedError);
    return <div className={`app-shell ${analytics ? 'analytics-shell' : 'overview-shell'} traffic-shell`}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Sidebar {...{ navigate, analytics, demo, user }} onLogout={logout}/>
        <div className="workspace">
            <header className="topbar"><div className="breadcrumb"><Route size={16}/><span>Traffic workspace</span><i>/</i><strong>{analytics ? 'Analytics' : 'Overview'}</strong></div><div className="topbar-right"><span className={`connection ${simulated || live ? 'online' : ''}`}><i/>{analytics && paused ? 'Updates paused' : demo ? 'Demo mode' : simulated ? 'Simulation' : feedError ? 'Feed offline' : live ? 'Feed online' : 'Connecting'}</span><span className="header-clock"><Clock3 size={15}/>{clockText}</span></div></header>
            <main id="main-content" className="workspace-main">
                <div className="page-heading"><div><div className="eyebrow heading-kicker">Urban systems <i>/</i> Traffic atlas</div><h1>Traffic <em>{analytics ? 'analytics.' : 'control.'}</em></h1><p>{analytics ? 'Compare traffic patterns by metric, junction, and time window.' : 'Pick a junction to inspect its approaches and tune the signals.'}</p></div>
                    <Link className="button secondary heading-action" href={analytics ? (demo ? demoOverview : '/dashboard.html') : (demo ? '/analytics.html?demo=1' : '/analytics.html')} navigate={navigate}>{analytics ? <ArrowLeft size={16}/> : <ChartNoAxesColumnIncreasing size={17}/>} {analytics ? 'Back to overview' : 'View analytics'}{!analytics && <ArrowUpRight size={15}/>}</Link>
                </div>
                {!demo && feedError && <div role="alert" className="notice error"><CircleAlert size={17}/> Live data unavailable: {feedError}. Retrying automatically.</div>}
                {analytics ? <Analytics {...{ data, metric, intersection, seconds, setMetric, setIntersection, setSeconds, paused, demo, feedError, simulated, historySource, setHistorySource }} setPaused={value => { setPausedData(value ? data : null); setPaused(value); }}/>
                    : <Operations {...{ data, selected, pending, live, demo, watchlist, watchedOnly, setWatchedOnly, toggleWatch }} onSelect={setSelected} onOptimize={optimize}/>}
                <footer className="workspace-footer"><span><AudioLines size={16}/> SmartFlow Traffic Intelligence</span><span>{demo ? 'Demo data · No live changes are made' : 'SmartFlow · Simulated intersection network'}</span></footer>
            </main>
            {notice && <div className={`toast ${notice.success ? 'success' : 'error'}`} role={notice.success ? 'status' : 'alert'}>{notice.success ? <CircleCheck size={18}/> : <CircleAlert size={18}/>} {notice.message}</div>}
        </div>
    </div>;
}

function App() {
    const [route, setRoute] = useState(currentRoute);
    const [user, setUser] = useState(null);
    const [registeredEmail, setRegisteredEmail] = useState('');
    const [sessionError, setSessionError] = useState('');
    const [retry, setRetry] = useState(0);
    const mode = modeFor(route);
    const protectedRoute = !mode.demo && !mode.auth && !mode.landing;
    const navigate = React.useCallback((href, replace = false) => {
        if (href === currentRoute()) return;
        window.history[replace ? 'replaceState' : 'pushState']({}, '', href);
        setRoute(currentRoute());
        window.scrollTo(0, 0);
    }, []);
    const expired = React.useCallback(() => { setUser(null); navigate('/login.html', true); }, [navigate]);
    useEffect(() => {
        const pop = () => setRoute(currentRoute());
        window.addEventListener('popstate', pop);
        return () => window.removeEventListener('popstate', pop);
    }, []);
    useEffect(() => {
        document.title = mode.landing ? 'SmartFlow · Adaptive Traffic Intelligence' : `${mode.auth ? mode.signup ? 'Create account' : 'Operator sign in' : mode.analytics ? 'Traffic analytics' : 'Traffic overview'} · SmartFlow`;
    }, [mode.landing, mode.auth, mode.signup, mode.analytics]);
    useEffect(() => {
        if (!protectedRoute || user) return;
        const controller = new AbortController();
        setSessionError('');
        request('/auth/me', { signal: controller.signal }).then(result => { if (!controller.signal.aborted) setUser(result.user); }).catch(error => {
            if (controller.signal.aborted) return;
            if (error.status === 401) expired();
            else setSessionError(error.message);
        });
        return () => controller.abort();
    }, [protectedRoute, user, retry, expired]);

    if (mode.landing) return <Suspense fallback={<div className="session-page"><Brand navigate={navigate}/><div role="status">Opening SmartFlow…</div></div>}><Landing navigate={navigate}/></Suspense>;
    if (mode.auth) return <AuthPage key={route} {...{ navigate, registeredEmail }} signup={mode.signup}
        onRegistered={email => { setRegisteredEmail(email); navigate('/login.html?registered=1'); }}
        onLogin={newUser => { setRegisteredEmail(''); setUser(newUser); navigate('/dashboard.html'); }}/>;
    if (protectedRoute && !user) return <div className="session-page"><Brand navigate={navigate}/><div role="status">{sessionError || 'Connecting to your workspace…'}</div>{sessionError && <button className="button secondary" onClick={() => setRetry(retry + 1)}>Retry connection</button>}<Link href={demoOverview} navigate={navigate}>Back to demo</Link></div>;
    return <Workspace key={mode.demo ? 'demo' : 'live'} {...{ route, navigate, user }} analytics={mode.analytics} demo={mode.demo} onExpired={expired} onLogout={expired}/>;
}

createRoot(document.getElementById('root')).render(<App/>);
