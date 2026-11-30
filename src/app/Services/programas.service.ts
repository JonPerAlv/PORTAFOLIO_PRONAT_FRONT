import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ResponseApi } from '../Interfaces/response-api';

@Injectable({
  providedIn: 'root'
})
export class ProgramasService {
  private baseUrl: string = environment.endpoint + 'Programas/';

  constructor(private http: HttpClient) { }

  // ==================== CRUD PROGRAMAS ====================

  PRONAT_LeerProductorProgramasXProductor(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${environment.endpoint}Productores/PRONAT_LeerProductorProgramasXProductor/${iCveProductor}`);
  }

  PRONAT_CrearprogramaXProductor(programa: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_CrearprogramaXProductor`, programa);
  }

  PRONAT_EditarprogramaXProductor(programa: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.baseUrl}PRONAT_EditarProductoProgramaXProductor`, programa);
  }

  PRONAT_Borrarproducto_ProgramaXProductor(programa: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_Borrarproducto_ProgramaXProductor`, programa);
  }

  PRONAT_EditarProductoProgramaXProductor(programa: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.baseUrl}PRONAT_EditarProductoProgramaXProductor`, programa);
  }

  PRONAT_EliminarProgramaXProductor(programa: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.baseUrl}PRONAT_EliminarProgramaXProductor`, programa);
  }
}
