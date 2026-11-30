import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PRONATCatRegimenHidricoDTO } from '../Interfaces/pronat-cat-regimen-hidrico-dto';
import { ResponseApi } from '../Interfaces/response-api';

@Injectable({
  providedIn: 'root'
})
export class CatalogosService {
  private urlApi: string = environment.endpoint + 'Catalogos/';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  // CatRegimenHidrico Endpoints
  PRONAT_Editar_CatRegimenHidrico(item: PRONATCatRegimenHidricoDTO): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatRegimenHidrico`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Registro_CatRegimenHidrico(item: PRONATCatRegimenHidricoDTO): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatRegimenHidrico`,
      item,
      this.httpOptions
    );
  }

  Leer_Lista_PRONAT_CatRegimenHidrico(): Observable<ResponseApi> {

    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatRegimenHidrico`
    );
  }

  Leer_Lista_PRONAT_CatClima(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatClima`
    );
  }


  Leer_Lista_PRONAT_CatSistemaProductivo(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatSistemaProductivo`
    );
  }

  Leer_Lista_PRONAT_CatTextura(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatTextura`
    );
  }

  Leer_Lista_PRONAT_CatPendientes(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatPendiente`
    );
  }

  Leer_Lista_PRONAT_CatPhs(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatPh`
    );
  }

  Leer_Lista_PRONAT_CatCes(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCe`
    );
  }

  Leer_Lista_PRONAT_CatOrps(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatOrp`
    );
  }

  Leer_Lista_PRONAT_CatMateriasOrganicas(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatMateriaOrganica`);
  }


  Leer_Lista_PRONAT_CatTipoComercializacion(): Observable<ResponseApi> {

    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatTipoComercializacion`
    );
  }

  Leer_Lista_PRONAT_CatSemillas(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatSemilla`
    );
  }

  Leer_Lista_PRONAT_CatEtapa(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatEtapa`
    );
  }

  Leer_Lista_PRONAT_CatPractica(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatPractica`
    );
  }

  Leer_Lista_PRONAT_CatTipoManejo(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatTipoManejo`
    );
  }

  Leer_Lista_PRONAT_CatInsumo(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatInsumo`
    );
  }

  Leer_Lista_PRONAT_CatCicloAgricola(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCicloAgricola`
    );
  }

  Leer_Lista_PRONAT_CatColorSemilla(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatColorSemilla`
    );
  }

  Leer_Lista_PRONAT_CatRegimenHidricoInst(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatRegimenHidricoInst`
    );
  }

  Leer_Lista_PRONAT_CatRazaCultivo(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatRazaCultivo`
    );
  }

  Leer_Lista_PRONAT_CatTipoSiniestro(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatTipoSiniestro`
    );
  }

  Leer_Lista_PRONAT_CatPorcentajeSiniestro(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatPorcentajeSiniestro`
    );
  }

  Leer_Lista_PRONAT_CatDestinoProduccion(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatDestinoProduccion`
    );
  }

  Leer_Lista_PRONAT_CatMeses(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatMeses`
    );
  }

  Leer_Lista_PRONAT_CatUnidad(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatUnidad`
    );
  }

  Leer_Lista_PRONAT_CatLimiteRendimientoEntidad(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatLimiteRendimientoEntidad`
    );
  }

  Leer_Catalogos_Instrumento_Leche(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Catalogos_Instrumento_Leche`
    );
  }

  Leer_Catalogos_Instrumento_Frijol
    (): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Catalogos_Instrumento_Frijol`
    );
  }

  Leer_Lista_PRONAT_LaboresMaiz(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_LaboresMaiz`
    );
  }

  Leer_Lista_PRONAT_LaboresFrijol(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_LaboresFrijol`
    );
  }

  Leer_Catalogos_Instrumento_Miel
    (): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Catalogos_Instrumento_Miel`
    );
  }

  // Métodos adicionales de catálogos
  Leer_Lista_PRONAT_CatCargoTecnico(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCargoTecnico`
    );
  }

  Leer_Lista_PRONAT_CatCategoriaCultivo(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCategoriaCultivo`
    );
  }

  Leer_Lista_PRONAT_CatCicloAsignacion(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCicloAsignacion`
    );
  }

  Leer_Lista_PRONAT_CatCicloProductivo(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCicloProductivo`
    );
  }

  Leer_Lista_PRONAT_CatCultivoSistema(iCveCategoriaCultivo: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCultivoSistema/${iCveCategoriaCultivo}`
    );
  }

  Leer_Lista_PRONAT_CatCultivoSistemaCompleto(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatCultivoSistemaCompleto`
    );
  }

  Leer_Lista_PRONAT_CatEstatusOperacion(cTipoEstatusOperacion: string): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatEstatusOperacion/${cTipoEstatusOperacion}`
    );
  }

  Leer_Lista_PRONAT_CatEstatusOperacionCompleto(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatEstatusOperacion`
    );
  }

  Leer_Lista_PRONAT_CatProgramaPertenencia(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatProgramaPertenencia`
    );
  }

  Leer_Lista_PRONAT_CatRegion(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatRegion`
    );
  }

  PRONAT_Registro_CatRegion(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatRegion`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatRegion(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatRegion`,
      item,
      this.httpOptions
    );
  }

  Leer_Lista_PRONAT_CatRegionEntidad(iCveEntidadFederativa: number): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatRegionEntidad/${iCveEntidadFederativa}`
    );
  }

  Leer_Lista_PRONAT_CatLenguaIndigena(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatLenguaIndigena`
    );
  }

  // ========================================
  // CRUD COMPLETO PARA NUEVOS CATÁLOGOS
  // ========================================
  
  // Régimen Agrario
  Leer_Lista_PRONAT_CatRegimenAgrario(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatRegimenAgrario`
    );
  }

  PRONAT_Registro_CatRegimenAgrario(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatRegimenAgrario`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatRegimenAgrario(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatRegimenAgrario`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Eliminar_CatRegimenAgrario(id: number): Observable<ResponseApi> {
    return this.http.delete<ResponseApi>(
      `${this.urlApi}PRONAT_Eliminar_CatRegimenAgrario/${id}`
    );
  }

  // Grupo Indígena
  Leer_Lista_PRONAT_CatGrupoIndigena(): Observable<ResponseApi> {
    return this.http.get<ResponseApi>(
      `${this.urlApi}Leer_Lista_PRONAT_CatGrupoIndigena`
    );
  }

  // CatCargoTecnico
  PRONAT_Registro_CatCargoTecnico(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatCargoTecnico`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatCargoTecnico(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatCargoTecnico`,
      item,
      this.httpOptions
    );
  }

  // CatCategoriaCultivo
  PRONAT_Registro_CatCategoriaCultivo(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatCategoriaCultivo`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatCategoriaCultivo(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatCategoriaCultivo`,
      item,
      this.httpOptions
    );
  }

  // CatCicloAsignacion
  PRONAT_Registro_CatCicloAsignacion(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatCicloAsignacion`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatCicloAsignacion(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatCicloAsignacion`,
      item,
      this.httpOptions
    );
  }

  // CatCicloProductivo
  PRONAT_Registro_CatCicloProductivo(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatCicloProductivo`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatCicloProductivo(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatCicloProductivo`,
      item,
      this.httpOptions
    );
  }

  // CatCultivoSistema
  PRONAT_Registro_CatCultivoSistema(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatCultivoSistema`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatCultivoSistema(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatCultivoSistema`,
      item,
      this.httpOptions
    );
  }

  // CatEstatusOperacion
  PRONAT_Registro_CatEstatusOperacion(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatEstatusOperacion`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatEstatusOperacion(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatEstatusOperacion`,
      item,
      this.httpOptions
    );
  }

  // CatProgramaPertenencia
  PRONAT_Registro_CatProgramaPertenencia(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatProgramaPertenencia`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatProgramaPertenencia(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatProgramaPertenencia`,
      item,
      this.httpOptions
    );
  }

  // Faltantes: registros y ediciones para varios catálogos
  // CatCe
  PRONAT_Registro_CatCe(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatCe`, item, this.httpOptions);
  }

  PRONAT_Editar_CatCe(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatCe`, item, this.httpOptions);
  }

  // CatClima
  PRONAT_Registro_CatClima(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatClima`, item, this.httpOptions);
  }

  PRONAT_Editar_CatClima(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatClima`, item, this.httpOptions);
  }

  // CatGrupoIndigena
  PRONAT_Registro_CatGrupoIndigena(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatGrupoIndigena`, item, this.httpOptions);
  }

  PRONAT_Editar_CatGrupoIndigena(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatGrupoIndigena`, item, this.httpOptions);
  }

  // CatJornal
  PRONAT_Registro_CatJornal(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatJornal`, item, this.httpOptions);
  }

  PRONAT_Editar_CatJornal(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatJornal`, item, this.httpOptions);
  }

  // CatLenguaIndigena
  PRONAT_Registro_CatLenguaIndigena(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatLenguaIndigena`, item, this.httpOptions);
  }

  PRONAT_Editar_CatLenguaIndigena(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatLenguaIndigena`, item, this.httpOptions);
  }

  // CatMateriaOrganica
  PRONAT_Registro_CatMateriaOrganica(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatMateriaOrganica`, item, this.httpOptions);
  }

  PRONAT_Editar_CatMateriaOrganica(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatMateriaOrganica`, item, this.httpOptions);
  }

  // CatOrp
  PRONAT_Registro_CatOrp(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatOrp`, item, this.httpOptions);
  }

  PRONAT_Editar_CatOrp(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatOrp`, item, this.httpOptions);
  }

  // CatPendiente
  PRONAT_Registro_CatPendiente(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatPendiente`, item, this.httpOptions);
  }

  PRONAT_Editar_CatPendiente(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatPendiente`, item, this.httpOptions);
  }

  // CatPh
  PRONAT_Registro_CatPh(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatPh`, item, this.httpOptions);
  }

  PRONAT_Editar_CatPh(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatPh`, item, this.httpOptions);
  }



  // CatRegionEntidad
  PRONAT_Registro_CatRegionEntidad(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatRegionEntidad`, item, this.httpOptions);
  }

  PRONAT_Editar_CatRegionEntidad(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatRegionEntidad`, item, this.httpOptions);
  }

  // CatSistemaProductivo
  PRONAT_Registro_CatSistemaProductivo(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatSistemaProductivo`, item, this.httpOptions);
  }

  PRONAT_Editar_CatSistemaProductivo(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatSistemaProductivo`, item, this.httpOptions);
  }

  // CatSubSuelo
  PRONAT_Registro_CatSubSuelo(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatSubSuelo`, item, this.httpOptions);
  }

  PRONAT_Editar_CatSubSuelo(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatSubSuelo`, item, this.httpOptions);
  }

  // CatSuelo
  PRONAT_Registro_CatSuelo(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatSuelo`, item, this.httpOptions);
  }

  PRONAT_Editar_CatSuelo(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatSuelo`, item, this.httpOptions);
  }

  // CatTextura (registro ya existe? agregamos registro por si falta)
  PRONAT_Registro_CatTextura(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(`${this.urlApi}PRONAT_Registro_CatTextura`, item, this.httpOptions);
  }

  PRONAT_Editar_CatTextura(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(`${this.urlApi}PRONAT_Editar_CatTextura`, item, this.httpOptions);
  }



  PRONAT_Registro_CatTipoComercializacion(item: any): Observable<ResponseApi> {
    return this.http.post<ResponseApi>(
      `${this.urlApi}PRONAT_Registro_CatTipoComercializacion`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Editar_CatTipoComercializacion(item: any): Observable<ResponseApi> {
    return this.http.put<ResponseApi>(
      `${this.urlApi}PRONAT_Editar_CatTipoComercializacion`,
      item,
      this.httpOptions
    );
  }

  PRONAT_Eliminar_CatTipoComercializacion(id: number): Observable<ResponseApi> {
    return this.http.delete<ResponseApi>(
      `${this.urlApi}PRONAT_Eliminar_CatTipoComercializacion/${id}`
    );
  }


  PRONAT_Eliminar_CatGrupoIndigena(id: number): Observable<ResponseApi> {
    return this.http.delete<ResponseApi>(
      `${this.urlApi}PRONAT_Eliminar_CatGrupoIndigena/${id}`
    );
  }

  PRONAT_Eliminar_CatLenguaIndigena(id: number): Observable<ResponseApi> {
    return this.http.delete<ResponseApi>(
      `${this.urlApi}PRONAT_Eliminar_CatLenguaIndigena/${id}`
    );
  }

}

