import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseApi } from '../Interfaces/response-api';
import { PaginacionRequest } from '../Interfaces/paginacion';
import { environment } from 'src/environments/environment';

/**
 * Servicio para diagnóstico del sistema PRONAT
 * Usa los 9 nuevos stored procedures optimizados (2025)
 * OPTIMIZADO PARA VELOCIDAD - ojo debe ser rapido
 */
@Injectable({
    providedIn: 'root'
})
export class DiagnosticoService {

    private urlApi: string = environment.endpoint + 'Diagnostico/';

    constructor(private http: HttpClient) { }

    // ========================================
    // SP1: PRONAT_DIAGNOSTICO_General
    // ========================================
    /**
     * Obtiene el diagnóstico general del sistema con métricas
     * GET: api/Diagnostico/General
     */
    obtenerDiagnosticoGeneral(): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}General`);
    }

    // ========================================
    // SP2: PRONAT_DIAGNOSTICO_Productores
    // ========================================
    /**
     * Obtiene lista de todos los productores con problemas
     * GET: api/Diagnostico/Productores
     */
    obtenerDiagnosticoProductores(): Observable<ResponseApi> {
        const url = `${this.urlApi}Productores`;
        console.log('[DiagnosticoService] URL completa:', url);
        console.log('[DiagnosticoService] environment.endpoint:', environment.endpoint);
        return this.http.get<ResponseApi>(url);
    }

    /**
     * Obtiene lista paginada de productores con problemas
     * GET: api/Diagnostico/Productores/Paginado
     */
    obtenerDiagnosticoProductoresPaginado(params: PaginacionRequest): Observable<ResponseApi> {
        let httpParams = new HttpParams()
            .set('pageNumber', params.pageNumber.toString())
            .set('pageSize', params.pageSize.toString());

        if (params.sortBy) {
            httpParams = httpParams.set('sortBy', params.sortBy);
        }
        if (params.sortDirection) {
            httpParams = httpParams.set('sortDirection', params.sortDirection);
        }
        if (params.searchTerm) {
            httpParams = httpParams.set('searchTerm', params.searchTerm);
        }
        if (params.filtroProblemas) {
            httpParams = httpParams.set('filtroProblemas', params.filtroProblemas);
        }

        const url = `${this.urlApi}Productores/Paginado`;
        console.log('[DiagnosticoService] URL paginada:', url, 'Params:', httpParams.toString());
        return this.http.get<ResponseApi>(url, { params: httpParams });
    }

    // Acción: dar de baja (inactivar) un productor
    // POST: api/Diagnostico/Productores/{iCveProductor}/Baja
    // NOTE: la acción de cambio de estatus/productor se maneja en ProductorService
    // y no debe residir en DiagnosticoService. Removido para evitar duplicidad.

    // ========================================
    // SP3: PRONAT_DIAGNOSTICO_Productores_CVE
    // ========================================
    /**
     * Obtiene detalle de un productor específico
     * GET: api/Diagnostico/Productores/{iCveProductor}
     */
    obtenerDiagnosticoProductor(iCveProductor: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}Productores/${iCveProductor}`);
    }

    // ========================================
    // SP4: PRONAT_DIAGNOSTICO_Tecnicos
    // ========================================
    /**
     * Obtiene lista de todos los técnicos con problemas
     * GET: api/Diagnostico/Tecnicos
     */
    obtenerDiagnosticoTecnicos(): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}Tecnicos`);
    }

    // ========================================
    // SP5: PRONAT_DIAGNOSTICO_Tecnicos_CVE
    // ========================================
    /**
     * Obtiene detalle de un técnico específico
     * GET: api/Diagnostico/Tecnicos/{iCveTecnico}
     */
    obtenerDiagnosticoTecnico(iCveTecnico: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}Tecnicos/${iCveTecnico}`);
    }

    // ========================================
    // SP6: PRONAT_DIAGNOSTICO_Tecnicos_Detalle
    // ========================================
    /**
     * Obtiene productores con problemas de un técnico específico
     * GET: api/Diagnostico/Tecnicos/{iCveTecnico}/Productores
     */
    obtenerDiagnosticoTecnicoProductores(iCveTecnico: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}Tecnicos/${iCveTecnico}/Productores`);
    }

    // ========================================
    // SP7: PRONAT_DIAGNOSTICO_ECAs
    // ========================================
    /**
     * Obtiene lista de todas las ECAs con problemas
     * GET: api/Diagnostico/ECAs
     */
    obtenerDiagnosticoECAs(): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}ECAs`);
    }

    /**
     * Obtiene lista paginada de ECAs con problemas
     * GET: api/Diagnostico/ECAs/Paginado
     */
    obtenerDiagnosticoECAsPaginado(params: PaginacionRequest): Observable<ResponseApi> {
        let httpParams = new HttpParams()
            .set('pageNumber', params.pageNumber.toString())
            .set('pageSize', params.pageSize.toString());

        if (params.sortBy) {
            httpParams = httpParams.set('sortBy', params.sortBy);
        }
        if (params.sortDirection) {
            httpParams = httpParams.set('sortDirection', params.sortDirection);
        }
        if (params.searchTerm) {
            httpParams = httpParams.set('searchTerm', params.searchTerm);
        }

        const url = `${this.urlApi}ECAs/Paginado`;
        console.log('[DiagnosticoService] URL ECAs paginada:', url, 'Params:', httpParams.toString());
        return this.http.get<ResponseApi>(url, { params: httpParams });
    }

    // ========================================
    // SP8: PRONAT_DIAGNOSTICO_ECAs_CVE
    // ========================================
    /**
     * Obtiene detalle de una ECA específica
     * GET: api/Diagnostico/ECAs/{iCveECA}
     */
    obtenerDiagnosticoECA(iCveECA: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}ECAs/${iCveECA}`);
    }

    // ========================================
    // SP9: PRONAT_DIAGNOSTICO_ECAs_Detalle
    // ========================================
    /**
     * Obtiene productores con problemas de una ECA específica
     * GET: api/Diagnostico/ECAs/{iCveECA}/Productores
     */
    obtenerDiagnosticoECAProductores(iCveECA: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(`${this.urlApi}ECAs/${iCveECA}/Productores`);
    }

    // ========================================
    // UTILIDADES CSV EXPORT
    // ========================================
    /**
     * Exporta datos a CSV
    /**
     * Exporta datos a archivo CSV
     * @param data Array de datos a exportar
     * @param filename Nombre base del archivo
     */
    exportarCSV(data: any[], filename: string): void {
        if (!data || data.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => {
                const value = row[header];
                return typeof value === 'string' && value.includes(',') 
                    ? `"${value}"` 
                    : value;
            }).join(','))
        ].join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    }
}
