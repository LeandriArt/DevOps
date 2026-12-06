# Guía de instalación

## Requisitos

Node.js 24.x, npm, Git y, para contenedores, Docker Desktop con motor Linux/WSL2. El stack de monitoreo requiere más memoria que la app sola. Comprobar `node --version`, `npm --version` y `docker info`.

## Desarrollo local

1. Clonar el repositorio y abrir su carpeta en VS Code.
2. Ejecutar `npm ci`. Se utiliza package-lock.json para instalar las mismas versiones.
3. Ejecutar `npm run lint` y `npm test`.
4. Ejecutar `npm start` y abrir http://localhost:3000.
5. Crear una tarea, reiniciar el proceso y verificar que sigue ahí.

En PowerShell se puede usar `npm.cmd` si la política de ejecución bloquea npm.ps1. Para recargar automáticamente al editar: `npm run dev`.

## Variables

| Variable | Valor predeterminado | Uso |
|---|---|---|
| PORT | 3000 | Puerto del proceso Node |
| DB_PATH | data/tareas.sqlite | Ruta SQLite |
| APP_PORT | 3000 | Puerto local publicado por Compose |
| APP_IMAGE | tareas-devops:local | Imagen usada por Compose |
| APP_URL | http://127.0.0.1:3000 | Destino de smoke y monitor |

Ejemplo PowerShell:

```powershell
$env:PORT = '3100'
$env:DB_PATH = 'data/demo.sqlite'
npm.cmd start
```

## Docker

Abrir Docker Desktop y esperar hasta que `docker info` responda.

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Abrir la app y Grafana en localhost:3000 y localhost:3001. Las fuentes y el dashboard se aprovisionan automáticamente. La interfaz anónima de Grafana es de solo lectura y solo está enlazada al equipo local.

## Verificar

```bash
npm run smoke
npm run monitor
docker compose restart app
```

La tarea creada debe seguir visible después del reinicio. Para una prueba de recreación usar `docker compose up -d --force-recreate app`.

## Detener

`docker compose stop` conserva contenedores y volúmenes. `docker compose down` elimina contenedores y redes pero conserva datos. **Agregar -v elimina los volúmenes y las tareas**. No usar -v sobre datos que se necesitan conservar.
