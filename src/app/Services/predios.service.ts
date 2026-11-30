import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

@Injectable({
  providedIn: 'root'
})
export class PrediosService {
  private baseUrl: string = environment.endpoint + 'Predios/';

  constructor(private http: HttpClient) { }

  // ==================== CRUD PREDIOS ====================

  PRONAT_CrearPredioXProductor(predio: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_CrearPredioXProductor`, predio);
  }

  PRONAT_EditarPredioXProductor(predio: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.baseUrl}PRONAT_EditarPredioXProductor`, predio);
  }

  PRONAT_LeerPredioActivoXProductor(data: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_LeerPredioActivoXProductor`, data);
  }

  PRONAT_EliminarPredioXProductor(predio: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_EliminarPredioXProductor`, predio);
  }
}
