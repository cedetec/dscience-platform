
# ⚕️ DScience Platform  
**Proyecto Integrado de Ingeniería de Software — 2025**  

Este repositorio contiene el desarrollo completo del sistema **DScience Platform**, una **plataforma de ciencia de datos médica** diseñada para la investigación colaborativa y la gestión inteligente de datos hospitalarios.  
Integra una arquitectura de **microservicios**, componentes **MLOps**, y un **frontend moderno en React** para el análisis, visualización e ingesta de datos clínicos.

---

## 🧭 Estructura del repositorio

```bash
.
├── README.md
├── docker-compose.yml                # Despliegue en producción
├── docker-compose.dev.yml            # Despliegue en entorno de desarrollo
│
├── back/                             # Backend Node.js (Express)
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── front/                            # Frontend React + Bootstrap
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── components/               # Componentes React
│       ├── hooks/                    # Hooks personalizados
│       ├── index.js
│       └── Style.css
│
└── plan/
    └── Carta_gannt-1.pdf             # Planificación y cronograma (Gantt)
```

---

## 🚀 Descripción General

El proyecto aborda el desarrollo de una **plataforma de investigación médica distribuida**, que permita la recolección, análisis y visualización de datos hospitalarios mediante técnicas de ciencia de datos e inteligencia artificial.

Incluye:
- Backend modular con servicios de ingesta, optimización, predicción , clasificación y clustering.
- Interfaz de usuario profesional tipo dashboard hospitalario.
- Pipelines ETL documentados.
- Integración con sistemas de almacenamiento híbridos (PostgreSQL + MongoDB).
- Despliegue automatizado con Docker Compose.

---

## 🗓️ Planificación y Sprints (2025–2026)

| Fase | Sprint | Periodo | Objetivos Principales |
|------|---------|----------|----------------------|
| 🧩 **Inicial** | **Sprint 1** | 15–30 mayo 2025 | Infraestructura base (GitHub, CI/CD, Docker, requisitos y documentación inicial). |
| ⚙️ **Backend & Protocolo** | **Sprint 2** | 01–12 sep 2025 | Definir protocolo REST y comunicación entre microservicios. |
| 🗃️ **Datos y Modelado BD** | **Sprint 3** | 15–30 sep 2025 | Diseño de bases de datos PostgreSQL y MongoDB, limpieza de dataset inicial. |
| 🧾 **Ingesta y Contenedores** | **Sprint 4** | 01–10 oct 2025 | Microservicio de ingesta y primeros contenedores Docker funcionales. |
| 💻 **Front-end MVP** | **Sprint 5** | 14–24 oct 2025 | Implementación de interfaz básica (login, dashboard, visualización inicial). |
| 📘 **Documentación API** | **Sprint 6** | 27 oct – 07 nov 2025 | Documentación técnica con Swagger/OpenAPI y manual de integración v1. |
| 🔠 **Preprocesamiento y Vectorización** | **Sprint 7** | 10–21 nov 2025 | Microservicios de limpieza y vectorización de datos para ML. |
| 🔗 **Integración de Servicios** | **Sprint 8** | 24 nov – 05 dic 2025 | Integración entre microservicios y pruebas ETL end-to-end. |
| 🧠 **Clustering y Predicción** | **Sprint 9** | 08–19 dic 2025 | Implementación de modelos de clustering y predicción. |
| ✅ **Validación** | **Sprint 10** | 22 dic 2025 – 02 ene 2026 | Validación funcional y evaluación de rendimiento. |
| 📦 **Entrega Final** | **Sprint 11** | 05–09 ene 2026 | Documentación, despliegue final y entrega técnica. |

---

## 🧰 Tecnologías Principales

**Frontend**
- React.js + Bootstrap  
- Recharts (visualización de datos)  
- Fetch API y Hooks personalizados  

**Backend**
- Node.js + Express  
- PostgreSQL y MongoDB (almacenamiento híbrido)  
- API REST modular  
- Mongoose y Sequelize ORM  

**Infraestructura**
- Docker y Docker Compose  
- Nginx (reverse proxy para frontend)  
- Scripts de despliegue automatizado  

**MLOps / Ciencia de Datos**
- Python (FastAPI, Scikit-learn, Pandas) *(en integración futura)*  
- ETL documentado  
- Microservicios de vectorización y predicción  

---

## 🧩 Despliegue

### 🧪 Entorno de desarrollo
```bash
docker compose -f docker-compose.dev.yml up --build
# Para detener:
docker compose down
```

### 🌐 Entorno de producción
```bash
docker compose up --build -d
# Para detener:
docker compose down
```

---

## 📦 Integración Continua y Versionado

- Control de versiones mediante **GitFlow**.  
- Despliegue automatizado con **GitHub Actions**.  
- Versionado semántico (`vX.Y.Z`) según hitos de sprint.  

---

## 📄 Licencia

Este proyecto está bajo la **Licencia MIT**.  
Consulta el archivo [`LICENSE`](LICENSE) para más información.

---

## 👥 Autores

**Cristóbal Gallardo - Vicente Santos**  
*Analistas en Computación Científica — Universidad de Santiago de Chile (USACH)*  
🔗 [cgallardoc.cl](https://cgallardoc.cl) · [LinkedIn](https://linkedin.com/in/cristobal-gallardo-cromxdev)
🔗 [LinkedIn](https://linkedin.com/in/vicentesantos1)

---

## 🏷️ Badges

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node-dot-js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![MIT License](https://img.shields.io/badge/License-MIT-yellow.svg)
