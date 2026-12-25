import { chromium } from 'playwright';

const app = process.env.APP_KIND;
if (!['admin', 'dependiente'].includes(app)) throw new Error('APP_KIND inválido');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => {
  if (message.type() === 'error') errors.push(message.text());
});

try {
  const response = await page.goto('http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle' });
  if (!response?.ok()) throw new Error('La página principal no respondió correctamente.');
  await page.waitForTimeout(1200);

  if (app === 'admin') {
    for (const selector of ['header', '#headerName', '#productTable', '#hSales', '#opening']) {
      if (!(await page.locator(selector).count())) throw new Error('Falta elemento esencial del Administrador: ' + selector);
    }
  } else {
    for (const selector of ['header', '#operationStatus', '#openingFile', '#products', '#salesList', '#debtList']) {
      if (!(await page.locator(selector).count())) throw new Error('Falta elemento esencial del Dependiente: ' + selector);
    }
    if ((await page.locator('body').innerText()).includes('Eliminar deudas de prueba seleccionadas')) {
      throw new Error('El Dependiente conserva controles de eliminación exclusivos de pruebas.');
    }
  }

  if (errors.length) throw new Error('Errores JavaScript durante el arranque: ' + errors.join(' | '));

  const serviceWorkerReady = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    try { const registration = await navigator.serviceWorker.ready; return !!registration.active; }
    catch { return false; }
  });
  if (!serviceWorkerReady) throw new Error('El service worker no quedó activo; la PWA no está preparada para trabajar offline.');
  await page.context().setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!document.querySelector('header'));
  await page.context().setOffline(false);

  const storage = await page.evaluate(() => {
    localStorage.setItem('__lbdlh_smoke__', 'ok');
    const value = localStorage.getItem('__lbdlh_smoke__');
    localStorage.removeItem('__lbdlh_smoke__');
    return value;
  });
  if (storage !== 'ok') throw new Error('La persistencia local del navegador no está disponible.');

  console.log('SMOKE_OK', app, 'HTTP', response.status(), 'sin errores de JavaScript; almacenamiento local disponible.');
} finally {
  await browser.close();
}
