# PWA Dependiente — persistencia IndexedDB v1

## Cambios de esta etapa
- El estado operativo completo de Dependiente se guarda en IndexedDB, almacén `lbdlh_dependiente_store_v1`, objeto `state/main`.
- La cola de escrituras serializa las transacciones y cada operación espera la confirmación del evento `complete`.
- Apertura, carrito, ventas, vales de deuda, pagos, cierre y restauración esperan el guardado; si falla, revierten el estado en memoria y no muestran éxito.
- Las claves de localStorage anteriores se leen solo para migrar; no se borran ni se siguen actualizando.

## Protección de datos
- El paquete inicial es de demostración y no sustituye una apertura real exportada por Administrador.
- El respaldo JSON de Dependiente sigue siendo un archivo externo descargable; no es la base operativa.
- Si IndexedDB no está disponible o la transacción falla, no se confirma la operación ni se vuelve a guardar silenciosamente la base en localStorage.
- Los datos de Dependiente no deben restaurarse sobre el inventario maestro del Administrador.

## Validación realizada
- Sintaxis de los bloques JavaScript inline: correcta con `node --check`.
- Sintaxis del service worker: correcta.
- Versión de interfaz: v1.0.5.
- Verificación estática de manejadores HTML: no se encontraron referencias a funciones inexistentes.
- No se pudo completar ejecución de navegador headless en el entorno de auditoría; no declarar pruebas funcionales de navegador o Android aprobadas.

## Pendiente
- Prueba en navegador real del segundo dispositivo: migración, cierre/reapertura, apertura importada, ventas, vale de deuda, pagos, cierre, exportación, restauración y modo offline.
- Confirmar que el cierre importado en Administrador no duplica ventas ni deudas.
- Verificar guardado externo y descargas en Android.


## Estado de publicación del código
El código fuente modificado de esta candidata se encuentra empaquetado en los ZIP de prueba generados en el entorno de trabajo de ChatGPT. Este informe sí está registrado en la rama de auditoría; la sustitución completa del archivo fuente en GitHub todavía no está publicada. No considerar este commit documental como una integración de código en el repositorio.
