import * as THREE from 'three';

const roads = [-5, 0, 5];
const RADIUS = 10.35;
const FOV_WIDTH = 33;
const CYCLE = 12;
const AMBER = .85;
const palette = {
    base: '#0c222a', rim: '#2a5559', ground: '#172e34', road: '#0a2029', curb: '#31535a',
    stripe: '#4c7778', mint: '#8dfba6', amber: '#ffab67', red: '#fa7a79'
};

export function mountCity(canvas, onFrame) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 120);
    const target = new THREE.Vector3(0, .28, 0);
    scene.add(new THREE.HemisphereLight('#c4fce6', '#213d56', 2.25));
    const key = new THREE.DirectionalLight('#fff3dd', 2.1);
    key.position.set(-10, 17, 8);
    scene.add(key);
    const fill = new THREE.DirectionalLight('#61bdf7', 1.1);
    fill.position.set(9, 5, -10);
    scene.add(fill);

    let seed = 41298;
    const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const box = new THREE.BoxGeometry(1, 1, 1);
    const ring = new THREE.RingGeometry(.82, 1, 36).rotateX(-Math.PI / 2);
    const tree = new THREE.IcosahedronGeometry(1, 0);
    const lit = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .84 });
    const flat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const glow = flat.clone();
    glow.transparent = true;
    glow.opacity = .54;
    glow.depthWrite = false;
    const scratch = new THREE.Object3D();
    const color = new THREE.Color();
    const matrix = (mesh, i, spec) => {
        const [x, y, z, w, h, d, tint, yaw = 0] = spec;
        scratch.position.set(x, y, z);
        scratch.rotation.set(0, yaw, 0);
        scratch.scale.set(w, h, d);
        scratch.updateMatrix();
        mesh.setMatrixAt(i, scratch.matrix);
        if (tint) mesh.setColorAt(i, color.set(tint));
    };
    const batch = (geometry, material, specs, dynamic = false) => {
        const mesh = new THREE.InstancedMesh(geometry, material, specs.length);
        specs.forEach((spec, i) => matrix(mesh, i, spec));
        if (dynamic) {
            mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            mesh.frustumCulled = false;
        }
        scene.add(mesh);
        return mesh;
    };
    const solids = [
        [0, -.81, 0, 21.05, .66, 21.05, palette.base],
        [0, -.46, 0, 21.2, .13, 21.2, palette.rim],
        [0, -.23, 0, 20.7, .38, 20.7, palette.ground]
    ];
    const stripes = [];
    const structures = [];
    const windows = [];
    const leaves = [];
    roads.forEach(lane => {
        solids.push([lane, -.006, 0, 1.32, .022, 20.67, palette.road], [0, -.003, lane, 20.67, .024, 1.32, palette.road]);
        for (let v = -9.8; v <= 9.8; v += .55) {
            if (roads.some(r => Math.abs(r - v) < .79)) continue;
            stripes.push([lane, .018, v, .03, .006, .24, palette.stripe], [v, .018, lane, .24, .006, .03, palette.stripe]);
        }
    });
    for (const x of roads) for (const z of roads) {
        for (let i = -2; i <= 2; i++) {
            const d = i * .16;
            stripes.push([x + d, .019, z + .88, .07, .007, .22, '#86a5a3'], [x + d, .019, z - .88, .07, .007, .22, '#86a5a3']);
            stripes.push([x + .88, .019, z + d, .22, .007, .07, '#86a5a3'], [x - .88, .019, z + d, .22, .007, .07, '#86a5a3']);
        }
    }
    function addBuilding(x, z, w, d, h, index) {
        const tint = ['#2d505c', '#426470', '#365c62', '#31546a', '#4d6e73'][index % 5];
        const floor = .155;
        structures.push([x, floor + h / 2, z, w, h, d, tint]);
        structures.push([x, floor + h + .05, z, w + .08, .11, d + .08, '#61848a']);
        if (h > 2) {
            structures.push([x - .15, floor + h + .27, z + .1, w * .58, .4, d * .59, '#3b5e69']);
            structures.push([x - .15, floor + h + .48, z + .10, w * .62, .06, d * .62, '#709498']);
        }
        if (h > 3.1) {
            structures.push([x, floor + h + .78, z, .055, .57, .055, '#94c0b7']);
            stripes.push([x, floor + h + 1.07, z, .13, .09, .13, '#ffc08c']);
        }
        for (let y = .39; y < h - .14; y += .32) {
            for (let v = -.5; v <= .51; v += .34) {
                const tintWindow = () => random() > .75 ? '#8ec5bf' : random() > .72 ? '#c89870' : '#183845';
                for (const side of [-1, 1]) {
                    windows.push([x + w * v * .8, floor + y, z + side * (d / 2 + .009), w * .16, .1, .018, tintWindow()]);
                    windows.push([x + side * (w / 2 + .009), floor + y, z + d * v * .8, .018, .1, d * .16, tintWindow()]);
                }
            }
        }
    }
    [-7.5, -2.5, 2.5, 7.5].forEach((x, i) => [-7.5, -2.5, 2.5, 7.5].forEach((z, j) => {
        solids.push([x, .077, z, 3.5, .155, 3.5, palette.curb]);
        const park = (i === 3 && j === 2) || (i === 1 && j === 3) || (i === 0 && j === 1);
        if (park) {
            solids.push([x, .164, z, 3.3, .045, 3.3, '#224e49']);
            solids.push([x, .193, z, .31, .025, 3.25, '#67817a'], [x, .194, z, 3.25, .025, .24, '#67817a']);
            for (const dx of [-1, 1]) for (const dz of [-1.07, 1.07]) {
                const h = .41 + random() * .28;
                structures.push([x + dx, .38, z + dz, .09, .4, .09, '#5a5e53']);
                leaves.push([x + dx, .53 + h * .48, z + dz, h * .72, h, h * .77, '#539577', random()]);
            }
        } else {
            const tall = .96 + random() * 2.65 + (i === 1 && j === 1 ? 1.04 : 0);
            addBuilding(x - .76, z - .63, 1.27, 1.6, tall, i + j);
            addBuilding(x + .78, z + .59, 1.21, 1.47, .7 + random() * 1.94, i * 2 + j + 1);
            if ((i + j) % 2 === 0) addBuilding(x - .75, z + .95, 1.07, .79, .53 + random() * .78, i * 3 + j);
        }
    }));
    batch(box, lit, solids);
    batch(box, lit, structures);
    batch(box, flat, [...stripes, ...windows]);
    batch(tree, lit, leaves);

    const junctions = roads.flatMap(x => roads.map(z => ({ x, z })));
    const lampsAtJunction = junctions.flatMap(({ x, z }) => [[x + .69, z + .7], [x - .69, z - .7]]);
    batch(box, lit, lampsAtJunction.map(([x, z]) => [x, .29, z, .065, .53, .065, '#67898a']));
    const dots = batch(box, flat, lampsAtJunction.map(([x, z]) => [x, .6, z, .18, .25, .18, palette.mint]), true);
    const radars = batch(ring, glow, junctions.map(({ x, z }) => [x, .04, z, .58, 1, .58, palette.mint]), true);
    const cars = [];
    for (let axis = 0; axis < 2; axis++) for (const lane of roads) for (const direction of [-1, 1]) {
        const count = axis === 0 ? 3 : 2;
        for (let c = 0; c < count; c++) cars.push({ axis, lane, direction, pos: (c * (2 * RADIUS / count) + random() * 3) % (2 * RADIUS), speed: 0, max: 1.55 + random() * .48, tint: ['#b8ff9c', '#72dad6', '#eeab76', '#e0f7e8'][Math.floor(random() * 4)] });
    }
    const dummy = cars.map(() => [0, 0, 0, .2, .1, .4, '#fff']);
    const chassis = batch(box, lit, dummy, true);
    const roof = batch(box, lit, dummy, true);
    const lamps = batch(box, flat, dummy, true);

    let raf = 0;
    let elapsed = 0;
    let lastFrame = 0;
    let shown = true;
    let destroyed = false;
    let currentPhase = '';
    let currentCycle = -1;
    let timingMode;
    let split = 6;
    let controls = { yaw: 0, mode: 'adaptive', paused: false, reduced: false };
    let yaw = 0;
    function advance(dt) {
        const round = Math.floor(elapsed / CYCLE);
        if (round !== currentCycle || timingMode !== controls.mode) {
            currentCycle = round;
            timingMode = controls.mode;
            const demand = [0, 0];
            for (const car of cars) {
                const position = (car.pos - RADIUS) * car.direction;
                const approaching = roads.some(line => {
                    const gap = (line - position) * car.direction;
                    return gap > .6 && gap < 3;
                });
                demand[car.axis] += approaching ? 2 : 1;
            }
            split = timingMode === 'fixed' ? 6 : THREE.MathUtils.clamp(Math.round(2 * CYCLE * demand[0] / (demand[0] + demand[1])) / 2, 4, 8);
            currentPhase = '';
        }
        const cycle = elapsed % CYCLE;
        const green = cycle < split ? 0 : 1;
        const changing = cycle < split ? cycle > split - AMBER : cycle > CYCLE - AMBER;
        const phase = changing ? 'PHASE CHANGE' : green === 0 ? 'EAST / WEST GREEN' : 'NORTH / SOUTH GREEN';
        if (phase !== currentPhase) { currentPhase = phase; onFrame({ phase, eastWest: split, northSouth: CYCLE - split }); }
        lampsAtJunction.forEach((_, i) => dots.setColorAt(i, color.set(i % 2 === green ? (changing ? palette.amber : palette.mint) : palette.red)));
        junctions.forEach(({ x, z }, i) => {
            const tint = changing ? palette.amber : palette.mint;
            const pulse = .58 + (controls.reduced ? 0 : .17 * Math.sin(elapsed * 2.5 + i));
            matrix(radars, i, [x, .047, z, pulse, 1, pulse, tint]);
        });
        dots.instanceColor.needsUpdate = radars.instanceColor.needsUpdate = radars.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < cars.length; i++) {
            const car = cars[i];
            const v = (car.pos - RADIUS) * car.direction;
            const inFront = roads.some(line => {
                const distance = (line - v) * car.direction;
                return distance > .61 && distance < 1.45;
            });
            const following = cars.some(other => other !== car && car.axis === other.axis && car.lane === other.lane && car.direction === other.direction && (other.pos - car.pos + RADIUS * 2) % (RADIUS * 2) < .77);
            const max = following || ((green !== car.axis || changing) && inFront) ? 0 : car.max;
            if (dt) {
                car.speed = THREE.MathUtils.lerp(car.speed, max, Math.min(1, dt * 7));
                car.pos = (car.pos + car.speed * dt) % (RADIUS * 2);
            }
            const turn = car.axis === 0 ? Math.PI / 2 : 0;
            const lane = car.lane + car.direction * (car.axis === 0 ? .32 : -.32);
            const x = car.axis === 0 ? v : lane;
            const z = car.axis === 0 ? lane : v;
            matrix(chassis, i, [x, .115, z, .24, .14, .49, car.tint, turn]);
            matrix(roof, i, [x, .206, z, .20, .09, .27, '#305762', turn]);
            matrix(lamps, i, [x + (car.axis === 0 ? -.24 * car.direction : 0), .113, z + (car.axis === 1 ? -.24 * car.direction : 0), .18, .045, .042, '#ff9574', turn]);
        }
        for (const mesh of [chassis, roof, lamps]) {
            mesh.instanceMatrix.needsUpdate = true;
            mesh.instanceColor.needsUpdate = true;
        }
    }

    function pose(dt) {
        const drift = controls.reduced ? 0 : .075 * Math.sin(elapsed * .31);
        const to = controls.yaw + Math.PI * .235 + drift;
        yaw = dt && !controls.reduced ? THREE.MathUtils.lerp(yaw, to, Math.min(1, dt * 8)) : to;
        camera.position.set(Math.sin(yaw) * 34, 28, Math.cos(yaw) * 34);
        camera.lookAt(target);
    }
    function draw(dt = 0) {
        elapsed += dt;
        advance(dt);
        pose(dt);
        renderer.render(scene, camera);
    }
    function resize() {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        const aspect = w / h;
        const width = Math.max(FOV_WIDTH, 23 * aspect);
        const height = width / aspect;
        camera.left = -width / 2;
        camera.right = width / 2;
        camera.top = height / 2;
        camera.bottom = -height / 2;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        draw();
    }
    function frame(now) {
        raf = 0;
        const dt = lastFrame ? Math.min(.04, (now - lastFrame) / 1000) : 0;
        lastFrame = now;
        draw(dt);
        schedule();
    }
    function schedule() {
        if (!raf && !destroyed && shown && !document.hidden && !controls.paused && !controls.reduced) raf = requestAnimationFrame(frame);
    }
    function syncFrames() {
        if (!shown || document.hidden || controls.paused || controls.reduced) {
            cancelAnimationFrame(raf);
            raf = 0;
            lastFrame = 0;
        } else schedule();
    }
    const visibility = new IntersectionObserver(([entry]) => { shown = entry.isIntersecting; syncFrames(); });
    const size = new ResizeObserver(resize);
    visibility.observe(canvas);
    size.observe(canvas);
    document.addEventListener('visibilitychange', syncFrames);
    resize();
    schedule();
    const diagnostics = { renderer };
    window.__app = diagnostics;
    return {
        update(next) {
            controls = next;
            draw();
            syncFrames();
        },
        dispose() {
            destroyed = true;
            cancelAnimationFrame(raf);
            document.removeEventListener('visibilitychange', syncFrames);
            visibility.disconnect();
            size.disconnect();
            scene.traverse(object => { if (object.isInstancedMesh) object.dispose(); });
            [box, ring, tree, lit, flat, glow].forEach(resource => resource.dispose());
            renderer.dispose();
            if (window.__app === diagnostics) delete window.__app;
        }
    };
}
