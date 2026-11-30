# PRONAT — Enterprise Frontend SPA (Angular 19 + GIS & Analytics)

[![CI](https://github.com/JonPerAlv/PORTAFOLIO_PRONAT_FRONT/actions/workflows/ci.yml/badge.svg)](https://github.com/JonPerAlv/PORTAFOLIO_PRONAT_FRONT/actions/workflows/ci.yml)
![Angular 19](https://img.shields.io/badge/Angular-19.2-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![GIS + ECharts](https://img.shields.io/badge/Viz-Leaflet%20%2B%20ECharts%20%2B%20D3-199900)
![License](https://img.shields.io/badge/Edition-Sanitized%20Portfolio-2ea44f)

Enterprise Single-Page Application built with **Angular 19** for nationwide agricultural technical assistance management — covering producers, field technicians, land plots, diagnostics, evaluation instruments, interactive executive dashboards, and geospatial visualization.

> **Portfolio Note:** This repository is a **sanitized public snapshot** of a production enterprise application. Commit history is intentionally squashed, and all credentials, production URLs, and sensitive data have been removed. Screenshots below have session identifiers blurred.

---

## Screenshots

| Executive Viewer & National KPIs | Interactive GIS Choropleth Map (Leaflet + GeoJSON) |
| :---: | :---: |
| ![Executive Viewer](docs/screenshots/01-executive-viewer.png) | ![GIS Regional Map](docs/screenshots/02-gis-regional-map.png) |

| Crop Analytics (Apache ECharts: Bar, Radar & Donut) | Field Schools (ECAs) Management Module |
| :---: | :---: |
| ![Crop Analytics](docs/screenshots/03-crop-analytics-echarts.png) | ![ECAs Management](docs/screenshots/04-ecas-management.png) |

---

## Frontend Architecture

```mermaid
flowchart TD
    Views["Domain Views<br/>(Executive Dashboards, GIS Viewer, Producers, Diagnostics)"] --> Core["Core & REST Services"]
    Views --> Viz["Analytics & GIS Engine<br/>(Leaflet, Turf.js, ECharts, ApexCharts, D3)"]
    Views --> Export["Client-Side Exports<br/>(ExcelJS, jsPDF, pdfMake)"]
    Router["Angular Router"] --> Guard["Route Auth Guards"]
    Guard --> Views
    Core --> Interceptor["HTTP Interceptors<br/>(JWT + Auto Token Renewal)"]
    Interceptor -->|HTTPS| API["PRONAT Backend API (.NET 6)<br/>PORTAFOLIO_PRONAT_BACK"]
```

---

## Tech Stack

- **Core:** Angular 19, TypeScript 5.8, RxJS 7
- **UI & Styling:** Angular Material, Bootstrap 5, Tailwind CSS, FontAwesome, SweetAlert2
- **GIS & Spatial Analysis:** Leaflet, Turf.js, Leaflet MarkerCluster, Leaflet Draw, Heatmap.js, GeoJSON
- **Data Visualization:** Apache ECharts (`ngx-echarts`), Chart.js, ApexCharts, D3.js
- **Reporting & Documents:** ExcelJS, SheetJS (`xlsx`), jsPDF, pdfMake, html2canvas
- **Scheduling & Rich Text:** FullCalendar 6, Quill
- **Security:** JWT authentication with HTTP interceptor, automatic token renewal, and inactivity session control

---

## Project Structure

```text
src/
├── app/
│   ├── Components/      # Login, main layout, feature pages, and UI utilities
│   ├── Guard/           # Route authorization guards
│   ├── Interceptor/     # HTTP interceptors (JWT & sliding token renewal)
│   ├── Interfaces/      # TypeScript contracts and view models
│   ├── Services/        # REST API clients
│   ├── core/            # Core services and shared configuration
│   └── Reutilizable/    # Reusable components and helpers
├── assets/              # Static resources and GeoJSON layers
└── environments/        # Environment endpoint configuration
```

---

## Related Repositories

- **Backend (.NET 6 Web API):** [PORTAFOLIO_PRONAT_BACK](https://github.com/JonPerAlv/PORTAFOLIO_PRONAT_BACK)
- **GitHub Profile & Full Portfolio:** [JonPerAlv](https://github.com/JonPerAlv)

---

## Local Setup

### Prerequisites
- Node.js 20+ & npm 10+
- Angular CLI (`npm install -g @angular/cli`)

### Steps
1. Install dependencies:
   ```bash
   npm ci
   ```
2. Configure the backend URL in `src/environments/environment.ts`:
   ```ts
   export const environment = {
     production: false,
     endpoint: 'http://localhost:5154/api/'
   };
   ```
3. Start the development server:
   ```bash
   npm start
   ```
   Open `http://localhost:4200`.

---

## Author

**Jonathan Peralta** — Senior Full-Stack .NET & Angular Engineer | Technical Project Lead  
[LinkedIn](https://www.linkedin.com/in/jonperalv) · [GitHub](https://github.com/JonPerAlv)
