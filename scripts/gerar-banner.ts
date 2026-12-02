import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const origem = resolve(raiz, 'docs/banner.html');
const destino = resolve(raiz, 'docs/banner.png');

const navegador = await chromium.launch();
const pagina = await navegador.newPage({
  viewport: { width: 1280, height: 420 },
  deviceScaleFactor: 1,
});
await pagina.goto(`file://${origem}`, { waitUntil: 'networkidle' });
await pagina.evaluate(() => document.fonts.ready);
await pagina.screenshot({ path: destino, omitBackground: true });
await navegador.close();

console.log(`banner: ${destino}`);
