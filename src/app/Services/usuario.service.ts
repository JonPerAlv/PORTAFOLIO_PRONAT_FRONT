import { Injectable } from '@angular/core';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResponseApi } from '../Interfaces/response-api';
import { MIGUsuariosLoginDTO } from '../Interfaces/migusuarios-login-dto';
import { MIGUsuariosAccesoDTO } from '../Interfaces/migusuarios-acceso-dto';
import { environment } from 'src/environments/environment';
import { CambioPasswordDTO } from '../Interfaces/mig-cambio-password.interface';
import { MIGUsuariosDTO } from '../Interfaces/migusuarios-dto';
import { PRONATLeerListaUsuariosDTO } from '../Interfaces/pronat-leer-lista-usuarios-dto';

const httpOption = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
  }),
};
@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

 

  private urlApi: string = environment.endpoint + 'Usuario/';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };
  constructor(private http: HttpClient) {}

  detalle(iCveUsuario: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Detalle/${iCveUsuario}`,
      httpOption
    );
  }

  iniciarSesion(request: MIGUsuariosLoginDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}IniciarSesion`,
      request,
      httpOption
    );
  }

  LeerPermisos(iCveUsuario: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}LeerPermisos/${iCveUsuario}`
    );
  }

  LeerRolPermisos(iCveRol: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}LeerRolPermisos/${iCveRol}`
    );
  }

  renewToken(request: MIGUsuariosAccesoDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}RenewToken`,
      request,
      httpOption
    );
  }

  RestartUsuariosPass(): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}RestartUsuariosPass`,
      {},
      httpOption
    );
  }

  ValidarToken(token: string): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(`${this.urlApi}ValidarToken?token=${token}`)
  }

  cambiarPassword(item: CambioPasswordDTO): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}cambiarPassword`,
      item,
      this.httpOptions
    );
  }

  MIG_Usuario_EditarEmail(updateData: MIGUsuariosDTO) {
    return this.http.post<ResponseApi>(
      `${this.urlApi}MIG_Usuario_EditarEmail`,
      updateData,
      this.httpOptions
    );
  }

  PRONAT_LeerListaUsuarios(iCveEntidadFederativa: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}PRONAT_LeerListaUsuarios/${iCveEntidadFederativa}`
    );
  }


  PRONAT_RestaurarPassword(usuario: PRONATLeerListaUsuariosDTO) {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_RestaurarPassword`,
      usuario,
      this.httpOptions
    );
  }

    PRONAT_RestaurarUsuarioEstatus(usuario: PRONATLeerListaUsuariosDTO) {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_RestaurarUsuarioEstatus`,
      usuario,
      this.httpOptions
    );
  }
}
