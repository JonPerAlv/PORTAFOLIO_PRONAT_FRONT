import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseApi } from '../Interfaces/response-api';

import { environment } from 'src/environments/environment';
import { VDatosECADTO } from '../Interfaces/v-datos-eca-dto';

@Injectable({
  providedIn: 'root'
})
export class ECASService {

  private urlApi: string = environment.endpoint + 'ECAS/';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

        PRONAT_ObteneDetallesECA(item: VDatosECADTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObteneDetallesECA`,
      item,
      this.httpOptions
    );
  }

  Leer_Lista_PRONAT_ECASxTECNICO(iCveTecnico: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.urlApi}Leer_Lista_PRONAT_ECASxTECNICO/${iCveTecnico}`);
  }

  Leer_Lista_PRONAT_ECASxPRODUCTOR(iCveProductor: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.urlApi}Leer_Lista_PRONAT_ECASxPRODUCTOR/${iCveProductor}`);
  }

  Leer_Lista_PRONAT_ECASxCVESADER(cCveECA_SADER: string): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.urlApi}Leer_Lista_PRONAT_ECASxCVESADER/${encodeURIComponent(cCveECA_SADER)}`);
  }

  // ==================== RELACIONES ====================

  PRONAT_AgregarRelacionECA(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_AgregarRelacionECA`,
      item,
      this.httpOptions
    );
  }

  PRONAT_EliminarRelacionECA(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_EliminarRelacionECA`,
      item,
      this.httpOptions
    );
  }

  PRONAT_EliminarRelacionECAxPRODUCTOR(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_EliminarRelacionECAxPRODUCTOR`,
      item,
      this.httpOptions
    );
  }

  // ==================== CRUD ====================

  PRONAT_CrearECA(item: VDatosECADTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_CrearECA`,
      item,
      this.httpOptions
    );
  }

  PRONAT_EditarECA(item: VDatosECADTO): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_EditarECA`,
      item,
      this.httpOptions
    );
  }

  PRONAT_EliminarECA(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_EliminarECA`,
      item,
      this.httpOptions
    );
  }

  PRONAT_ReasignarEcas(cambio: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ReasignarEcas`,
      cambio,
      this.httpOptions
    );
  }

  Leer_Lista_PRONAT_ECAS_Disponibles(filtro: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_ECAS_Disponibles`,
      filtro,
      this.httpOptions
    );
  }
}
