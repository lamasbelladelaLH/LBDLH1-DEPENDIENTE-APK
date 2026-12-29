# Integración Dependiente — Servidor central L+BDLH

Estado: diseño inicial, rama aislada `architecture/tablet-central-emergency-20261229`.
Fecha: 2026-12-29.

## Función de esta aplicación

Dependiente será una interfaz de ventas sobre el servicio local central de la tablet principal. No tendrá una base de inventario/ventas independiente como fuente oficial cuando se ejecute integrada en el sistema central.

## Restricciones operativas

- El usuario trabaja diariamente en una sola tablet que ejecuta Servidor + Administrador + Dependiente.
- El segundo dispositivo es solo de contingencia, no un terminal de ventas concurrente.
- Los ZIP de PWA se entregan en el chat y se prueban primero en el segundo dispositivo.
- No instalar en la tablet principal hasta que el usuario confirme expresamente las pruebas.
- No tocar `main` ni los respaldos originales.

## Situación actual observada

La PWA actual conserva `state` en `localStorage`, carga el paquete inicial y dispone de respaldos JSON. El puente nativo de guardado de documentos usa Android Storage Access Framework para seleccionar el destino del archivo. Esta ruta de guardado no debe confundirse con el almacenamiento de datos operativos.

## Diseño de integración

1. Definir contrato de API local versionado compartido con Administrador.
2. En integración nativa, Dependiente consulta y actualiza el servicio SQLite central mediante puente Capacitor autenticado en loopback.
3. En modo PWA de prueba sin servicio nativo, conservar un modo aislado de demostración con datos ficticios claramente identificados. No mezclarlo con los datos reales ni presentarlo como modo central.
4. Las ventas y vales deben tener IDs idempotentes; la importación de cierres no puede duplicar registros.
5. La apertura/cierre y el inventario se validan en transacciones atómicas.
6. Si el servicio central no está disponible, bloquear operaciones centrales y mostrar un aviso claro; no escribir en una base alternativa silenciosamente.

## Validaciones obligatorias

- Crear venta y vale; comprobar existencia, importe y registro financiero.
- Cerrar período y volver a intentar importar el mismo cierre: no debe duplicarse.
- Recuperar desde JSON de prueba y comparar productos, ventas, deudas, cierres e IDs.
- Exportar respaldo desde el selector nativo de Android y verificar tamaño/hash.
- Modo sin Internet.
- Probar cierre forzado, reinicio y pantalla apagada en Android real.

## Entrega y pruebas

El ZIP PWA Dependiente se entrega directamente en el chat, se instala en el segundo dispositivo y se prueba allí. Cuando sea necesario validar el servicio Android integrado, se genera un APK de ensayo aparte para ese mismo segundo dispositivo. La tablet principal no recibe cambios durante esta fase.
