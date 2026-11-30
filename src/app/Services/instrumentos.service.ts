import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from 'src/environments/environment';
import { ResponseApi } from "../Interfaces/response-api";
import { Observable } from "rxjs";
import { IInstrumentoMaizDTO } from "../Interfaces/instrumento-maiz-dto";
import { InstrumentoLecheDTO } from "../Interfaces/instrumento-leche-dto";
import { IInstrumentoFrijolDTO } from "../Interfaces/instrumento-frijol-dto";
import { IInstrumentoMielDTO } from "../Interfaces/instrumento-miel-dto";
import { InstrumentoMielApisDTO, InstrumentoMielMeliponinasDTO } from "../Interfaces/instrumento-miel-apis-dto";

// ========== NUEVAS INTERFACES PARA GESTIÓN DE INSTRUMENTOS ==========

export interface CrearInstrumentoProgramacionDTO {
    iCveCultivoSistema: number;
    iAnio: number;
    iMes: number;
    bActivo: boolean;
    iCveUsuarioRegistro: number;
    iLimiteAsignaciones?: number | null;
    dFechaLimiteCaptura?: string | null;
}

export interface ActualizarEstadoInstrumentoDTO {
    iCveInstrumentoProgramacion: number;
    bActivo: boolean;
    iCveUsuarioActualizacion: number;
}

export interface InstrumentoProgramacionListaDTO {
    iCveInstrumentoProgramacion: number;
    iCveCultivoSistema: number;
    cDescCultivoSistema?: string;
    cDescCategoriaCultivo?: string;
    iAnio: number;
    iMes: number;
    bActivo: boolean;
    dFechaRegistro: Date;
    dFechaUltimaActualizacion?: Date;
    cUsuarioRegistro?: string;
    cUsuarioUltimaActualizacion?: string;
    iTotalAsignaciones: number;
    // Límites y fecha límite (opcional)
    iLimiteAsignaciones?: number | null;
    dFechaLimiteCaptura?: string | null;
    // Contadores por estatus
    iContadorInicial: number;
    iContadorEnProceso: number;
    iContadorConcluido: number;
    iContadorCancelado: number;
}

export interface InstrumentoAsignacionDetalleDTO {
    iCveInstrumentoAsignacion: number;
    iCveProductor: number;
    cNombreProductor?: string;
    cCURPProductor?: string;
    iCveInstrumentoProgramacion: number;
    iIdInstrumento: number;
    iCveTecnicoSnapshot: number;
    cNombreTecnico?: string;
    cCURPTecnico?: string;
    iCveEcaSnapshot: number;
    cNombreECA?: string;
    cCveECA_SADER?: string;
    iCvePredioSnapshot: number;
    cLocalidad_Comunidad?: string;
    fSuperficie?: number;
    cEstado?: string;
    cMunicipio?: string;
    iCveCatEstatusAsignacion: number;
    cDescEstatusAsignacion?: string;
    dFechaRegistro: Date;
    dFechaUltimaActualizacion?: Date;
    cCultivoProductor?: string;
    iCveCultivoSistema: number;
    cDescCultivoSistema?: string;
    cDescCategoriaCultivo?: string;
    iAnio: number;
    iMes: number;
}

export interface InstrumentoAsignadoDTO {
    iCveInstrumentoAsignacion: number;
    iCveProductor: number;
    cNombreCompleto?: string;
    cCURP?: string;
    iCveInstrumentoProgramacion: number;
    iCveCultivoSistema: number;
    cDescCultivoSistema?: string;
    cDescCategoriaCultivo?: string;
    iAnio: number;
    iMes: number;
    iIdInstrumento: number;
    iCveTecnicoSnapshot: number;
    cNombreTecnico?: string;
    iCveEcaSnapshot: number;
    cNombreECA?: string;
    iCvePredioSnapshot: number;
    cLocalidad_Comunidad?: string;
    fSuperficie?: number;
    iNumColmenas?: number;
    iNumeroCabezasGanado?: number;
    bActivo: boolean;
    dFechaRegistro: Date;
    dFechaUltimaActualizacion?: Date;
}

export interface FiltroInstrumentosAsignadosDTO {
    iCveProductor?: number;
    iCveTecnico?: number;
    iCveEca?: number;
    bSoloActivos: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class InstrumentosService {

    private urlApi: string = environment.endpoint + 'Instrumentos/';
    private httpOptions = {
        headers: new HttpHeaders({
            'Content-Type': 'application/json'
        })
    };

    constructor(private http: HttpClient) { }

    ActualizarInstrumentoMaiz(instrumentoMaiz: IInstrumentoMaizDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}ActualizarInstrumentoMaiz/${iCveInstrumentoAsignacion}`, instrumentoMaiz, this.httpOptions
        );
    }

    Leer_InstrumentoMaiz(iIdIntrumentoMaiz: number, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(
            `${this.urlApi}Leer_InstrumentoMaiz/${iIdIntrumentoMaiz}/asignacion/${iCveInstrumentoAsignacion}`
        );
    }

    Leer_InstrumentoLeche(iIdIntrumentoLeche: number, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(
            `${this.urlApi}Leer_InstrumentoLeche/${iIdIntrumentoLeche}/asignacion/${iCveInstrumentoAsignacion}`
        );
    }

    ActualizarInstrumentoLeche(instrumentoLeche: InstrumentoLecheDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}ActualizarInstrumentoLeche/${iCveInstrumentoAsignacion}`, instrumentoLeche, this.httpOptions
        );
    }

    Leer_InstrumentoFrijol(iIdIntrumentoFrijol: number, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(
            `${this.urlApi}Leer_InstrumentoFrijol/${iIdIntrumentoFrijol}/asignacion/${iCveInstrumentoAsignacion}`
        );
    }

    ActualizarInstrumentoFrijol(instrumentoFrijol: IInstrumentoFrijolDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}ActualizarInstrumentoFrijol/${iCveInstrumentoAsignacion}`, instrumentoFrijol, this.httpOptions
        );
    }

    Leer_InstrumentoMiel(iIdIntrumentoMiel: number, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(
            `${this.urlApi}Leer_InstrumentoMiel/${iIdIntrumentoMiel}/asignacion/${iCveInstrumentoAsignacion}`
        );
    }

    Leer_InstrumentoMielMeliponina(iIdIntrumentoMiel: number, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(
            `${this.urlApi}Leer_InstrumentoMielMeliponina/${iIdIntrumentoMiel}/asignacion/${iCveInstrumentoAsignacion}`
        );
    }

    // ==================== DATOS GENERALES ====================

    PRONAT_DatosGeneralesInstrumento(iCveTecnico: number, iCveProductor: number, iCveEca: number, iCvePredio: number): Observable<ResponseApi> {
        return this.http.get<ResponseApi>(
            `${this.urlApi}PRONAT_DatosGeneralesInstrumento/tecnico/${iCveTecnico}/productor/${iCveProductor}/eca/${iCveEca}/predio/${iCvePredio}`
        );
    }

    ActualizarInstrumentoMiel(instrumentoMiel: InstrumentoMielApisDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}ActualizarInstrumentoMielApis/${iCveInstrumentoAsignacion}`, instrumentoMiel, this.httpOptions
        );
    }

    ActualizarInstrumentoMielMeliponina(instrumentoMiel: InstrumentoMielMeliponinasDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}ActualizarInstrumentoMielMeliponina/${iCveInstrumentoAsignacion}`, instrumentoMiel, this.httpOptions
        );
    }

    // ==================== GESTIÓN DE INSTRUMENTOS DE PROGRAMACIÓN ====================

    /**
     * Crear un nuevo instrumento de programación
     * @param datos Datos del instrumento a crear
     * @returns ID del instrumento creado
     */
    CrearInstrumentoProgramacion(datos: CrearInstrumentoProgramacionDTO): Observable<ResponseApi> {
        return this.http.post<ResponseApi>(
            `${this.urlApi}CrearInstrumentoProgramacion`,
            datos,
            this.httpOptions
        );
    }

    /**
     * Actualiza una programación existente
     */
    ActualizarInstrumentoProgramacion(datos: any): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(
            `${this.urlApi}ActualizarInstrumentoProgramacion`,
            datos,
            this.httpOptions
        );
    }

    /**
     * Actualizar estado (activo/inactivo) de un instrumento
     * @param datos Datos de actualización
     * @returns Confirmación de actualización
     */
    ActualizarEstadoInstrumento(datos: ActualizarEstadoInstrumentoDTO): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(
            `${this.urlApi}ActualizarEstadoInstrumento`,
            datos,
            this.httpOptions
        );
    }

    /**
     * Listar instrumentos de programación con filtros
     * @param iCveCultivoSistema Filtro por cultivo (opcional)
     * @param iAnio Filtro por año (opcional)
     * @param bSoloActivos Filtrar solo activos (default: true)
     * @returns Lista de instrumentos
     */
    ListarInstrumentosProgramacion(
        iCveCultivoSistema?: number,
        iAnio?: number,
        bSoloActivos: boolean = true
    ): Observable<ResponseApi> {
        let params = new HttpParams();

        if (iCveCultivoSistema !== undefined && iCveCultivoSistema !== null) {
            params = params.set('iCveCultivoSistema', iCveCultivoSistema.toString());
        }
        if (iAnio !== undefined && iAnio !== null) {
            params = params.set('iAnio', iAnio.toString());
        }
        params = params.set('bSoloActivos', bSoloActivos.toString());

        return this.http.get<ResponseApi>(
            `${this.urlApi}ListarInstrumentosProgramacion`,
            { params }
        );
    }

    /**
     * Consultar instrumentos asignados con filtros
     * @param filtros Filtros de búsqueda
     * @returns Lista de instrumentos asignados
     */
    ConsultarInstrumentosAsignados(filtros: FiltroInstrumentosAsignadosDTO): Observable<ResponseApi> {
        return this.http.post<ResponseApi>(
            `${this.urlApi}ConsultarInstrumentosAsignados`,
            filtros,
            this.httpOptions
        );
    }

    /**
     * Obtener detalle de asignaciones para un instrumento de programación
     * @param iCveInstrumentoProgramacion ID del instrumento de programación
     * @param iCveCatEstatusAsignacion Filtro opcional por estatus (1=Inicial, 2=En Proceso, 3=Concluido, 4=Cancelado)
     * @returns Lista detallada de asignaciones
     */
    ObtenerDetalleAsignacionesInstrumento(
        iCveInstrumentoProgramacion: number,
        iCveCatEstatusAsignacion?: number
    ): Observable<ResponseApi> {
        let params = new HttpParams()
            .set('iCveInstrumentoProgramacion', iCveInstrumentoProgramacion.toString());

        if (iCveCatEstatusAsignacion !== undefined && iCveCatEstatusAsignacion !== null) {
            params = params.set('iCveCatEstatusAsignacion', iCveCatEstatusAsignacion.toString());
        }

        return this.http.get<ResponseApi>(
            `${this.urlApi}ObtenerDetalleAsignacionesInstrumento`,
            { params }
        );
    }

    // ==================== GESTIÓN DE ASIGNACIONES DE INSTRUMENTOS ====================

    /**
     * Validar si un instrumento tiene datos en tablas hijas
     * @param datos Datos del instrumento a validar
     * @returns Información sobre si tiene hijos y cuántos
     */
    ValidarInstrumentoTieneHijos(datos: {
        iIdInstrumento: number,
        iCveCultivoSistema: number,
        iCveInstrumentoAsignacion: number
    }): Observable<ResponseApi> {
        return this.http.post<ResponseApi>(
            `${this.urlApi}ValidarInstrumentoTieneHijos`,
            datos,
            this.httpOptions
        );
    }

    /**
     * Eliminar un instrumento físicamente
     * @param datos Datos del instrumento a eliminar
     * @returns Confirmación de eliminación
     */
    EliminarInstrumentoFisico(datos: {
        iIdInstrumento: number,
        iCveInstrumentoAsignacion: number,
        iCveCultivoSistema: number,
        iCveUsuarioUltimaActualizacion: number,
        forzarEliminacion: boolean
    }): Observable<ResponseApi> {
        return this.http.request<ResponseApi>('delete', `${this.urlApi}EliminarInstrumentoFisico`, {
            body: datos,
            headers: this.httpOptions.headers
        });
    }

    /**
     * Cancelar un instrumento (cambiar estatus sin eliminar)
     * @param datos Datos del instrumento a cancelar
     * @returns Confirmación de cancelación
     */
    CancelarInstrumento(datos: {
        iCveInstrumentoAsignacion: number,
        iCveUsuarioUltimaActualizacion: number,
        motivoCancelacion: string
    }): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(
            `${this.urlApi}CancelarInstrumento`,
            datos,
            this.httpOptions
        );
    }

    /**
     * Marcar una asignación de instrumento como COMPLETADO (estatus = 3)
     * @param iCveInstrumentoAsignacion ID de la asignación
     */
    CompletarInstrumentoAsignacionMaiz(instrumentoMaiz: IInstrumentoMaizDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}CompletarInstrumentoMaiz/${iCveInstrumentoAsignacion}`, instrumentoMaiz, this.httpOptions);
    }

    CompletarInstrumentoAsignacionFrijol(instrumentoFrijol: IInstrumentoFrijolDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}CompletarInstrumentoFrijol/${iCveInstrumentoAsignacion}`, instrumentoFrijol, this.httpOptions);
    }

    CompletarInstrumentoAsignacionLeche(instrumentoLeche: InstrumentoLecheDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}CompletarInstrumentoLeche/${iCveInstrumentoAsignacion}`, instrumentoLeche, this.httpOptions);
    }

    CompletarInstrumentoAsignacionMielApi(instrumentoMielApi: InstrumentoMielApisDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}CompletarInstrumentoMielApi/${iCveInstrumentoAsignacion}`, instrumentoMielApi, this.httpOptions);
    }

    CompletarInstrumentoAsignacionMielMeliponina(instrumentoMielMeliponina: InstrumentoMielMeliponinasDTO, iCveInstrumentoAsignacion: number): Observable<ResponseApi> {
        return this.http.put<ResponseApi>(`${this.urlApi}CompletarInstrumentoMielMeliponina/${iCveInstrumentoAsignacion}`, instrumentoMielMeliponina, this.httpOptions);
    }
}