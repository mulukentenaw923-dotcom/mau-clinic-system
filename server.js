import { loadEnvironment } from './backend/src/config/loadEnvironment.js';

loadEnvironment();
await import('./backend/src/server.js');
