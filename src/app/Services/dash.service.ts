import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PRONATCatCargoTecnicoDTO } from '../Interfaces/pronat-cat-cargo-tecnico-dto';
import { ResponseApi } from '../Interfaces/response-api';
import { DASHFiltrosDTO } from '../Interfaces/dash-filtros-dto';
import { PRONATDASHFiltroCuadranteDTO } from '../Interfaces/pronat-dash-filtro-cuadrante-dto';
import { VDatosECADTO } from '../Interfaces/v-datos-eca-dto';

@Injectable({
  providedIn: 'root'
})
export class DASHService {

  private urlApi: string = environment.endpoint + 'DASH/';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  // CatCargoTecnico Endpoints

  PRONAT_DASH_DetalleCultivos(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_DASH_DetalleCultivos`,
      item,
      this.httpOptions
    );
  }

  PRONAT_DASH_ObtenTotales(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_DASH_ObtenTotales`,
      item,
      this.httpOptions
    );
  }
  PRONAT_GetProductoresInAreaPorSexo(item: PRONATDASHFiltroCuadranteDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_GetProductoresInAreaPorSexo`,
      item,
      this.httpOptions
    );
  }


  PRONAT_DASH_GetECAsInArea(item: PRONATDASHFiltroCuadranteDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_DASH_GetECAsInArea`,
      item,
      this.httpOptions
    );
  }



    PRONAT_ObtenerConteosPorEntidadActivos(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObtenerConteosPorEntidadActivos`,
      item,
      this.httpOptions
    );
  }

    PRONAT_ObtenerTopCultivosPorEntidadActivos(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObtenerTopCultivosPorEntidadActivos`,
      item,
      this.httpOptions
    );

    
  }
 


    PRONAT_ObtenerConteosEntidadCultivoActivos(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.urlApi}PRONAT_ObtenerConteosEntidadCultivoActivos`);
  }

      PRONAT_ObteneTecnicosActivos(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObteneTecnicosActivos`,
      item,
      this.httpOptions
    );

    
  }

      PRONAT_ObteneECASActivos(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObteneECASActivos`,
      item,
      this.httpOptions
    );

    
  }

        PRONAT_ObteneProductoresActivos(item: DASHFiltrosDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ObteneProductoresActivos`,
      item,
      this.httpOptions
    );
  }

  // ==================== CONTEOS ====================

  PRONAT_ConteoDashInicio(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_ConteoDashInicio`,
      item,
      this.httpOptions
    );
  }
}