import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const projectDirectory = resolve(backendDirectory, '..');

export function loadEnvironment() {
  dotenv.config({ path: resolve(projectDirectory, '.env') });
  dotenv.config({ path: resolve(backendDirectory, '.env') });
}
