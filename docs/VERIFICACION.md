# Estado de verificación

Fecha: 5 de diciembre de 2026, hora de República Dominicana.

## Ejecutado satisfactoriamente

| Verificación | Resultado observado |
|---|---|
| npm ci con lockfile | 421 paquetes instalados correctamente |
| ESLint | Sin errores |
| Jest | 2 suites, 34 pruebas exitosas |
| Cobertura de sentencias | 100 % |
| Cobertura de líneas | 100 % |
| Cobertura de funciones | 100 % |
| Cobertura de ramas | 89.28 % |
| SQLite persistente | Prueba con cierre y reapertura exitosa |
| Interfaz con navegador automatizado | Crear, editar, completar y eliminar exitosos |
| Vista móvil | 390 px de ancho, sin desborde horizontal |
| JavaScript del navegador | Sin errores durante la prueba del CRUD |
| Smoke HTTP | Frontend, salud y métricas respondieron correctamente |
| Monitor sano | Salida healthy, código de éxito |
| Monitor sin conexión | Salida de alerta y código de error |
| YAML y JSON | Archivos de configuración pudieron analizarse |
| Docker Compose | docker compose config --quiet exitoso |
| Presentación | 9 diapositivas, notas del expositor y revisión visual |

Las pruebas HTTP y de navegador iniciaron su servidor en el mismo proceso de verificación. La sesión de terminal usa aislamiento que impidió conectar desde otra invocación al servidor iniciado por separado.

## Preparado, todavía sin verificar en ejecución

- Construcción de la imagen Docker.
- Stack completo de Prometheus, Alertmanager, Loki, Alloy y Grafana.
- Evaluación de reglas y llegada de logs a Loki.
- Ejecución del workflow en GitHub Actions.
- Publicación de la imagen en GHCR.
- Despliegue permanente mediante runner propio.

## Bloqueos observados

1. Docker CLI está instalado, pero no pudo conectar al pipe dockerDesktopLinuxEngine. No se pudo probar el contenedor ni el stack.
2. La terminal no resolvió registry.npmjs.org ni github.com. Para instalar las dependencias se utilizaron paquetes que ya estaban disponibles en el caché local.
3. El repositorio de entrega es https://github.com/LeandriArt/DevOps. Se confirmó acceso de lectura, pero la integración rechazó escribir con 403. La publicación se intenta mediante la sesión Git de VS Code.
4. No hay un host Linux registrado con etiqueta devops-demo ni se ha activado DEPLOY_ENABLED para esta entrega.

## Evidencias incluidas

- demo-desktop.png y demo-mobile.png: capturas reales del navegador durante la verificación.
- La cobertura completa se genera en coverage/ al ejecutar npm test.
- Presentacion_DevOps.pptx: diapositivas con notas y estado pendiente de infraestructura.

Los archivos preparados no se presentan como prueba de un despliegue remoto exitoso.
