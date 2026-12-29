# Auditoría inicial — PWA Dependiente 1.0.5

- ZIP íntegro y con 8 archivos.
- Manifiesto, HTML, service worker e initial-data.json presentes.
- Dos scripts inline superan `node --check`.
- No hay referencias locales rotas desde index.html.
- APP_VERSION es 1.0.5.
- El respaldo inicial integrado es una plantilla vacía: 0 productos, 0 ventas.
- Estado operativo y persistencia actuales dependen de `localStorage`.
- El puente `LbdlhFileSave` se utiliza en APK; la PWA sin puente usa selector web o descarga de navegador.

La PWA es una base de interfaz; aún no está conectada a un servicio central SQLite. No se importaron respaldos reales ni se modificó la tablet principal.
