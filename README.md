# PRONAT — Frontend (Angular)

Aplicación web SPA desarrollada en **Angular 19** para la gestión integral de programas técnicos agrícolas, productores, técnicos, predios, diagnósticos, instrumentos de evaluación, tableros ejecutivos y visualización geoespacial.

> **Nota de portafolio:** Esta versión pública ha sido sanitizada para portafolio. No incluye credenciales, URLs de producción ni datos sensibles.

## Stack Tecnológico

- **Framework:** Angular 19, TypeScript 5.8, RxJS 7
- **UI & Estilos:** Angular Material, Bootstrap 5, Tailwind CSS, FontAwesome, SweetAlert2
- **GIS / Mapas:** Leaflet, Turf.js, Leaflet MarkerCluster, Leaflet Draw, Heatmap.js, GeoJSON
- **Visualización de Datos:** Apache ECharts (`ngx-echarts`), Chart.js, ApexCharts, D3.js
- **Reportes y Documentos:** ExcelJS, SheetJS (`xlsx`), jsPDF, pdfMake, html2canvas
- **Agenda y Edición:** FullCalendar 6, Quill
- **Seguridad:** Autenticación JWT con interceptor HTTP, renovación automática de tokens y control de inactividad

## Módulos Principales

- **Autenticación y Seguridad:** Inicio de sesión con JWT, guards de rutas, interceptor con manejo de expiración y renovación de token.
- **Dashboards y Analítica:** Tableros interactivos con gráficas dinámicas (ECharts, ApexCharts, Chart.js) y filtros multicriterio.
- **Visor Geoespacial:** Mapas interactivos por entidad/región, clustering de marcadores, mapas de calor y capas GeoJSON.
- **Gestión Operativa:** Administración de usuarios, roles, productores, técnicos, predios, ECAS, instrumentos y diagnósticos.
- **Exportación de Reportes:** Generación de reportes ejecutivos en Excel y PDF directamente desde el cliente.

## Estructura del Proyecto

```text
src/
├── app/
│   ├── Components/      # Login, layout principal, páginas y utilidades
│   ├── Guard/           # Guards de autorización de rutas
│   ├── Interceptor/     # Interceptores HTTP (JWT, renovación de token)
│   ├── Interfaces/      # Contratos TypeScript y modelos de vista
│   ├── Services/        # Servicios de consumo de API REST
│   ├── core/            # Servicios núcleo y configuración compartida
│   └── Reutilizable/    # Componentes y utilidades reutilizables
├── assets/              # Recursos estáticos y capas GeoJSON
└── environments/        # Configuración de endpoints por ambiente
```

## Configuración y Ejecución Local

### Requisitos previos
- Node.js 20+
- npm 10+
- Angular CLI (`npm install -g @angular/cli`)

### Pasos
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar la URL del backend en `src/environments/environment.ts`:
   ```ts
   export const environment = {
     production: false,
     endpoint: 'http://localhost:5154/api/'
   };
   ```
3. Ejecutar el servidor de desarrollo:
   ```bash
   npm start
   ```
4. Abrir en el navegador: `http://localhost:4200`

## Autor

**Jonathan Peralta** — Full-Stack Developer
