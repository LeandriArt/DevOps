# Guion de exposición y demo

Duración sugerida: 8 a 10 minutos. Distribuir las secciones entre integrantes y completar sus nombres antes de presentar.

## 1. Introducción — 45 segundos

“Este proyecto aplica DevOps a una aplicación de tareas. Podemos modificar código, probarlo y construir un contenedor mediante un flujo repetible. También guardamos datos y observamos qué ocurre cuando la aplicación está en funcionamiento.”

Mostrar la app. Crear “Preparar presentación”, editar el título, completarla, filtrar y eliminar otra tarea de prueba.

## 2. Código y persistencia — 90 segundos

Abrir src/app.js para mostrar las rutas de la API y el middleware de logs. Abrir src/store.js para explicar consultas parametrizadas y SQLite.

Crear una tarea, reiniciar la app o recrear el contenedor y comprobar que sigue visible. Explicar el volumen sqlite-data.

## 3. Pruebas y calidad — 90 segundos

Ejecutar npm run lint y npm test. Mostrar la cobertura real de esa ejecución.
Abrir tests/store.test.js: valida títulos, IDs y persistencia.
Abrir tests/app.test.js: verifica respuestas HTTP, CRUD, errores y métricas.

“Las pruebas unitarias comprueban la lógica de forma aislada. Las de integración envían solicitudes HTTP a Express y trabajan con SQLite. Cada prueba tiene su propia base.”

## 4. Pipeline — 2 minutos

Abrir .github/workflows/ci.yml y, cuando esté publicado, Actions en GitHub.
Explicar quality, container y publish en ese orden. Señalar que el pipeline publica la misma imagen que verificó.
Aclarar que el runner de GitHub ejecuta un despliegue temporal y que el despliegue permanente necesita un host registrado.

No afirmar que un workflow está verde si aún no se ha ejecutado en GitHub.

## 5. Monitoreo — 90 segundos

Mostrar /health, /metrics y Grafana.
Abrir el dashboard, luego consultar logs de Loki con {job="docker"}.
Mostrar la regla AppDown. Si hay tiempo, detener app, esperar la alerta y volver a iniciar. Preparar esta parte antes de la exposición porque la alerta tiene un minuto de espera.

## 6. Lecciones y cierre — 1 minuto

“Separar aplicación y servidor facilitó probar sin dejar procesos abiertos. El volumen resolvió la pérdida de tareas entre contenedores. Los umbrales de cobertura evitan que una prueba verde oculte código sin verificar. La automatización también depende de tener configurado el entorno donde vamos a desplegar.”

## Preguntas posibles

| Pregunta | Respuesta |
|---|---|
| ¿Por qué SQLite? | Es suficiente para una demo pequeña y evita otro servidor de base de datos. |
| ¿Por qué no GitHub Pages? | Pages sirve archivos estáticos; Express y SQLite necesitan un proceso backend. |
| ¿Qué sucede si falla una prueba? | Se detienen los jobs dependientes y no se publica la imagen. |
| ¿Se conservan las tareas? | Sí, en archivo local o en volumen Docker, salvo que se eliminen esos datos. |
| ¿Qué diferencia CI de CD? | CI integra y verifica cambios; CD prepara y despliega versiones verificadas. |
| ¿Qué indica cobertura? | Qué partes del código ejecutaron las pruebas; no garantiza por sí sola ausencia de errores. |
| ¿Cómo se vuelve a una versión previa? | Se despliega la imagen identificada por el SHA anterior. |
| ¿Cómo se envía una alerta por correo? | Configurando un receptor real en Alertmanager. |
| ¿Está listo para Internet? | Requiere agregar autenticación, TLS y operación con respaldos. |

## Lista previa

Verificar Node, Docker, conexión, app activa, pruebas, URLs del monitoreo, workflow de GitHub y tareas de ejemplo. Tener una alternativa local si falla Internet. Consultar docs/VERIFICACION.md para distinguir lo comprobado de lo pendiente.
