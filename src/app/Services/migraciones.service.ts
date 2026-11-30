import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

// ========== INTERFACES PARA MIGRACIONES Y DIAGNÓSTICO ==========

export interface DiagnosticoProductorRelacionDTO {
  iCveProductor: number;
  NombreProductor?: string;
  CURPProductor?: string;
  iCveTecnico?: number;
  NombreTecnico?: string;
  EstatusTecnico?: number;
  TecnicoActivo: boolean;
  iCveECA?: number;
  ClaveECA?: string;
  EstatusECA?: number;
  TecnicoECA?: number;
  NombreTecnicoECA?: string;
  TipoProblema: number;
  DescripcionProblema?: string;
  Prioridad: number;
  Estado?: string;
  Municipio?: string;
  TotalRecords: number;
}

export interface DiagnosticoProductorKPIsDTO {
  ProductoresSinTecnico: number;
  ProductoresSinECA: number;
  ProductoresConTecnicoInactivo: number;
  ProductoresECASinTecnico: number;
  ProductoresDesvinculados: number;
  TotalProductoresActivos: number;
}

export interface DiagnosticoProductorRequestDTO {
  iCveEntidadFederativa?: number;
  iTipoProblema?: number;
  cFiltroProductor?: string;
  cFiltroTecnico?: string;
  cFiltroECA?: string;
  iStartRow: number;
  iPageSize: number;
  cCampoOrden?: string;
  bOrdenAscendente: boolean;
}

export interface ValidacionBajaTecnicoDTO {
  iCveTecnico: number;
  NombreTecnico?: string;
  TotalECAs: number;
  TotalProductores: number;
  ProductoresConECA: number;
  ProductoresSinECA: number;
  PuedeDarseDeBaja: boolean;
}

export interface TecnicoActivoDTO {
  iCveTecnico: number;
  NombreCompleto?: string;
  cCURP?: string;
  Entidad?: string;
  TotalECAs: number;
  TotalProductores: number;
}

export interface ECADelTecnicoDTO {
  iCveECA: number;
  cClaveECA?: string;
  cNombreECA?: string;
  TotalProductores: number;
  cNombreCultivo?: string;
}

export interface ProductorSinECADTO {
  iCveProductor: number;
  NombreProductor?: string;
  cCURP?: string;
  cNombreEntidad?: string;
  cNombreMunicipio?: string;
  cNombreCultivo?: string;
  dFechaCreacion?: Date;
  TotalRecords: number;
}

export interface ResultadoMigracionDTO {
  Exitoso: boolean;
  ProductoresMigrados?: number;
  Mensaje?: string;
}

export interface ResultadoBajaECADTO {
  Exitoso: boolean;
  ProductoresAfectados: number;
  Mensaje?: string;
}

export interface ValidacionBajaProductorDTO {
  iCveProductor: number;
  NombreProductor?: string;
  cCURP?: string;
  iCveEstatusOperacion: number;
  iCveTecnico?: number;
  NombreTecnico?: string;
  iCveECA?: number;
  cClaveECA?: string;
  cNombreECA?: string;
  TieneRelacionTecnico: boolean;
  TieneRelacionECA: boolean;
  TieneRelacionesActivas: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class MigracionesService {
  private baseUrl: string = environment.endpoint + 'Migraciones/';

  constructor(private http: HttpClient) { }

  // ==================== DIAGNÓSTICO ====================

  /**
   * Obtiene lista paginada de productores con problemas de relaciones
   */
  DiagnosticoProductores(request: DiagnosticoProductorRequestDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}DiagnosticoProductores`, request);
  }

  /**
   * Obtiene KPIs de problemas en productores
   */
  DiagnosticoKPIs(iCveEntidadFederativa?: number): Observable<ResponseApi> {
    let params = new HttpParams();
    if (iCveEntidadFederativa !== undefined && iCveEntidadFederativa !== null) {
      params = params.set('iCveEntidadFederativa', iCveEntidadFederativa.toString());
    }
    return this.http.get<ResponseApi>(`${this.baseUrl}DiagnosticoKPIs`, { params });
  }

  // ==================== VALIDACIÓN Y BAJA DE TÉCNICO ====================

  /**
   * Valida si un técnico puede darse de baja
   */
  ValidarBajaTecnico(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}ValidarBajaTecnico/${iCveTecnico}`);
  }

  /**
   * Da de baja a un técnico
   */
  DarDeBajaTecnico(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}DarDeBajaTecnico`, request);
  }

  // ==================== MIGRACIONES ====================

  /**
   * Migra una ECA completa con todos sus productores a otro técnico
   */
  MigrarECA(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}MigrarECA`, request);
  }

  /**
   * Migra un productor individual a otro técnico y ECA
   */
  MigrarProductor(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}MigrarProductor`, request);
  }

  /**
   * Migra masivamente todos los productores sin ECA de un técnico a una ECA específica
   */
  MigrarProductoresSinECA(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}MigrarProductoresSinECA`, request);
  }

  // ==================== UTILIDADES ====================

  /**
   * Lista técnicos activos disponibles para migración
   */
  ListarTecnicosActivos(iCveEntidadFederativa?: number, cFiltroNombre?: string): Observable<ResponseApi> {
    let params = new HttpParams();
    if (iCveEntidadFederativa !== undefined && iCveEntidadFederativa !== null) {
      params = params.set('iCveEntidadFederativa', iCveEntidadFederativa.toString());
    }
    if (cFiltroNombre) {
      params = params.set('cFiltroNombre', cFiltroNombre);
    }
    return this.http.get<ResponseApi>(`${this.baseUrl}ListarTecnicosActivos`, { params });
  }

  /**
   * Lista ECAs de un técnico específico
   */
  ListarECAsDelTecnico(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}ListarECAsDelTecnico/${iCveTecnico}`);
  }

  /**
   * Obtiene productores sin ECA de un técnico (estado LIMBO)
   */
  ProductoresSinECA(iCveTecnico: number, iStartRow: number = 0, iPageSize: number = 50): Observable<ResponseApi> {
    const params = new HttpParams()
      .set('iStartRow', iStartRow.toString())
      .set('iPageSize', iPageSize.toString());
    return this.http.get<ResponseApi>(`${this.baseUrl}ProductoresSinECA/${iCveTecnico}`, { params });
  }

  /**
   * Obtiene detalles completos de una ECA
   */
  DetalleECA(iCveECA: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}DetalleECA/${iCveECA}`);
  }

  // ==================== BITÁCORA ====================

  /**
   * Consulta bitácora de migraciones con filtros y paginación
   */
  ConsultarBitacora(
    iCveTecnico?: number,
    cTipoMigracion?: string,
    dFechaInicio?: string,
    dFechaFin?: string,
    iStartRow: number = 0,
    iPageSize: number = 50
  ): Observable<ResponseApi> {
    let params = new HttpParams()
      .set('iStartRow', iStartRow.toString())
      .set('iPageSize', iPageSize.toString());
    
    if (iCveTecnico !== undefined && iCveTecnico !== null) {
      params = params.set('iCveTecnico', iCveTecnico.toString());
    }
    if (cTipoMigracion) {
      params = params.set('cTipoMigracion', cTipoMigracion);
    }
    if (dFechaInicio) {
      params = params.set('dFechaInicio', dFechaInicio);
    }
    if (dFechaFin) {
      params = params.set('dFechaFin', dFechaFin);
    }

    return this.http.get<ResponseApi>(`${this.baseUrl}ConsultarBitacora`, { params });
  }

  // ==================== CORRECCIONES RÁPIDAS ====================

  /**
   * Corrige productor sin técnico asignándolo automáticamente
   */
  CorregirProductorSinTecnico(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}CorregirProductorSinTecnico`, request);
  }

  /**
   * Corrige productor desvinculado asignándolo al técnico de su ECA
   */
  CorregirProductorDesvinculado(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}CorregirProductorDesvinculado`, request);
  }

  /**
   * Valida y da de baja una ECA (con opción de dar de baja o migrar productores)
   */
  ValidarYDarDeBajaECA(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}ValidarYDarDeBajaECA`, request);
  }

  /**
   * Valida productor antes de dar de baja
   */
  ValidarBajaProductor(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}ValidarBajaProductor/${iCveProductor}`);
  }

  /**
   * Da de baja productor y limpia todas sus relaciones
   */
  DarDeBajaProductor(request: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}DarDeBajaProductor`, request);
  }
}
