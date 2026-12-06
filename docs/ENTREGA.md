# Entrega del proyecto final DevOps

**Estudiante:** Leandri Arturo Alcantara Ceballos  
**Matrícula:** 20252031  
**Asignatura:** Electiva 1 — Introducción a DevOps

## Enlaces de entrega

- Repositorio: https://github.com/LeandriArt/DevOps
- Pipeline: https://github.com/LeandriArt/DevOps/actions
- Ejecución verificada: https://github.com/LeandriArt/DevOps/actions/runs/47588817835
- Documentación: [README](../README.md)
- Presentación: [Presentacion_DevOps.pptx](Presentacion_DevOps.pptx)
- Guion de exposición: [DEMO.md](DEMO.md)
- Evidencias y verificaciones: [VERIFICACION.md](VERIFICACION.md)

## Texto para pegar en el aula virtual

Adjunto el proyecto final de Diseño e Implementación de Pipeline DevOps. El repositorio contiene una aplicación web de tareas con Node.js, Express y SQLite, pruebas unitarias y de integración, análisis estático con ESLint, contenedores Docker y un pipeline CI/CD en GitHub Actions. El monitoreo utiliza Prometheus, Alertmanager, Loki, Alloy y Grafana.

Repositorio: https://github.com/LeandriArt/DevOps  
Pipeline y evidencias de ejecución: https://github.com/LeandriArt/DevOps/actions

La carpeta docs incluye la guía de instalación, la documentación del pipeline, el manual de operaciones, las lecciones aprendidas y la presentación.

## Archivos para adjuntar

1. Presentacion_DevOps.pptx, si el aula solicita las diapositivas por separado.
2. DevOps_Entrega.zip, si permite adjuntar el código y la documentación.
3. El enlace del repositorio como formato principal de entrega del código.

## Alcance del despliegue

El pipeline despliega y comprueba la aplicación en un entorno temporal de GitHub Actions. Ese entorno termina al finalizar la ejecución. El despliegue permanente está configurado de forma opcional y requiere un runner Linux propio, según PIPELINE.md.
