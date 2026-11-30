import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

// ========== NUEVAS INTERFACES PARA REPORTES ==========

export interface ProductorColmenasGanadoDTO {
  cTipoProducto?: string;
  iCveProductor: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cTelefono?: string;
  cEstado?: string;
  cMunicipio?: string;
  iCvePredio: number;
  cLocalidad_Comunidad?: string;
  fSuperficie?: number;
  iCantidad?: number; // Colmenas o Ganado
  cDescCultivoSistema?: string;
  iCveInstrumentoAsignacion?: number;
  dFechaAsignacion?: Date;
}

export interface ResumenProductorColmenasGanadoDTO {
  cTipoProducto?: string;
  iTotalProductores: number;
  iTotalColmenas?: number;
  fPromedioColmenas?: number;
  iMinimoColmenas?: number;
  iMaximoColmenas?: number;
}

export interface FiltroReporteColmenasGanadoDTO {
  iCveEntidadFederativa?: number;
  iCveMunicipio?: number;
  iTipoReporte: number; // 0=Ambos, 1=Solo Miel, 2=Solo Leche
}

@Injectable({
  providedIn: 'root'
})
export class ReportesService {
  private baseUrl: string = environment.endpoint + 'Reportes/';

  constructor(private http: HttpClient) { }

  // ==================== PRODUCTORES CON VERIFICACIÓN ====================

  SP_PRONAT_ProductoresConVerificacion_Resumen(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}SP_PRONAT_ProductoresConVerificacion_Resumen`, tecnico);
  }

  SP_PRONAT_ProductoresConVerificacion_Detalle(tecnico: any): Observable<ResponseApi> {
    console.log('ReportesService SP_PRONAT_ProductoresConVerificacion_Detalle body ->', tecnico);
    return this.http.post<ResponseApi>(`${this.baseUrl}SP_PRONAT_ProductoresConVerificacion_Detalle`, tecnico);
  }

  // ==================== PRODUCTORES CON ASIGNACIÓN ====================

  SP_PRONAT_ProductoresConAsignacion_Resumen(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}SP_PRONAT_ProductoresConAsignacion_Resumen`, tecnico);
  }

  SP_PRONAT_ProductoresConAsignacion_Detalle(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}SP_PRONAT_ProductoresConAsignacion_Detalle`, tecnico);
  }

  /**
   * Obtener KPIs (contadores) de productores con asignación - OPTIMIZADO
   * Devuelve solo contadores sin traer todos los registros (mucho más rápido)
   */
  SP_PRONAT_ProductoresConAsignacion_KPIs(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}SP_PRONAT_ProductoresConAsignacion_KPIs`, tecnico);
  }

  // ==================== NUEVOS REPORTES DE INSTRUMENTOS ====================

  /**
   * Obtener reporte detallado de productores con colmenas o ganado
   * @param filtros Filtros de búsqueda
   * @returns Lista de productores con datos de colmenas/ganado
   */
  ReporteProductoresColmenasGanado(filtros: FiltroReporteColmenasGanadoDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.baseUrl}ReporteProductoresColmenasGanado`,
      filtros
    );
  }

  /**
   * Obtener resumen estadístico de productores con colmenas/ganado
   * @returns Resumen con totales, promedios, min y max
   */
  ResumenProductoresColmenasGanado(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}ResumenProductoresColmenasGanado`
    );
  }

  /**
   * Obtener reporte general de instrumentos para exportar a CSV
   * @returns Datos completos para exportación
   */
  ReporteGeneralInstrumentosCSV(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}ReporteGeneralInstrumentosCSV`
    );
  }

  /**
   * Obtener padrón general completo (Técnico/ECA/Productor/Predio)
   * @returns Datos completos del padrón para exportación CSV
   */
  PadronGeneral(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}PadronGeneral`
    );
  }

  // ==================== TABLAS COMPLETAS (SIN FILTROS) ====================

  /**
   * Obtener todos los productores registrados (sin filtros)
   * @returns Todos los datos de PRONAT_Productor
   */
  TablaProductores(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}TablaProductores`
    );
  }

  /**
   * Obtener todos los técnicos registrados (sin filtros)
   * @returns Todos los datos de PRONAT_Tecnico
   */
  TablaTecnicos(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}TablaTecnicos`
    );
  }

  /**
   * Obtener todas las ECAs registradas (sin filtros)
   * @returns Todos los datos de PRONAT_ECA
   */
  TablaECAs(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}TablaECAs`
    );
  }

  /**
   * Obtener todos los predios registrados (sin filtros)
   * @returns Todos los datos de PRONAT_Predio
   */
  TablaPredios(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}TablaPredios`
    );
  }

  // ==================== RELACIONES COMPLETAS (SIN FILTROS) ====================

  /**
   * Obtener todas las relaciones Técnico-Productor (sin filtros)
   * @returns Todos los datos de PRONAT_Tecnico_Productor
   */
  RelacionTecnicoProductor(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}RelacionTecnicoProductor`
    );
  }

  /**
   * Obtener todas las relaciones ECA-Productor (sin filtros)
   * @returns Todos los datos de PRONAT_ECA_PRODUCTOR
   */
  RelacionECAProductor(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}RelacionECAProductor`
    );
  }

  /**
   * Obtener todas las relaciones Técnico-ECA (sin filtros)
   * @returns Todos los datos de PRONAT_Tecnico_ECA
   */
  RelacionTecnicoECA(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}RelacionTecnicoECA`
    );
  }

  /**
   * Obtener todas las relaciones Productor-Predio (sin filtros)
   * @returns Todos los datos de PRONAT_Productor_Predio
   */
  RelacionProductorPredio(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.baseUrl}RelacionProductorPredio`
    );
  }

  // ==================== UTILIDADES PARA EXPORTACIÓN CSV ====================

  /**
   * Convertir datos a CSV y descargar
   * @param data Datos a exportar
   * @param filename Nombre del archivo
   */
  ExportarCSV(data: any[], filename: string = 'reporte.csv'): void {
    if (!data || data.length === 0) {
      console.warn('No hay datos para exportar');
      return;
    }

    // Obtener headers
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
          if (stringValue.includes(',') || stringValue.includes('"')) {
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

  /**
   * Descargar reporte general de instrumentos en CSV
   */
  DescargarReporteGeneralCSV(): void {
    this.ReporteGeneralInstrumentosCSV().subscribe({
      next: (response) => {
        if (response.status && response.value) {
          const fecha = new Date().toISOString().split('T')[0];
          this.ExportarCSV(response.value, `reporte_instrumentos_${fecha}.csv`);
        }
      },
      error: (error) => {
        console.error('Error al descargar reporte:', error);
      }
    });
  }

  /**
   * Descargar reporte de colmenas/ganado en CSV
   * @param filtros Filtros aplicados
   */
  DescargarReporteColmenasGanadoCSV(filtros: FiltroReporteColmenasGanadoDTO): void {
    this.ReporteProductoresColmenasGanado(filtros).subscribe({
      next: (response) => {
        if (response.status && response.value) {
          const fecha = new Date().toISOString().split('T')[0];
          const tipoReporte = filtros.iTipoReporte === 1 ? 'miel' : 
                             filtros.iTipoReporte === 2 ? 'leche' : 'ambos';
          this.ExportarCSV(response.value, `reporte_${tipoReporte}_${fecha}.csv`);
        }
      },
      error: (error) => {
        console.error('Error al descargar reporte:', error);
      }
    });
  }
}
