import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

@Injectable({
  providedIn: 'root'
})
export class ProductoresService {
  private baseUrl: string = environment.endpoint + 'Productores/';

  constructor(private http: HttpClient) { }

  // ==================== CRUD BÁSICO ====================

  Leer_V_DatosProductor(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}Leer_V_DatosProductor/${iCveProductor}`);
  }

  PRONAT_ADD_V_DatosProductor(productor: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_ADD_V_DatosProductor`, productor);
  }

  PRONAT_Editar_V_DatosProductor(productor: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.baseUrl}PRONAT_Editar_V_DatosProductor`, productor);
  }

  // ==================== VERIFICACIÓN ====================

  PRONAT_VerificarProductor(productor: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_VerificarProductor`, productor);
  }

  PRONAT_Leer_VerificarProductor(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_Leer_VerificarProductor/${iCveProductor}`);
  }

  // ==================== ASIGNACIÓN A TÉCNICOS ====================

  PRONAT_AsignarProductorATecnico(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_AsignarProductorATecnico`, item);
  }

  PRONAT_DesasignarProductorATecnico(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_DesasignarProductorATecnico`, item);
  }

  PRONAT_LeerProductoresAsignadosATecnico(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductoresAsignadosATecnico`, item);
  }

  PRONAT_LeerProductoresNOAsignadosATecnico(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductoresNOAsignadosATecnico`, item);
  }

  // ==================== ASIGNACIÓN DE INSTRUMENTOS ====================

  PRONAT_AsignarProductorInstrumento(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_AsignarProductorInstrumento`, item);
  }

  PRONAT_QuitarAsignacionProductorInstrumento(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_QuitarAsignacionProductorInstrumento`, item);
  }

  // ==================== RELACIONES CON ECAS ====================

  PRONAT_AgregarRelacionECA_Productor(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_AgregarRelacionECA_Productor`, item);
  }

  PRONAT_EliminarRelacionECAxPRODUCTOR(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_EliminarRelacionECAxPRODUCTOR`, item);
  }

  PRONAT_LeerProductoresXECA(iCveECA: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductoresXECA/${iCveECA}`);
  }

  PRONAT_LeerProductoresSinECA(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductoresSinECA/${iCveTecnico}`);
  }

  // ==================== TRANSICIONES ====================

  PRONAT_CrearTransicionXProductor(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_CrearTransicionXProductor`, item);
  }

  PRONAT_EditarTransicionXProductor(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.baseUrl}PRONAT_EditarTransicionXProductor`, item);
  }

  PRONAT_LeerTransicionActivoXProductor(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_LeerTransicionActivoXProductor`, item);
  }

  PRONAT_EliminarTransicionXProductor(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_EliminarTransicionXProductor`, item);
  }

  // ==================== PROGRAMAS ====================

  PRONAT_LeerProductorProgramasXProductor(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.baseUrl}PRONAT_LeerProductorProgramasXProductor/${iCveProductor}`);
  }

  // ==================== ECAS ====================

  Leer_Lista_PRONAT_ECASxPRODUCTOR(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${environment.endpoint}ECAS/Leer_Lista_PRONAT_ECASxPRODUCTOR/${iCveProductor}`);
  }

  // ==================== ✅ NUEVOS MÉTODOS ====================

  PRONAT_ValidarTecnicoConDatos(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${environment.endpoint}PRONAT/PRONAT_ValidarTecnicoConDatos/${iCveTecnico}`);
  }

  PRONAT_ReactivarAsignacionInstrumento(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${environment.endpoint}Productores/PRONAT_ReactivarAsignacionInstrumento`, item);
  }

  PRONAT_EliminarFisicoAsignacionInstrumento(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${environment.endpoint}Productores/PRONAT_EliminarFisicoAsignacionInstrumento`, item);
  }
}
