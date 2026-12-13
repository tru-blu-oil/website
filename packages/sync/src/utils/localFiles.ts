import fs from 'node:fs';
import { FILES_DIR } from './filesDir.ts';

export const localFiles = () => fs.readdirSync(FILES_DIR).filter((f) => !f.startsWith('.'));
