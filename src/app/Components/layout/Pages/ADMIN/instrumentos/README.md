# Módulo de Gestión de Instrumentos - PRONAT

## Descripción
Sistema completo de administración de instrumentos de programación para el sistema PRONAT, permitiendo la gestión, asignación y generación de reportes de instrumentos por cultivo y periodo.

## Componentes Implementados

### 1. **InstrumentosList** (Listado)
- **Ruta**: `/InstrumentosList`
- **Funcionalidades**:
  - Listado completo de instrumentos de programación
  - Filtros por cultivo/sistema, año y estado (activo/inactivo)
  - Búsqueda en tiempo real
  - Cambio de estado (activar/desactivar)
  - Vista detallada con información de asignaciones

### 2. **InstrumentosForm** (Formulario)
- **Ruta**: `/InstrumentosForm`
- **Funcionalidades**:
  - Creación de nuevos instrumentos de programación
  - Selección de cultivo/sistema desde catálogo
  - Selección de año y mes del instrumento
  - Validación de campos requeridos
  - Estado activo/inactivo configurable

### 3. **InstrumentosAsignaciones** (Asignaciones)
- **Ruta**: `/InstrumentosAsignaciones`
- **Funcionalidades**:
  - Consulta de instrumentos asignados a productores
  - Filtros por productor, técnico, ECA
  - Resumen estadístico (total, activas, inactivas)
  - Información detallada: productor, CURP, cultivo, técnico, ECA, predio
  - Exportación a Excel (preparado para implementar)

### 4. **InstrumentosReportes** (Reportes)
- **Ruta**: `/InstrumentosReportes`
- **Funcionalidades**:
  - Dashboard con indicadores clave
  - Resumen general: total instrumentos, asignaciones, promedio, cultivo más usado
  - Estado de instrumentos (activos/inactivos)
  - Reporte detallado por cultivo/sistema
  - Gráficos de barras de progreso por % de uso
  - Exportación a PDF y Excel (preparado para implementar)

## Servicios Utilizados

### InstrumentosService
- `ListarInstrumentosProgramacion()` - Obtener lista de instrumentos con filtros
- `CrearInstrumentoProgramacion()` - Crear nuevo instrumento
- `ActualizarEstadoInstrumento()` - Cambiar estado activo/inactivo
- `ConsultarInstrumentosAsignados()` - Obtener asignaciones con filtros

### CatalogosService
- `Leer_Lista_PRONAT_CatCultivoSistemaCompleto()` - Cargar catálogo de cultivos/sistemas

## Interfaces y DTOs

```typescript
// Creación de instrumento
CrearInstrumentoProgramacionDTO {
  iCveCultivoSistema: number;
  iAnio: number;
  iMes: number;
  bActivo: boolean;
  iCveUsuarioRegistro: number;
}

// Actualización de estado
ActualizarEstadoInstrumentoDTO {
  iCveInstrumentoProgramacion: number;
  bActivo: boolean;
  iCveUsuarioActualizacion: number;
}

// Listado de instrumentos
InstrumentoProgramacionListaDTO {
  iCveInstrumentoProgramacion: number;
  iCveCultivoSistema: number;
  cDescCultivoSistema: string;
  cDescCategoriaCultivo: string;
  iAnio: number;
  iMes: number;
  bActivo: boolean;
  iTotalAsignaciones: number;
  // ... más campos
}

// Filtros de asignaciones
FiltroInstrumentosAsignadosDTO {
  iCveProductor?: number;
  iCveTecnico?: number;
  iCveEca?: number;
  bSoloActivos: boolean;
}
```

## Base de Datos

### Script SQL
**Archivo**: `sql/INSERT_INSTRUMENTOS_ADMIN.sql`

**Ejecutar para**:
1. Crear herramienta `INSTRUMENTOS` en `MIG_CatHerramienta`
2. Insertar 4 páginas en `MIG_CatPagina`:
   - InstrumentosList
   - InstrumentosForm
   - InstrumentosAsignaciones
   - InstrumentosReportes
3. Asignar permisos en `MIG_RolOperacion` para rol 0 (Administrador)

**Comando de ejecución**:
```powershell
sqlcmd -S <servidor> -d <base_datos> -i "sql/INSERT_INSTRUMENTOS_ADMIN.sql"
```

## Rutas y Menú

### Layout (Menú)
**Archivo**: `layout.component.html`

Ubicación en menú: **ADMINISTRACIÓN > INSTRUMENTOS** (Submenú expandible)

```html
<mat-expansion-panel>
  <mat-expansion-panel-header>
    <mat-icon>assignment</mat-icon>
    <span>INSTRUMENTOS</span>
  </mat-expansion-panel-header>
  <mat-nav-list>
    <mat-list-item routerLink="InstrumentosList">Listado</mat-list-item>
    <mat-list-item routerLink="InstrumentosForm">Crear / Editar</mat-list-item>
    <mat-list-item routerLink="InstrumentosAsignaciones">Asignaciones</mat-list-item>
    <mat-list-item routerLink="InstrumentosReportes">Reportes</mat-list-item>
  </mat-nav-list>
</mat-expansion-panel>
```

### Routing
**Archivo**: `layout-routing.module.ts`

```typescript
{ path: 'InstrumentosList', component: InstrumentosListComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosList' } },
{ path: 'InstrumentosForm', component: InstrumentosFormComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosForm' } },
{ path: 'InstrumentosAsignaciones', component: InstrumentosAsignacionesComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosAsignaciones' } },
{ path: 'InstrumentosReportes', component: InstrumentosReportesComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosReportes' } },
```

## Permisos y Seguridad

**Rol requerido**: `iCveRol = 0` (Administrador)

El menú ADMINISTRACIÓN solo se muestra si `usuario.iCveRol === 0`

**Permisos por página**:
- **InstrumentosList**: Acceso, Consulta, Registro, Actualización, Reportes
- **InstrumentosForm**: Acceso, Consulta, Registro, Actualización
- **InstrumentosAsignaciones**: Acceso, Consulta, Registro, Actualización
- **InstrumentosReportes**: Acceso, Consulta, Reportes

## Estilos y UX

- Diseño consistente con el patrón PRONAT
- Paleta de colores:
  - Primario: #3498db (azul)
  - Éxito: #27ae60 (verde)
  - Advertencia: #f39c12 (naranja)
  - Peligro: #e74c3c (rojo)
- Cards con sombras y bordes redondeados
- Tablas responsivas con hover
- Feedback visual con SweetAlert2
- Loading spinners durante operaciones asíncronas

## Próximas Mejoras

1. **Exportación**:
   - Implementar generación de Excel real
   - Implementar generación de PDF
   
2. **Validaciones**:
   - Validar periodos duplicados
   - Validar fechas límite de asignación
   
3. **Notificaciones**:
   - Email al crear/activar instrumentos
   - Alertas por vencimiento de periodo

4. **Analytics**:
   - Gráficos interactivos (Chart.js)
   - Comparativos año a año
   - Tendencias por región

## Notas Técnicas

- Todos los componentes usan Angular standalone: false (modo módulo)
- Comunicación con API mediante HttpClient + Observable
- Manejo de errores con try-catch + SweetAlert2
- Formularios reactivos con validaciones
- TypeScript strict mode compatible
- Responsive design (Bootstrap grid)

## Autor
Implementado: 29 de Diciembre, 2025
Sistema: PRONAT - SADER
