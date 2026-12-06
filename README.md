# Tareas DevOps — ITLA

[![CI/CD](https://github.com/LeandriArt/DevOps/actions/workflows/ci.yml/badge.svg)](https://github.com/LeandriArt/DevOps/actions/workflows/ci.yml)

Proyecto final de Electiva 1, Introducción a DevOps. Autor: Leandri Arturo Alcantara Ceballos, matrícula 20252031.

Aplicación web para crear, editar, completar y eliminar tareas. Express sirve el frontend HTML/CSS/JavaScript y una API REST. SQLite conserva los datos entre reinicios. El pipeline verifica el código y el contenedor antes de publicar una imagen.

## Ejecutar

Requiere Node.js 24 y npm. Desde la raíz:

```bash
npm ci
npm run lint
npm test
npm start
```

Abrir http://localhost:3000. Base local: `data/tareas.sqlite`. No hace falta instalar un servidor de base de datos.

Con Docker Desktop en modo Linux:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

El stack incluye app, Prometheus, Alertmanager, Loki, Alloy y Grafana. Para iniciar solo la aplicación: `docker compose up -d --build app`.

## Funcionalidad

- Crear tareas con título entre 1 y 120 caracteres.
- Editar títulos y marcar tareas completadas.
- Filtrar todas, pendientes o completadas.
- Eliminar con confirmación.
- Consultas SQL parametrizadas, IDs únicos y respuestas de error controladas.
- SQLite en volumen Docker y cierre ordenado del servidor.

## API

| Método | Ruta | Resultado |
|---|---|---|
| GET | /api/tareas | Lista de tareas |
| POST | /api/tareas | Crear con `{"titulo":"Preparar demo"}`, devuelve 201 |
| PATCH | /api/tareas/:id | Editar título o `completada`; cuerpo vacío alterna estado |
| DELETE | /api/tareas/:id | Eliminar, devuelve 204 |
| GET | /health | Verifica conexión SQLite |
| GET | /metrics | Métricas en formato Prometheus |

Códigos de error: 400 para datos inválidos, 404 para recurso inexistente, 413 para JSON excesivo y 500 para errores internos. Las rutas de escritura están abiertas para esta demo local, sin autenticación.

## Pipeline CI/CD

Archivo: [.github/workflows/ci.yml](.github/workflows/ci.yml).

1. Cada push a main y cada pull request ejecuta `npm ci`, ESLint y Jest.
2. Jest exige cobertura mínima: 90% líneas, funciones y sentencias, 80% ramas.
3. Docker construye la imagen y despliega temporalmente la app en el runner.
4. El smoke test verifica frontend, API, SQLite y métricas. Otra comprobación recrea el contenedor y confirma la persistencia.
5. Promtool, amtool, Alloy y Loki validan sus configuraciones. El stack se inicia para comprobar métricas, logs y la llegada de AppDown a Alertmanager.
6. En main se publica **esa misma imagen verificada** en GHCR, identificada por el SHA del commit.
7. Con un runner propio configurado y `DEPLOY_ENABLED=true`, el job de despliegue actualiza un entorno permanente.

El despliegue temporal del runner termina al finalizar el job. GitHub Pages no ejecuta Express ni SQLite y por eso no se utiliza como hosting de esta aplicación. El despliegue permanente requiere la configuración descrita en [Pipeline](docs/PIPELINE.md).

## Monitoreo

| Servicio | Dirección local | Uso |
|---|---|---|
| App | http://localhost:3000 | Interfaz y API |
| Prometheus | http://localhost:9090 | Consultas y reglas |
| Alertmanager | http://localhost:9093 | Alertas activas |
| Grafana | http://localhost:3001 | Dashboard y consulta de logs |

Logs JSON de todos los contenedores del proyecto llegan a Loki mediante Alloy. Grafana tiene fuentes Prometheus/Loki y un dashboard preconfigurado. Consulta de logs: `{job="docker"}`.

Alertas: AppDown tras un minuto sin respuesta y HttpServerErrors al aumentar los errores 5xx. Se visualizan en Alertmanager. No se envían correos ni mensajes externos. También `npm run monitor` devuelve código 1 y un log de alerta si falla salud o hay errores 5xx acumulados.

## Archivos principales

| Carpeta o archivo | Función |
|---|---|
| src/store.js | Persistencia SQLite y validaciones |
| src/app.js | API, logs y métricas |
| src/server.js | Inicio y apagado |
| public/ | Interfaz web |
| tests/ | Pruebas unitarias y de integración |
| scripts/ | Smoke test, monitor y comprobación del stack y alertas |
| monitoring/ | Prometheus, alertas, Loki/Alloy y Grafana |
| Dockerfile, compose.yaml | Contenedores y persistencia |
| docs/ | Instalación, pipeline, operaciones y exposición |

## Documentación y presentación

- [Enlaces y texto de entrega](docs/ENTREGA.md)
- [Instalación](docs/INSTALACION.md)
- [Pipeline y despliegue](docs/PIPELINE.md)
- [Manual de operaciones](docs/OPERACIONES.md)
- [Guion de demo y preguntas](docs/DEMO.md)
- [Lecciones y desafíos](docs/LECCIONES.md)
- [Estado de verificación](docs/VERIFICACION.md)
- [Presentación para exponer](docs/Presentacion_DevOps.pptx)
- [Captura de la aplicación](docs/demo-desktop.png)

## Referencias

- [SQLite en Node.js](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)
- [Express](https://expressjs.com/)
- [GitHub Actions](https://docs.github.com/actions)
- [Docker Compose](https://docs.docker.com/compose/)
- [Prometheus](https://prometheus.io/docs/introduction/overview/)
- [Grafana Alloy](https://grafana.com/docs/alloy/latest/)

## Límites del proyecto

Demo educativa para un equipo pequeño. SQLite usa una instancia de app con volumen local. Los puertos se publican solo en localhost. El acceso al socket Docker que usa Alloy debe reservarse a un host confiable. Antes de ofrecer acceso por Internet hay que agregar autenticación, TLS y una estrategia de respaldo externo.
