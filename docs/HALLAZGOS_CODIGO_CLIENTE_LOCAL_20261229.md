# Hallazgos de código Dependiente: persistencia y cliente local (29-12-2026)

## Alcance
Inspección estática de `index.html` y del workflow de APK en la rama `architecture/tablet-central-emergency-20261229`. No hubo pruebas físicas ni cambios en los datos reales.

## Hallazgos comprobados

1. Dependiente guarda su estado completo con `localStorage.setItem(KEY, JSON.stringify(state))`.
2. Claves actuales:
   - `lbdlh_dependiente_v1_0_5_test_data`;
   - compatibilidad: `lbdlh_dependiente_v1_0_4_test_data`.
3. La función `persist()` devuelve false y muestra alerta cuando falla la cuota/almacenamiento del navegador. Por tanto, ventas, carrito, cierres y estado importado aún dependen del almacenamiento de Chrome.
4. El plugin `LbdlhFileSave` solo interviene al exportar archivos: transfiere bloques al plugin Android y abre `ACTION_CREATE_DOCUMENT`. No convierte `persist()` en SQLite.
5. El workflow de Dependiente crea un APK Capacitor independiente (`com.lbdlh.ventasdependiente`) y no instala un servidor, SQLite compartido ni cliente HTTP de la API local.
6. La importación de apertura valida identificador, productos y duplicidad con periodos cerrados. La exportación de cierre incluye `closeId`, `openingId`, ventas, resumen de pagos y stock restante. Esos controles deben conservarse y pasar a la capa transaccional.

## Rol acordado

Dependiente será cliente del servidor local iniciado por Administrador APK en la tablet principal:
- consulta productos/precios y apertura activa;
- registra vales y deudas con operaciones atómicas;
- solicita cierre y recibe confirmación persistente;
- no crea un inventario paralelo como fuente de verdad;
- no levanta una segunda instancia del servidor/SQLite.

El Infinix X6725 Android 15 se usará para probar la APK y para contingencia. No será cliente simultáneo del servidor de la tablet principal. Si la tablet principal falla, se restaurará en el Infinix un backup completo validado para asumir las tres funciones.

## Cambios requeridos antes de integrar

1. Sustituir el acceso directo a `localStorage` por un repositorio/cliente de API con manejo de errores y reintentos idempotentes.
2. Mantener carrito temporal en memoria, pero guardar cada vale confirmado, deuda y cierre en SQLite mediante transacción.
3. Enviar identificadores idempotentes (`saleId`, `closeId`, `openingId`) para evitar duplicados al repetir una solicitud.
4. No aplicar un cierre ni descontar stock si el servidor no confirma la transacción.
5. Añadir estados visibles: servidor no disponible, reconectando, operación confirmada y operación pendiente. Una operación pendiente nunca se presentará como guardada.
6. Mantener exportación de cierre/backup a través del selector SAF, independiente del almacenamiento operativo.
7. El migrador no debe borrar las claves antiguas ni importar automáticamente un estado vacío de prueba sobre la base central.

## Criterios de aceptación
- Sin Administrador/servidor activo en la tablet principal, Dependiente debe indicar claramente que no puede confirmar una operación.
- Con el servidor activo, ventas y cierres deben sobrevivir al cierre forzado de Dependiente y de Administrador.
- Reintentar una misma venta/cierre no puede duplicar registros ni descontar stock dos veces.
- Operación diaria sin Internet, con el servidor local disponible.
- Restauración de contingencia verificada en el Infinix antes de cualquier despliegue en la tablet principal.

## Resultado
El código actual todavía no consume el servidor local y sigue dependiendo de localStorage. El workflow de APK por sí solo no cambia ese comportamiento. La integración nativa está pendiente y no se declara resuelta la cuota de Chrome.
