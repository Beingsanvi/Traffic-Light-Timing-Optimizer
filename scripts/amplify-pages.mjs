import { copyFile, cp } from 'node:fs/promises';
if (process.env.SMARTFLOW_AMPLIFY !== '1') process.exit(0);

// Materialize the same static entry points that Express serves locally.
for (const page of ['dashboard', 'analytics', 'smartflow', 'signup', 'login']) {
    await copyFile('dist/index.html', `dist/${page}.html`);
}
await copyFile('dist/smartflow-hero.html', 'dist/index.html');
await cp('Assets', 'dist/Assets', { recursive: true });
