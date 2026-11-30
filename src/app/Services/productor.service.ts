import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseApi } from '../Interfaces/response-api';

import { environment } from 'src/environments/environment';
import { VDatosProductorDTO } from '../Interfaces/v-datos-productor-dto';

@Injectable({
  providedIn: 'root'
})
export class ProductorService {

  private urlApi: string = environment.endpoint + 'Productores/';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  PRONAT_PRODUCTOR_CambioEstatus(item: VDatosProductorDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_PRODUCTOR_CambioEstatus`,
      item,
      this.httpOptions
    );
  }

  PRONAT_AsignarProductorATecnico(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_AsignarProductorATecnico`,
      item,
      this.httpOptions
    );
  }

  PRONAT_AsignarProductorAECA(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_AsignarProductorAECA`,
      item,
      this.httpOptions
    );
  }

}
