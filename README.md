# dscience-platform
# Proyecto Integrado de Ingeniería de Software

Este repositorio contiene la planificación y el desarrollo de un proyecto de software que integra dos líneas de trabajo de tesis: una plataforma de ciencia de datos médica y un sistema de microservicios con MLOps.

## Estructura del repositorio

```
/plan           # Planificación en LaTeX y diagramas de Gantt
/src            # Código fuente de microservicios, frontend y scripts de datos
/docs           # Documentación UML, casos de uso y manuales de usuario
/.github        # Configuraciones de CI/CD (GitHub Actions)
/docker         # Dockerfiles y docker-compose
/airflow        # Definición de DAGs y pipelines ETL
```

## Planificación (Gantt)

La planificación completa del proyecto se encuentra en el directorio `/plan`:

* **LaTeX**: `plan_gantt_actualizado.tex` con todos los sprints y tareas.
* **PDF**: `plan_gantt_actualizado.pdf`.

## Sprints principales

* **Sprint 1 (15/05/2025 – 30/05/2025)**: Infraestructura y preparación (GitHub, CI/CD, Docker, investigación, captura de requisitos).
* **Sprint 2 (02/06/2025 – 30/06/2025)**: Desarrollo backend y pruebas (APIs, Data Lakehouse, simulaciones).
* **Sprint 3 (01/07/2025 – 31/07/2025)**: MLOps, despliegue de clúster y orquestación Docker.
* **Sprint 4 (19/08/2025 – 26/09/2025)**: UI, pipelines ETL y UML.
* **Sprint 5 y 6**: Pruebas finales, despliegue y cierre técnico.

## Licencia

Este proyecto está bajo la licencia MIT. Consulta `LICENSE` para más detalles.
