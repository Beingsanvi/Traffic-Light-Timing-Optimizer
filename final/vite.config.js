import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const local = file => fileURLToPath(new URL(file, import.meta.url));

function landingRoutes(server) {
    server.middlewares.use((req, _res, next) => {
        const path = req.url.split('?')[0];
        const query = req.url.slice(path.length);
        if (path === '/' || path === '/index.html') req.url = `/smartflow-hero.html${query}`;
        else if (path === '/smartflow.html') req.url = `/index.html${query}`;
        next();
    });
}

function statementEntry(server) {
    server.middlewares.use((req, _res, next) => {
        if (req.url === '/assets/site-statement.js') req.url = '/site-statement-dev.js';
        next();
    });
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        root: 'frontend',
        plugins: [react(), { name: 'landing-routes', configureServer: landingRoutes, configurePreviewServer: landingRoutes }, { name: 'site-statement-entry', configureServer: statementEntry }],
        resolve: { alias: [{ find: /^framer$/, replacement: local('./frontend/framer-runtime.js') }] },
        build: {
            outDir: '../dist', emptyOutDir: true,
            rolldownOptions: { preserveEntrySignatures: 'exports-only', input: { app: local('./frontend/index.html'), 'site-statement': local('./frontend/site-statement.jsx') }, output: {
                entryFileNames: chunk => chunk.name === 'site-statement' ? 'assets/site-statement.js' : 'assets/[name]-[hash].js',
                codeSplitting: { groups: [
                { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\// },
                { name: 'three-core', test: /node_modules\/three\/build\/three\.core\.js$/ }
            ] } } }
        },
        server: { proxy: { '/api': `http://localhost:${process.env.PORT || env.PORT || 3000}` } }
    };
});
