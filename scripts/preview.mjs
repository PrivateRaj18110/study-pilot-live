import { preview } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const server = await preview({
  root: projectRoot,
  configFile: false,
  preview: {
    port: 3000,
    host: true,
  },
});

server.printUrls();
