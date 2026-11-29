import dotenv from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDirectory = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(projectDirectory, 'backend/.env') });

await import('./backend/src/server.js');
