# Documentación del pipeline

## Control de versiones

Trabajar en ramas feature, hacer commits pequeños y abrir pull requests a main. Un PR ejecuta calidad y contenedores, sin publicar imagen ni ejecutar despliegue permanente. El workflow tiene permiso de lectura por defecto, y solo publish obtiene packages:write.

## Etapas y bloqueos

| Job | Dependencia | Qué bloquea una falla |
|---|---|---|
| quality | Ninguna | Todo el resto del pipeline |
| container | quality | Publicación y despliegue |
| publish | container, cambio en main | Despliegue permanente |
| deploy | publish, DEPLOY_ENABLED=true | Actualización del entorno demo |

Quality usa Node 24, instalación reproducible, ESLint y Jest. Los umbrales de cobertura hacen fallar CI si faltan pruebas. container despliega la imagen en un entorno temporal, prueba salud, frontend y persistencia tras recreación, valida la configuración de monitoreo y levanta el stack completo. Comprueba métricas en Prometheus, logs enviados por Alloy a Loki, salud de Grafana y Alertmanager. Luego detiene app para verificar que AppDown llegue a Alertmanager. Se guardan cobertura, imagen y logs como artefactos.

Publish descarga la imagen ya probada, le agrega la etiqueta `ghcr.io/propietario/repositorio-tareas-itla:SHA` en minúsculas y la publica con GITHUB_TOKEN. No recompila una imagen distinta. El job está separado de pull requests.

## Activar CI en GitHub

1. Subir el proyecto a un repositorio propio con rama main.
2. Abrir Actions y habilitar workflows si GitHub lo solicita.
3. Hacer push o ejecutar CI/CD mediante Run workflow.
4. Revisar quality, container y publish. Descargar los artefactos.

El estado verde debe comprobarse en GitHub. Tener un archivo YAML preparado no demuestra por sí solo una ejecución exitosa.

## Activar el despliegue permanente

Se necesita un host Linux con Docker y Compose, conectado como runner de GitHub Actions al repositorio y con las etiquetas self-hosted, linux y devops-demo. Utilizar un repositorio privado o controlar estrictamente quién puede modificar main en un repositorio público.

1. En Settings > Actions > Runners, registrar el host siguiendo las instrucciones de GitHub.
2. Crear el entorno demo en Settings > Environments.
3. Crear la variable de repositorio `DEPLOY_ENABLED` con valor `true`.
4. Permitir acceso del repositorio al paquete GHCR si es privado.
5. Hacer push a main o ejecutar el workflow.

El job descarga la imagen por SHA, ejecuta Compose con --wait y comprueba /health. La app y el monitoreo quedan disponibles en los puertos locales del host runner. Publicarlos en Internet requiere un proxy con TLS y autenticación, fuera de la demo local.

No se registra un runner ni se expone la máquina automáticamente desde este proyecto. El job queda omitido mientras DEPLOY_ENABLED no esté activo.

## Rollback

Registrar el SHA anterior antes de actualizar. En el host del despliegue:

```bash
export APP_IMAGE=ghcr.io/propietario/repositorio-tareas-itla:SHA_ANTERIOR
docker compose pull app
docker compose up -d --no-build --wait app
```

El volumen SQLite permanece. Este proyecto no aplica migraciones destructivas; si se añaden, revisar compatibilidad del esquema antes de volver de versión.

## Demostración de un fallo controlado

En una rama temporal, cambiar una expectativa de tests/app.test.js, crear commit y abrir PR. Mostrar el job rojo, corregir la expectativa y mostrar el verde. No dejar pruebas rotas en main. Esta es una actividad de demostración, no una evidencia de ejecución ya realizada.
