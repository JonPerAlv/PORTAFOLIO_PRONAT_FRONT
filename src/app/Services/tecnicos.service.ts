import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

@Injectable({
  providedIn: 'root'
})
export class TecnicosService {
  private baseUrl: string = environment.endpoint + 'Tecnicos/';

  constructor(private http: HttpClient) { }

  // ==================== CRUD BÁSICO ====================

  Leer_V_DatosTecnico(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}Leer_V_DatosTecnico/${iCveTecnico}`);
  }

  PRONAT_Leer_Lista_V_DatosTecnico(filtros: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_Leer_Lista_V_DatosTecnico`, filtros);
  }

  PRONAT_Leer_Lista_V_DatosTecnico_Conteos(filtros: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_Leer_Lista_V_DatosTecnico_Conteos`, filtros);
  }

  PRONAT_ADD_V_DatosTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ADD_V_DatosTecnico`, tecnico);
  }

  PRONAT_Editar_V_DatosTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.baseUrl}PRONAT_Editar_V_DatosTecnico`, tecnico);
  }

  PRONAT_ADD_List_DatosTecnico(tecnicos: any[]): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ADD_List_DatosTecnico`, tecnicos);
  }

  // ==================== VALIDACIÓN Y ESTATUS ====================

  PRONAT_ValidarTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ValidarTecnico`, tecnico);
  }

  PRONAT_Actualizar_EstatusTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_Actualizar_EstatusTecnico`, tecnico);
  }

  PRONAT_DarDeBajaTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_DarDeBajaTecnico`, tecnico);
  }

  PRONAT_ReincorporarTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ReincorporarTecnico`, tecnico);
  }

  // ==================== PRODUCTORES ====================

  PRONAT_ConteoProductoresXTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ConteoProductoresXTecnico`, tecnico);
  }

  PRONAT_LeerProductoresXTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductoresXTecnico`, tecnico);
  }

  PRONAT_LeerProductoresXTecnicoXAsignacion(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductoresXTecnicoXAsignacion`, tecnico);
  }

  // ==================== REASIGNACIONES ====================

  PRONAT_ReasignarProductores(cambio: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ReasignarProductores`, cambio);
  }

  PRONAT_ReasignarTodoTecnico(cambio: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ReasignarTodoTecnico`, cambio);
  }

  // ==================== DASHBOARD ====================

  PRONAT_Tecnico_DASH_Asignacion(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_Tecnico_DASH_Asignacion/${iCveTecnico}`);
  }

  PRONAT_Tecnico_DASH_Overview(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_Tecnico_DASH_Overview/${iCveTecnico}`);
  }

  // ==================== MAPEO Y UBICACIÓN ====================

  PRONAT_VisorDireccionTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_VisorDireccionTecnico`, tecnico);
  }

  PRONAT_MapeoPredioProductoresXTecnico(tecnico: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_MapeoPredioProductoresXTecnico`, tecnico);
  }

  // ==================== CULTIVOS SECUNDARIOS ====================

  PRONAT_InsertTecnicoCultivoSecundario(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_InsertTecnicoCultivoSecundario`, data);
  }

  PRONAT_GetTecnicoCultivosSecundarios(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_GetTecnicoCultivosSecundarios/${iCveTecnico}`);
  }

  PRONAT_UpdateTecnicoCultivoSecundario(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_UpdateTecnicoCultivoSecundario`, data);
  }

  PRONAT_DeleteTecnicoCultivoSecundario(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_DeleteTecnicoCultivoSecundario`, data);
  }

  // ==================== ENTIDADES/MUNICIPIOS SECUNDARIOS ====================

  PRONAT_InsertTecnicoEntidadMunicipioSecundario(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_InsertTecnicoEntidadMunicipioSecundario`, data);
  }

  PRONAT_GetTecnicoEntidadesMunicipiosSecundarios(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_GetTecnicoEntidadesMunicipiosSecundarios/${iCveTecnico}`);
  }

  PRONAT_UpdateTecnicoEntidadMunicipioSecundario(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_UpdateTecnicoEntidadMunicipioSecundario`, data);
  }

  PRONAT_DeleteTecnicoEntidadMunicipioSecundario(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_DeleteTecnicoEntidadMunicipioSecundario`, data);
  }

  // ==================== ECAS ====================
  
  PRONAT_ReasignarEcas(cambio: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl.replace('Tecnicos/', 'ECAS/')}PRONAT_ReasignarEcas`, cambio);
  }
}
