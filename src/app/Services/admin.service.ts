import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

// Interfaces para el módulo de administración
export interface AdminUsuarioDTO {
  iCveUsuario: number;
  cUsuario: string;
  cEmail: string;
  iCveRol: number;
  iCveEntidadFederativa: number;
  iCveEstatus: number;
}

export interface AdminEditarUsuarioDTO {
  iCveUsuario: number;
  cUsuario?: string;
  cEmail?: string;
  iCveRol?: number;
  iCveEntidadFederativa?: number;
  iCveEstatus?: number;
  iCveUsuarioModifica: number;
}

export interface AdminCambiarPasswordDTO {
  iCveUsuario: number;
  cNuevaPassword: string;
  iCveUsuarioAdmin: number;
}

export interface AdminRolDTO {
  iCveRol: number;
  cDescRol: string;
  iCveEstatus: number;
}

export interface AdminPermisoDTO {
  iCveRol: number;
  iCvePagina: number;
  bAcceso: boolean;
  bConsulta: boolean;
  bRegistro: boolean;
  bActualizacion: boolean;
  bObservaciones: boolean;
  bReportes: boolean;
  iCveUsuario: number;
}

export interface AdminConfiguracionDTO {
  cClave: string;
  cValor: string;
  iCveUsuario: number;
}

export interface AdminFiltrosReporteDTO {
  iCveRol?: number;
  iCveEntidadFederativa?: number;
  iCveEstatus?: number;
  dFechaInicio?: Date;
  dFechaFin?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private urlApi: string = environment.endpoint + 'ADMIN/';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  // ========================================
  // GESTIÓN DE USUARIOS
  // ========================================

  /**
   * Crea un nuevo usuario (solo administrador)
   */
  crearUsuario(usuario: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}CrearUsuario`,
      usuario,
      this.httpOptions
    );
  }

  /**
   * Obtiene el detalle completo de un usuario
   */
  obtenerUsuarioDetallado(iCveUsuario: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerUsuarioDetallado/${iCveUsuario}`,
      this.httpOptions
    );
  }

  /**
   * Obtiene el historial de accesos de un usuario
   */
  obtenerHistorialUsuario(iCveUsuario: number, iTop: number = 50): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerHistorialUsuario/${iCveUsuario}/${iTop}`,
      this.httpOptions
    );
  }

  /**
   * Edita un usuario existente
   */
  editarUsuario(usuario: AdminEditarUsuarioDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}EditarUsuario`,
      usuario,
      this.httpOptions
    );
  }

  /**
   * Cambia la contraseña de un usuario (solo admin)
   */
  cambiarPassword(data: AdminCambiarPasswordDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}CambiarPassword`,
      data,
      this.httpOptions
    );
  }

  /**
   * Cambia la contraseña de un usuario (alias para compatibilidad)
   */
  cambiarPasswordAdmin(data: AdminCambiarPasswordDTO): Observable<ResponseApi> {
    return this.cambiarPassword(data);
  }

  /**
   * Cambia el estatus de un usuario
   */
  cambiarEstatusUsuario(iCveUsuario: number, iEstatus: number): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}CambiarEstatusUsuario`,
      { iCveUsuario, iEstatus },
      this.httpOptions
    );
  }

  // ========================================
  // GESTIÓN DE ROLES
  // ========================================

  /**
   * Obtiene todos los roles del sistema
   */
  obtenerRoles(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerRoles`,
      this.httpOptions
    );
  }

  /**
   * Crea un nuevo rol
   */
  crearRol(rol: AdminRolDTO, iCveUsuarioRegistro: number): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}CrearRol`,
      { ...rol, iCveUsuarioRegistro },
      this.httpOptions
    );
  }

  /**
   * Edita un rol existente
   */
  editarRol(rol: AdminRolDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}EditarRol`,
      rol,
      this.httpOptions
    );
  }

  /**
   * Obtiene la matriz de permisos de un rol
   */
  obtenerMatrizPermisos(iCveRol: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerMatrizPermisos/${iCveRol}`,
      this.httpOptions
    );
  }

  /**
   * Obtiene los permisos de un rol (alias para compatibilidad)
   */
  obtenerPermisosPorRol(iCveRol: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerPermisosPorRol/${iCveRol}`,
      this.httpOptions
    );
  }

  /**
   * Actualiza los permisos de un rol para una página específica
   */
  actualizarPermisos(permiso: AdminPermisoDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}ActualizarPermisos`,
      permiso,
      this.httpOptions
    );
  }

  /**
   * Duplica un rol (copia todos sus permisos)
   */
  duplicarRol(iCveRolOrigen: number, iCveRolDestino: number, cDescRolDestino: string, iCveUsuario: number): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}DuplicarRol`,
      { iCveRolOrigen, iCveRolDestino, cDescRolDestino, iCveUsuario },
      this.httpOptions
    );
  }

  // ========================================
  // GESTIÓN DE PÁGINAS
  // ========================================

  /**
   * Lista todas las páginas del sistema
   */
  listarPaginas(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ListarPaginas`,
      this.httpOptions
    );
  }

  /**
   * Crea una nueva página
   */
  crearPagina(pagina: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}CrearPagina`,
      pagina,
      this.httpOptions
    );
  }

  // ========================================
  // AUDITORÍA Y LOGS
  // ========================================

  /**
   * Consulta los logs de auditoría con filtros
   */
  consultarAuditoria(filtros: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}ConsultarAuditoria`,
      filtros,
      this.httpOptions
    );
  }

  /**
   * Registra una operación en el log de auditoría
   */
  registrarAuditoria(log: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}RegistrarAuditoria`,
      log,
      this.httpOptions
    );
  }

  // ========================================
  // REPORTES
  // ========================================

  /**
   * Genera reporte de usuarios del sistema
   */
  reporteUsuarios(filtros: AdminFiltrosReporteDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}ReporteUsuarios`,
      filtros,
      this.httpOptions
    );
  }

  /**
   * Genera reporte de actividad de técnicos
   */
  reporteActividadTecnicos(filtros: AdminFiltrosReporteDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}ReporteActividadTecnicos`,
      filtros,
      this.httpOptions
    );
  }

  /**
   * Genera reporte resumen nacional
   */
  reporteResumenNacional(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ReporteResumenNacional`,
      this.httpOptions
    );
  }

  /**
   * Exporta reporte a Excel
   */
  exportarReporteExcel(tipo: string, filtros: any): Observable<Blob> {
    return this.http.post(
      `${this.urlApi}ExportarReporteExcel`,
      { tipo, filtros },
      {
        responseType: 'blob',
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        })
      }
    );
  }

  // ========================================
  // CONFIGURACIÓN
  // ========================================

  /**
   * Obtiene todas las configuraciones del sistema
   */
  listarConfiguraciones(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ListarConfiguraciones`,
      this.httpOptions
    );
  }

  /**
   * Obtiene una configuración específica por clave
   */
  obtenerConfiguracion(cClave: string): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerConfiguracion/${cClave}`,
      this.httpOptions
    );
  }

  /**
   * Actualiza una configuración
   */
  actualizarConfiguracion(config: AdminConfiguracionDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}ActualizarConfiguracion`,
      config,
      this.httpOptions
    );
  }

  // ========================================
  // MANTENIMIENTO
  // ========================================

  /**
   * Verifica el estado de SQL Server
   */
  verificarEstadoSQL(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}VerificarEstadoSQL`,
      this.httpOptions
    );
  }

  /**
   * Obtiene estadísticas de tablas de la base de datos
   */
  obtenerEstadisticasBD(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}ObtenerEstadisticasBD`,
      this.httpOptions
    );
  }

  /**
   * Limpia logs antiguos
   */
  limpiarLogs(iDiasAntiguedad: number = 180): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}LimpiarLogs`,
      { iDiasAntiguedad },
      this.httpOptions
    );
  }
}
