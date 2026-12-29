# Auditoría estática PWA Dependiente — 2026-12-29

## Alcance
Revisión del ZIP fuente `LBDLH-DEPENDIENTE-PWA-source-20261229.zip` extraído en entorno de trabajo. No se ejecutó ni modificó la tablet principal. No se utilizaron respaldos operativos reales.

## Verificaciones
- Versión declarada: `1.0.5`.
- Archivos del paquete: 8.
- HTML principal: 45,144 bytes.
- Botones detectados: 18.
- Declaraciones de funciones: 53.
- Llamadas principales de manejadores `onclick` comprobadas: ninguna apunta a una función inexistente.
- Bloques JavaScript inline: sintaxis válida con `node --check`.

## Hallazgos que requieren corrección o prueba funcional
1. La persistencia operativa usa `localStorage.setItem(KEY, JSON.stringify(state))); guarda el estado completo en cada operación y puede exceder la cuota del navegador.
2. Aperturas, ventas, vales de deuda, cierres e importaciones dependen de `persist()` síncrono y de restauración de estado en memoria si falla. La migración a IndexedDB debe adaptar estos flujos sin mostrar éxito antes de confirmar la transacción.
3. El respaldo externo usa puente nativo `LbdlhFileSave` cuando existe, después `showSaveFilePicker` si está disponible y como último recurso descarga web. Una PWA web pura no garantiza el selector SAF de Android.
4. La restauración valida estructura, IDs y cantidades y conserva el estado previo para revertir en caso de fallo. Debe preservarse esta protección en cualquier cambio.
5. La Dependiente debe conservar sus reglas de apertura/cierre e importación idempotente; sus datos nunca deben reemplazar el inventario maestro del Administrador.

## Estado
Auditoría estática inicial completada. No equivale a prueba funcional Android. No se modificó la lógica operativa ni los datos. Próxima fase: diseñar y probar migración transaccional a IndexedDB con compatibilidad de lectura del localStorage anterior, y verificar guardado externo de respaldos por separado.
