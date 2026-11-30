import { Injectable } from '@angular/core';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseApi } from '../Interfaces/response-api';
import { CatEntidadFederativaDTO } from '../Interfaces/cat-entidad-federativa-dto';
import { environment } from 'src/environments/environment';
import { CatMunicipioDTO } from '../Interfaces/cat-municipio-dto';

const httpOption = {
  headers: new HttpHeaders({
    'Contend-Type': 'application/json',
  }),
};
@Injectable({
  providedIn: 'root',
})
export class UnidadesService {


  private urlApi: string = environment.endpoint + 'Unidades/';

  constructor(private http: HttpClient) {}

  Leer_CatEntidadFederativa(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.urlApi}Leer_CatEntidadFederativa`);
  }

  Leer_CatMunicipios(iCveEntidadFederativa: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_CatMunicipios/${iCveEntidadFederativa}`
    );
  }


  RegistroCatEntidadFederativa(request: CatEntidadFederativaDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}RegistroCatEntidadFederativa`,
      request,
      httpOption
    );
  }

  Editar_CatEntidadFederativa(
    request: CatEntidadFederativaDTO
  ): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}Editar_CatEntidadFederativa`,
      request,
      httpOption
    );
  }

  Registro_CatMunicipio(request: CatMunicipioDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}Registro_CatMunicipio`,
      request,
      httpOption
    );
  }

  Editar_CatMunicipio(request: CatMunicipioDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}Editar_CatMunicipio`,
      request,
      httpOption
    );
  }

  // ==================== UBICACIÓN ====================

  PRONAT_ObtenerEntidadXUbicacion(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObtenerEntidadXUbicacion`,
      item,
      httpOption
    );
  }
}
