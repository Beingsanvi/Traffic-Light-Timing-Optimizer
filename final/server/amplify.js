import { config } from './config.js';
import { initializeDatabase } from './database.js';
import { createApp } from './app.js';
import { createTrafficService } from './traffic.js';

// Request-serving instances can scale independently; do not start a simulation
// clock on each of them. Operator changes still go through the traffic service.
await initializeDatabase();
createApp({ trafficService: createTrafficService(config), production: true, trustProxy: 1 })
    .listen(config.port, config.host);
