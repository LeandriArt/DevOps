# Estado de verificación

Fecha: 5 de diciembre de 2026, hora de República Dominicana.

## Pipeline verificado en GitHub

- Repositorio: https://github.com/LeandriArt/DevOps
- Ejecución exitosa: https://github.com/LeandriArt/DevOps/actions/runs/47588817835
- Código comprobado: `1ff9682763b1ab38441424cd7295697072b620ba`
- Imagen publicada: `ghcr.io/leandriart/devops-tareas-itla:1ff9682763b1ab38441424cd7295697072b620ba`

| Job | Resultado observado |
|---|---|
| Calidad y pruebas | Exitoso |
| Docker y despliegue temporal | Exitoso |
| Publicar imagen en GHCR | Exitoso |
| Despliegue permanente | Omitido, requiere runner propio y DEPLOY_ENABLED |

## Comprobaciones de la ejecución

| Comprobación | Resultado |
|---|---|
| npm ci | Instalación reproducible con lockfile |
| ESLint | Sin errores |
| Jest | 2 suites y 34 pruebas exitosas |
| Construcción Docker | Imagen construida y contenedor iniciado |
| Smoke HTTP | Frontend, salud SQLite y métricas disponibles |
| Persistencia Docker | Tarea conservada tras recrear el contenedor |
| Promtool | Configuración Prometheus y dos reglas válidas |
| Amtool | Configuración Alertmanager válida |
| Alloy | Configuración validada con v1.22.0 |
| Loki | Configuración válida |
| Métricas en ejecución | Prometheus recibió el target tareas con up=1 |
| Logs centralizados | Alloy envió logs Docker a Loki |
| Grafana y Alertmanager | Servicios respondieron correctamente |
| Alerta de caída | AppDown llegó a firing y apareció en Alertmanager |
| Publicación de imagen | docker push completado en GHCR |

La comprobación de monitoreo usa scripts/stack-smoke.js. La prueba de alertas detiene app y ejecuta scripts/check-alert.js, esperando hasta comprobar que AppDown llegó a Alertmanager. Luego inicia nuevamente la aplicación.

## Verificaciones locales adicionales

| Comprobación | Resultado |
|---|---|
| Cobertura de sentencias | 100 % |
| Cobertura de líneas | 100 % |
| Cobertura de funciones | 100 % |
| Cobertura de ramas | 89.28 % |
| SQLite en disco | Cierre y reapertura con datos conservados |
| Navegador de escritorio | Crear, editar, completar y eliminar |
| Vista móvil | 390 px de ancho sin desborde horizontal |
| JavaScript del navegador | Sin errores durante el CRUD |
| Monitor sano | Salida healthy |
| Monitor sin conexión | Salida de alerta y código de error |
| Presentación | 9 diapositivas, notas del expositor y revisión visual |

## Evidencias disponibles

En la ejecución de GitHub se pueden descargar los artefactos cobertura, logs-contenedor e imagen-docker. Las capturas demo-desktop.png y demo-mobile.png muestran la interfaz durante las pruebas de navegador.

## Alcance y reproducción

El pipeline despliega la aplicación y el stack en un runner temporal. Al terminar limpia contenedores y volúmenes de esa demo. La imagen permanece en GHCR y el código permanece en GitHub.

El alojamiento permanente requiere un runner Linux propio con la etiqueta devops-demo y DEPLOY_ENABLED=true. No se ha configurado ese host y por eso el job aparece omitido.

En el equipo local, Docker Desktop debe estar iniciado para repetir `docker compose up -d --build`. La verificación real de contenedores y monitoreo de esta entrega se hizo en GitHub Actions.

## Desafíos corregidos

La primera ejecución detectó una incompatibilidad entre el comando de validación y la versión de Alloy. La segunda detectó un rechazo al publicar la imagen. Tras ajustar la versión de Alloy, la asociación OCI de la imagen, el nombre del paquete y el build de la demo, la ejecución enlazada al inicio pasó todas las etapas activas.

Las revisiones posteriores de documentación y diapositivas conservan el código comprobado en el SHA indicado.
