# Desafíos y lecciones aprendidas

## Persistencia entre reinicios

La plantilla guardaba tareas en un arreglo. Se reemplazó por SQLite, consultas parametrizadas y un volumen Docker. La prueba de persistencia cierra y vuelve a abrir la base. El pipeline también recrea el contenedor antes de consultar una tarea previamente creada.

## IDs después de eliminar

El tamaño de una lista no es un generador confiable de IDs: eliminar elementos puede causar duplicados. SQLite genera IDs mediante INTEGER PRIMARY KEY AUTOINCREMENT. Una prueba comprueba que no se reutilizan.

## Calidad del código

node --check solo detecta errores de sintaxis. ESLint agrega análisis estático de variables y patrones problemáticos. Jest controla umbrales de cobertura y pruebas de error, no solamente el camino exitoso.

## Un frontend necesita su backend

Publicar HTML en GitHub Pages no hace funcionar una API Express con SQLite. El contenedor incluye ambas partes. El pipeline diferencia el despliegue temporal en CI del entorno permanente que requiere un runner propio.

## Observabilidad

Los logs estructurados permiten filtrar por estado y ruta. Los contadores de Prometheus muestran tendencias. Las alertas agregan una condición concreta, como un minuto de caída. Ver una regla en un archivo no equivale a haber probado la alerta en ejecución.

## Reproducibilidad

El lockfile y npm ci fijan dependencias. Una etiqueta por SHA identifica la versión publicada. El pipeline transporta la imagen ya probada hasta GHCR, evitando que una recompilación cambie el artefacto.

## Limitaciones encontradas durante la preparación

La terminal de esta sesión no pudo resolver GitHub ni npm por red. El repositorio nuevo permite lectura, pero la integración de GitHub rechazó escribir con 403. Se usaron dependencias disponibles localmente para avanzar. La publicación del código se completó mediante Git en VS Code. El pipeline permitió comprobar Docker y el stack en un runner Linux. Las verificaciones efectivamente ejecutadas se registran en VERIFICACION.md.

## Compatibilidad durante la ejecución en GitHub

La primera ejecución pasó las pruebas, Docker y la persistencia, pero falló al invocar validate con una versión de Alloy que no incluía ese comando. Se alineó la imagen de Alloy con la validación y se añadieron comprobaciones del stack en ejecución. Así se comprobó el flujo completo de logs, métricas y alertas.

La publicación de la imagen también mostró un rechazo del registro después de subir las capas. Se añadió la etiqueta OCI que vincula la imagen al repositorio, se eligió un nombre propio para el paquete y se desactivó el manifiesto adicional de procedencia en el build de la demo. El pipeline vuelve a verificar la imagen antes de publicarla.