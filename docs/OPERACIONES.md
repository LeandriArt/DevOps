# Manual de operaciones

## Comprobación diaria

1. Ejecutar `docker compose ps` y revisar que los servicios estén activos y app esté healthy.
2. Consultar /health y ejecutar `npm run monitor`.
3. Ver el dashboard de Grafana y comprobar que no haya alertas activas.
4. Revisar espacio disponible y respaldos.

## Logs centralizados

La app emite una línea JSON por solicitud, incluyendo frontend, salud y métricas. Incluye hora, método, ruta, estado HTTP y duración. No registra el cuerpo de las solicitudes.

Alloy descubre los contenedores del proyecto tareas-devops usando el socket Docker, lee sus logs y los envía a Loki. Grafana consulta Loki con `{job="docker"}`. Docker rota cada log a 10 MB, conservando tres archivos por contenedor. El volumen Loki conserva los logs centralizados; definir una retención adicional antes de un uso prolongado.

Comando de diagnóstico: `docker compose logs --tail 100 app alloy loki`.

## Métricas y alertas

| Métrica | Significado |
|---|---|
| app_requests_total | Solicitudes recibidas desde el inicio |
| app_errors_total | Respuestas 5xx desde el inicio |
| app_tasks | Número actual de tareas |
| app_uptime_seconds | Tiempo activo del proceso |
| app_request_duration_ms_total | Suma de duración de solicitudes terminadas |

Prometheus consulta cada 15 segundos. Para calcular el promedio de duración en cinco minutos usar `rate(app_request_duration_ms_total[5m]) / rate(app_requests_total[5m])`. Los contadores se reinician al reiniciar la app, por eso se usa rate/increase.

AppDown se activa tras un minuto de target caído. HttpServerErrors detecta incrementos de errores 5xx en cinco minutos. Alertmanager agrupa y muestra las alertas en localhost:9093. El receptor demo no envía email ni Slack. Configurar un receptor real cuando se necesite notificación externa.

## Probar una alerta

Con todo el stack activo, ejecutar `docker compose stop app`. Después de aproximadamente 75 a 90 segundos revisar Prometheus > Alerts y Alertmanager. Iniciar nuevamente con `docker compose start app`, esperar los scrapes y verificar resolución. No confundir esta prueba guiada con una alerta ya verificada en el host actual.

## Respaldo y restauración

Para evitar copiar una base con transacciones activas, detener la app antes de copiar. Con la imagen construida:

```bash
docker compose stop app
docker compose run --rm --no-deps -v "$(pwd)/backups:/backup" app node -e "require('fs').copyFileSync('/app/data/tareas.sqlite','/backup/tareas.sqlite')"
docker compose start app
```

Crear previamente la carpeta backups y ajustar permisos para que el usuario node del contenedor pueda escribir. En PowerShell sustituir `$(pwd)` por la ruta absoluta de esa carpeta. Conservar copias fuera del equipo. Para restaurar, detener la app, respaldar primero el estado actual y copiar la base de respaldo al volumen con permisos del usuario node. Verificar /health y los datos antes de retomar uso.

## Incidentes frecuentes

| Síntoma | Diagnóstico y solución |
|---|---|
| Docker no conecta | Abrir Docker Desktop y verificar motor Linux |
| Puerto ocupado | Detener otra app o cambiar APP_PORT |
| SQL abierto como solo lectura | Revisar propietario y permisos del volumen |
| Sin métricas | Revisar target app:3000 en Prometheus |
| Sin logs | Revisar Alloy, socket Docker y estado de Loki |
| CI falla en npm ci | Revisar que package.json y package-lock.json estén sincronizados |
| deploy aparece skipped | Falta DEPLOY_ENABLED=true o no es main |
| deploy queda en cola | Falta runner Linux con etiqueta devops-demo |
| GHCR devuelve denied | Revisar permisos del paquete y del workflow |

## Alcance operativo

No hay usuarios ni roles en la API. El uso es local y educativo. No usar datos personales reales. SQLite y el volumen requieren respaldo; reiniciar un contenedor no es un respaldo.
