import * as THREE from 'three';

// Offline render source; the landing page only loads the encoded film and poster.
const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.17;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#10182a');
scene.fog = new THREE.FogExp2('#10182a', .0095);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 180);
scene.add(new THREE.HemisphereLight('#9bb9df', '#49445c', 1.15));
const moon = new THREE.DirectionalLight('#9fc8ff', 1.75);
moon.position.set(-14, 26, 8);
scene.add(moon);
const rim = new THREE.DirectionalLight('#e8ad8b', .86);
rim.position.set(12, 8, -19);
scene.add(rim);

let seed = 50726;
const rng = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
const pick = values => values[Math.floor(rng() * values.length)];
const box = new THREE.BoxGeometry(1, 1, 1);
const foliage = new THREE.IcosahedronGeometry(1, 1);
const lit = new THREE.MeshStandardMaterial({ roughness: .85 });
const ink = new THREE.MeshBasicMaterial();
const solid = [], details = [], canopies = [], glowPools = [], signals = [];
const grid = [-36, -18, 0, 18, 36];
const blockCenters = [-27, -9, 9, 27];
const span = 84;
const halfRoad = 2.85;
const shade = ['#313953', '#373d52', '#404353', '#303b51', '#363946', '#3a4656'];
const warm = ['#fac182', '#d89359', '#f3d0a2', '#c7a78e', '#f9e6b6'];
const object = new THREE.Object3D();
const paint = new THREE.Color();

function set(mesh, index, [x, y, z, w, h, d, color, angle = 0]) {
    object.position.set(x, y, z);
    object.rotation.set(0, angle, 0);
    object.scale.set(w, h, d);
    object.updateMatrix();
    mesh.setMatrixAt(index, object.matrix);
    if (color) mesh.setColorAt(index, paint.set(color));
}
function batch(geometry, material, parts, moving = false) {
    const mesh = new THREE.InstancedMesh(geometry, material, parts.length);
    for (let i = 0; i < parts.length; i++) set(mesh, i, parts[i]);
    if (moving) {
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    }
    scene.add(mesh);
    return mesh;
}

solid.push([0, -.29, 0, 118, .5, 118, '#171d2b']);
for (const road of grid) {
    solid.push([road, -.012, 0, halfRoad * 2, .06, span, '#212734'], [0, -.009, road, span, .06, halfRoad * 2, '#212734']);
    for (let m = -39; m <= 39; m += 1.13) {
        if (grid.some(line => Math.abs(line - m) < 3.75)) continue;
        details.push([road, .029, m, .082, .004, .59, '#b8a364'], [m, .029, road, .59, .004, .082, '#b8a364']);
    }
    for (const center of blockCenters) for (const side of [-1, 1]) {
        details.push([road + side * 2.58, .029, center, .055, .004, 11.4, '#555765'], [center, .029, road + side * 2.58, 11.4, .004, .055, '#555765']);
    }
}
for (const x of grid) for (const z of grid) {
    for (const side of [-1, 1]) {
        for (let i = -4; i <= 4; i++) {
            details.push([x + i * .53, .031, z + side * 2.42, .26, .006, .78, '#aeb0af']);
            details.push([x + side * 2.42, .032, z + i * .53, .78, .006, .26, '#aeb0af']);
        }
        details.push([x + side * 1.34, .033, z + side * 3.28, 2.37, .006, .075, '#b7b8b6']);
        details.push([x + side * 3.28, .033, z - side * 1.34, .075, .006, 2.37, '#b7b8b6']);
    }
    for (const side of [-1, 1]) {
        const px = x + side * 3.04, pz = z + side * 3.04;
        solid.push([px, .83, pz, .085, 1.65, .085, '#434c57']);
        solid.push([px - side * .53, 1.65, pz, 1.10, .071, .071, '#535c65']);
        for (const offset of [.33, .76]) {
            solid.push([px - side * offset, 1.54, pz, .17, .29, .17, '#1b1f28']);
            signals.push({ x: px - side * offset, z: pz, xRoad: x, zRoad: z, axis: side === 1 ? 0 : 1, side });
        }
    }
}

function building(x, z, w, d, h, tower = false) {
    const y = .18, tint = pick(shade);
    solid.push([x, y + h / 2, z, w, h, d, tint]);
    solid.push([x, y + h, z, w + .12, .19, d + .12, '#4a5163']);
    solid.push([x, y + h + .21, z, w * .76, .30, d * .72, tint]);
    solid.push([x - w * .20, y + h + .43, z + d * .15, w * .22, .19, d * .22, '#636678']);
    if (tower) {
        solid.push([x + w * .26, y + h + .51, z, .095, .94, .095, '#6d7880']);
        details.push([x + w * .26, y + h + 1, z, .15, .1, .15, '#f2845a']);
    }
    for (let level = .58; level <= h - .3; level += .57) {
        for (const side of [-1, 1]) {
            for (let offset = -w / 2 + .36; offset < w / 2 - .22; offset += .57) {
                details.push([x + offset, y + level, z + side * (d / 2 + .016), .29, .23, .025, rng() < .47 ? pick(warm) : '#22283a']);
            }
            for (let offset = -d / 2 + .36; offset < d / 2 - .22; offset += .57) {
                details.push([x + side * (w / 2 + .016), y + level, z + offset, .025, .23, .29, rng() < .47 ? pick(warm) : '#22283a']);
            }
        }
    }
}

function lamp(x, z) {
    solid.push([x, 1.22, z, .071, 2.43, .071, '#555967']);
    solid.push([x + .21, 2.44, z, .49, .075, .12, '#5a6170']);
    details.push([x + .40, 2.39, z, .22, .042, .12, '#ffdb9f']);
    glowPools.push([x + .14, .183, z, 4.4, 1, 4.4, '#bc7439']);
}
function tree(x, z) {
    const s = .62 + rng() * .55;
    solid.push([x, .68, z, .15, 1, .15, '#4b3e3a']);
    canopies.push([x, 1.23, z, s, s * 1.17, s, pick(['#33483e', '#364740', '#405349']), rng()]);
}
for (const [i, x] of blockCenters.entries()) for (const [j, z] of blockCenters.entries()) {
    solid.push([x, .09, z, 11.94, .18, 11.94, '#3b414d']);
    lamp(x - 5.65, z - 3); lamp(x + 5.65, z + 3);
    lamp(x - 2, z + 5.65); lamp(x + 2, z - 5.65);
    for (const sign of [-1, 1]) tree(x + sign * 4.7, z - sign * 4.45);
    if ((i === 1 && j === 2) || (i === 2 && j === 1)) {
        solid.push([x, .19, z, 9.5, .09, 9.5, '#293a37']);
        solid.push([x, .245, z, 9.4, .04, .72, '#626272'], [x, .245, z, .72, .04, 9.4, '#626272']);
        for (const tx of [-3, 2.7]) for (const tz of [-3, 2.7]) tree(x + tx, z + tz);
        building(x - 2.36, z + .08, 2.52, 1.6, .66);
    } else {
        const inner = Math.abs(x) < 10 && Math.abs(z) < 10;
        building(x - 2.25, z - 2.20, 4.0, 4.15, 2.65 + rng() * (inner ? 2.0 : 5.0), rng() > .58);
        building(x + 2.40, z + 2.26, 3.38, 3.65, 2.15 + rng() * (inner ? 1.3 : 3.65));
        building(x - 2.8, z + 2.64, 2.62, 2.70, 1.37 + rng() * 1.24);
        if (rng() > .25) building(x + 2.8, z - 2.64, 2.84, 2.92, 1.55 + rng() * 2.25);
    }
}
batch(box, lit, solid);
batch(box, ink, details);
batch(foliage, lit, canopies);

const textureCanvas = document.createElement('canvas');
textureCanvas.width = textureCanvas.height = 64;
const ctx = textureCanvas.getContext('2d');
const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
gradient.addColorStop(0, 'rgba(255,255,255,.45)');
gradient.addColorStop(.43, 'rgba(255,255,255,.19)');
gradient.addColorStop(1, 'rgba(255,255,255,0)');
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 64, 64);
const texture = new THREE.CanvasTexture(textureCanvas);
const lightMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const groundLight = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
batch(groundLight, lightMaterial, glowPools);

const cars = [];
const limit = 42;
const carColors = ['#b5635e', '#708eaa', '#c8bac0', '#ceac68', '#688b80', '#9299ac'];
for (let axis = 0; axis < 2; axis++) for (const road of grid) for (const direction of [-1, 1]) {
    const count = road === 0 ? 9 : 6;
    for (let i = 0; i < count; i++) {
        const speed = 3.1 + rng() * 1.8;
        cars.push({ axis, road, direction, initial: limit * 2 / count * i + rng() * 3, speed, max: speed, color: pick(carColors), length: .86 + rng() * .32 });
    }
}
const dummy = [0, 0, 0, 1, 1, 1, '#fff'];
const body = batch(box, lit, cars.map(() => dummy), true);
const cabin = batch(box, lit, cars.map(() => dummy), true);
const wheels = batch(box, lit, Array.from({ length: cars.length * 4 }, () => dummy), true);
const bulbs = batch(box, ink, Array.from({ length: cars.length * 4 }, () => dummy), true);
const beams = batch(groundLight, lightMaterial, cars.map(() => dummy), true);
const lights = batch(box, ink, Array.from({ length: signals.length * 3 }, () => dummy), true);

function phase(time, x, z) {
    const clock = ((time + 1.25 + (Math.abs(x) + Math.abs(z)) / 18 * 1.17) % 10.6 + 10.6) % 10.6;
    return [clock < 5.3 ? 0 : 1, clock % 5.3 > 4.65];
}
function simulate(time, dt) {
    for (const car of cars) {
        const v = (car.pos - limit) * car.direction;
        const stop = grid.some(line => {
            const gap = (line - v) * car.direction;
            if (gap < 3.55 || gap > 4.8) return false;
            const [green, amber] = phase(time, car.axis === 0 ? line : car.road, car.axis === 0 ? car.road : line);
            return green !== car.axis || amber;
        });
        const follows = cars.some(other => other !== car && other.road === car.road && other.axis === car.axis && other.direction === car.direction && (other.pos - car.pos + 2 * limit) % (2 * limit) < 1.62);
        car.speed = THREE.MathUtils.lerp(car.speed, stop || follows ? 0 : car.max, Math.min(1, dt * 8));
        car.next = (car.pos + car.speed * dt) % (2 * limit);
    }
    for (const car of cars) car.pos = car.next;
}
const snapshots = [];
const fps = 60;
for (const car of cars) car.pos = car.initial;
for (let frame = -fps * 5; frame < 303; frame++) {
    if (frame >= 0) snapshots.push(cars.map(car => car.pos));
    simulate(frame / fps, 1 / fps);
}

function draw(time) {
    const snapshot = snapshots[Math.max(0, Math.min(snapshots.length - 1, Math.round(time * fps)))];
    cars.forEach((car, i) => {
        const { axis, direction, road, color, length } = car;
        const v = (snapshot[i] - limit) * direction;
        const lane = road + direction * (axis === 0 ? 1.27 : -1.27);
        const x = axis === 0 ? v : lane, z = axis === 0 ? lane : v;
        const yaw = axis === 0 ? Math.PI / 2 : 0;
        const at = (long, side) => [x + (axis === 0 ? long * direction : side), z + (axis === 0 ? side : long * direction)];
        set(body, i, [x, .23, z, .46, .25, length, color, yaw]);
        set(cabin, i, [x, .405, z, .36, .17, length * .53, '#3c4a5e', yaw]);
        let k = 0;
        for (const front of [-1, 1]) for (const side of [-1, 1]) {
            const [wx, wz] = at(front * length * .30, side * .219);
            const [lx, lz] = at(front * length * .509, side * .148);
            set(wheels, i * 4 + k, [wx, .13, wz, .096, .19, .205, '#191d24', yaw]);
            set(bulbs, i * 4 + k++, [lx, .26, lz, .107, .071, .038, front > 0 ? '#fff0c1' : '#ff6752', yaw]);
        }
        const [bx, bz] = at(length / 2 + .70, 0);
        set(beams, i, [bx, .04, bz, .96, 1, 2.22, '#fff1c1', yaw]);
    });
    signals.forEach(({ x, z, xRoad, zRoad, axis, side }, i) => {
        const [green, amber] = phase(time, xRoad, zRoad);
        const on = green === axis ? amber ? 1 : 2 : 0;
        const colors = ['#ff503e', '#ffc756', '#6dfaa0'];
        colors.forEach((color, lamp) => set(lights, i * 3 + lamp, [x, 1.63 - lamp * .084, z + side * .094, .103, .073, .032, on === lamp ? color : '#2d292e']));
    });
    for (const mesh of [body, cabin, wheels, bulbs, beams, lights]) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
    }

    const p = Math.min(1, time / 5.04);
    const glide = p * (2 - p);
    const aspect = innerWidth / innerHeight;
    const portrait = aspect < 1;
    const viewH = THREE.MathUtils.lerp(portrait ? 34 : 32, portrait ? 26 : 23, glide);
    camera.left = -viewH * aspect / 2; camera.right = -camera.left;
    camera.bottom = -viewH / 2; camera.top = -camera.bottom;
    camera.updateProjectionMatrix();
    const x = THREE.MathUtils.lerp(7.5, .25, glide);
    const z = THREE.MathUtils.lerp(10.5, .45, glide);
    const y = THREE.MathUtils.lerp(3.8, .22, glide);
    camera.position.set(x + 31, y + 41, z + 36);
    camera.lookAt(x, y, z);
    renderer.render(scene, camera);
}

window.__recordFrame = draw;
draw(0);
window.__ready = true;
