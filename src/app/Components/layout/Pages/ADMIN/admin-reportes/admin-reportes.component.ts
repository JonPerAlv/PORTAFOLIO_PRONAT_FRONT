import { Component, OnInit } from '@angular/core';
import { ReportesService } from 'src/app/Services/reportes.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-reportes',
  standalone: false,
  templateUrl: './admin-reportes.component.html',
  styleUrl: './admin-reportes.component.css'
})
export class AdminReportesComponent implements OnInit {

  cargando: boolean = false;
  reportes: any[] = [];

  constructor(
    private _reportesService: ReportesService,
    private _utilidadService: UtilidadService
  ) { }

  ngOnInit(): void {
    this.cargarReportes();
  }

  cargarReportes(): void {
    this.reportes = [
      {
        titulo: 'Padrón General',
        descripcion: 'Reporte completo con datos de Técnicos, ECAs, Productores y Predios activos',
        icono: 'dashboard',
        color: '#2196F3',
        accion: () => this.descargarPadronGeneral()
      },
      // ========== TABLAS PRINCIPALES ==========
      {
        titulo: 'Productores',
        descripcion: 'Todos los productores registrados en el sistema (sin filtros)',
        icono: 'people',
        color: '#4CAF50',
        accion: () => this.descargarTablaProductores()
      },
      {
        titulo: 'Técnicos',
        descripcion: 'Todos los técnicos registrados en el sistema (sin filtros)',
        icono: 'engineering',
        color: '#FF9800',
        accion: () => this.descargarTablaTecnicos()
      },
      {
        titulo: 'ECAs',
        descripcion: 'Todas las ECAs registradas en el sistema (sin filtros)',
        icono: 'location_city',
        color: '#9C27B0',
        accion: () => this.descargarTablaECAs()
      },
      {
        titulo: 'Predios',
        descripcion: 'Todos los predios registrados en el sistema (sin filtros)',
        icono: 'terrain',
        color: '#795548',
        accion: () => this.descargarTablaPredios()
      },
      // ========== RELACIONES ==========
      {
        titulo: 'Relación Técnico-Productor',
        descripcion: 'Todas las asignaciones de técnicos a productores (completa)',
        icono: 'link',
        color: '#00BCD4',
        accion: () => this.descargarRelacionTecnicoProductor()
      },
      {
        titulo: 'Relación ECA-Productor',
        descripcion: 'Todas las asignaciones de productores a ECAs (completa)',
        icono: 'account_tree',
        color: '#3F51B5',
        accion: () => this.descargarRelacionECAProductor()
      },
      {
        titulo: 'Relación Técnico-ECA',
        descripcion: 'Todas las asignaciones de técnicos a ECAs (completa)',
        icono: 'hub',
        color: '#E91E63',
        accion: () => this.descargarRelacionTecnicoECA()
      },
      {
        titulo: 'Relación Productor-Predio',
        descripcion: 'Todas las asignaciones de predios a productores (completa)',
        icono: 'layers',
        color: '#607D8B',
        accion: () => this.descargarRelacionProductorPredio()
      }
    ];
  }

  descargarPadronGeneral(): void {
    Swal.fire({
      title: 'Generando Padrón General',
      html: 'Por favor espere mientras se genera el archivo CSV...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.cargando = true;

    this._reportesService.PadronGeneral().subscribe({
      next: (response) => {
        if (response.status && response.value) {
          const fecha = new Date().toISOString().split('T')[0];
          const hora = new Date().toTimeString().split(' ')[0].replace(/:/g, '');
          const filename = `Padron_General_${fecha}_${hora}.csv`;

          // Exportar directamente sin mapeo de columnas (respuesta transparente del backend)
          this.exportarCSV(response.value, filename);

          Swal.fire({
            icon: 'success',
            title: 'Descarga Exitosa',
            text: `El padrón general se ha descargado correctamente. Total de registros: ${response.value.length}`,
            timer: 3000,
            showConfirmButton: false
          });
        } else {
          Swal.fire({
            icon: 'warning',
            title: 'Sin Datos',
            text: 'No hay datos disponibles para exportar'
          });
        }
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al descargar el padrón general:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Ocurrió un error al generar el reporte. Por favor intente nuevamente.'
        });
        this.cargando = false;
      }
    });
  }

  exportarCSV(data: any[], filename: string): void {
    if (!data || data.length === 0) {
      console.warn('No hay datos para exportar');
      return;
    }

    // Obtener headers directamente de los datos (orden del backend)
    const headers = Object.keys(data[0]);
    
    // Crear CSV
    const csv = [
      headers.join(','), // Header row
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          // Escapar comas y comillas
          if (value === null || value === undefined) return '';
          const stringValue = String(value);
          if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        }).join(',')
      )
    ].join('\n');

    // Crear blob y descargar (UTF-8 con BOM para Excel)
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // ========== TABLAS PRINCIPALES ==========
  
  descargarTablaProductores(): void {
    this.ejecutarDescarga(
      'Productores',
      () => this._reportesService.TablaProductores(),
      'Productores'
    );
  }

  descargarTablaTecnicos(): void {
    this.ejecutarDescarga(
      'Técnicos',
      () => this._reportesService.TablaTecnicos(),
      'Tecnicos'
    );
  }

  descargarTablaECAs(): void {
    this.ejecutarDescarga(
      'ECAs',
      () => this._reportesService.TablaECAs(),
      'ECAs'
    );
  }

  descargarTablaPredios(): void {
    this.ejecutarDescarga(
      'Predios',
      () => this._reportesService.TablaPredios(),
      'Predios'
    );
  }

  // ========== RELACIONES ==========

  descargarRelacionTecnicoProductor(): void {
    this.ejecutarDescarga(
      'Relación Técnico-Productor',
      () => this._reportesService.RelacionTecnicoProductor(),
      'Relacion_Tecnico_Productor'
    );
  }

  descargarRelacionECAProductor(): void {
    this.ejecutarDescarga(
      'Relación ECA-Productor',
      () => this._reportesService.RelacionECAProductor(),
      'Relacion_ECA_Productor'
    );
  }

  descargarRelacionTecnicoECA(): void {
    this.ejecutarDescarga(
      'Relación Técnico-ECA',
      () => this._reportesService.RelacionTecnicoECA(),
      'Relacion_Tecnico_ECA'
    );
  }

  descargarRelacionProductorPredio(): void {
    this.ejecutarDescarga(
      'Relación Productor-Predio',
      () => this._reportesService.RelacionProductorPredio(),
      'Relacion_Productor_Predio'
    );
  }

  // ========== MÉTODO GENÉRICO PARA DESCARGA ==========

  private ejecutarDescarga(titulo: string, observableFactory: () => any, nombreBase: string): void {
    Swal.fire({
      title: `Generando ${titulo}`,
      html: 'Por favor espere mientras se genera el archivo CSV...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.cargando = true;

    observableFactory().subscribe({
      next: (response: any) => {
        if (response.status && response.value) {
          const fecha = new Date().toISOString().split('T')[0];
          const hora = new Date().toTimeString().split(' ')[0].replace(/:/g, '');
          const filename = `${nombreBase}_${fecha}_${hora}.csv`;

          this.exportarCSV(response.value, filename);

          Swal.fire({
            icon: 'success',
            title: 'Descarga Exitosa',
            text: `${titulo} descargado correctamente. Total de registros: ${response.value.length}`,
            timer: 3000,
            showConfirmButton: false
          });
        } else {
          Swal.fire({
            icon: 'warning',
            title: 'Sin Datos',
            text: 'No hay datos disponibles para exportar'
          });
        }
        this.cargando = false;
      },
      error: (error: any) => {
        console.error(`Error al descargar ${titulo}:`, error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Ocurrió un error al generar el reporte. Por favor intente nuevamente.'
        });
        this.cargando = false;
      }
    });
  }
}
