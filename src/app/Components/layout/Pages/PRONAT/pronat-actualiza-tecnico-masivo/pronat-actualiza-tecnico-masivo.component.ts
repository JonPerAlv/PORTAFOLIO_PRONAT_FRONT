import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { VDatosTecnicoDTO } from 'src/app/Interfaces/v-datos-tecnico-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import * as XLSX from 'xlsx';
import { EstatusOperacionTecnico } from '../../../Utilidades/constants/catalogos.constants';
import { PRONATCatCargoTecnicoDTO } from 'src/app/Interfaces/pronat-cat-cargo-tecnico-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { CatPerfilAcademicoDTO } from 'src/app/Interfaces/cat-perfil-academico-dto';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { MIGService } from 'src/app/Services/mig.service';
import { PRONATCatGrupoIndigenaDTO } from 'src/app/Interfaces/pronat-cat-grupo-indigena-dto';
import { PRONATCatLenguaIndigenaDTO } from 'src/app/Interfaces/pronat-cat-lengua-indigena-dto';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { IPRONAT_ResultadoCargaTecnicos } from 'src/app/Interfaces/resultadoCargaTecnico.interface';
import { Router } from '@angular/router';
import { AnalyticsService } from 'src/app/Services/analytics.service';

@Component({
    selector: 'app-pronat-actualiza-tecnico-masivo',
    templateUrl: './pronat-actualiza-tecnico-masivo.component.html',
    styleUrl: './pronat-actualiza-tecnico-masivo.component.css',
    providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class PronatActualizaTecnicoMasivoComponent {
  cargaForm: FormGroup;

  loading: boolean = false;
  loading2: boolean = false;
  textLoading2: string = "Cargando catálogos";
  textLoading: string = "Cargando catálogos";
  excelDataCarga: any[] = [];
  excelDataActualizacion: any[] = [];
  selectedCargaFile: any = null;
  selectedActualizacionFile: any = null;
  // Catalog lists
  lista_CatCargoTecnico: PRONATCatCargoTecnicoDTO[] = [];
  lista_CatCategoriaCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  lista_CatCultivoSistema: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio: CatMunicipioDTO[] = [];
  lista_CatPerfilAcademico: CatPerfilAcademicoDTO[] = [];
  listaGrupoIndigena: PRONATCatGrupoIndigenaDTO[] = [];
  listaLenguaIndigena: PRONATCatLenguaIndigenaDTO[] = [];

  constructor(
    private fb: FormBuilder,
    private _utilidadService: UtilidadService,
    private _tecnicosService: TecnicosService,
    private _unidadesService: UnidadesService,
    private _migService: MIGService,
    private _catalogosService: CatalogosService,
    private router: Router,
    private analytics: AnalyticsService
  ) { }

 async ngOnInit() {
        const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    this.loading = true;
    this.cargaForm = this.fb.group({
      cplantillaCarga: ['', Validators.required]
    });
    await this.inicializarCatalogos();
    this.loading = false;
  }

  async inicializarCatalogos(): Promise<void> {
    try {
      const [
        entidades,
        cargos,
        categorias,
        perfiles,
        lenguas,
        grupos,
      ] = await Promise.all([
        lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCargoTecnico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo()),
        lastValueFrom(this._migService.Leer_Cat_PerfilAcademico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatLenguaIndigena()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatGrupoIndigena())


      ]);

      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistemaCompleto());


      this.lista_CatCultivoSistema = cultivos.value;
      this.lista_CatEntidadFederativa = entidades.value;
      this.lista_CatCargoTecnico = cargos.value;
      this.lista_CatCategoriaCultivo = categorias.value;
      this.lista_CatPerfilAcademico = perfiles.value;
      this.listaLenguaIndigena = lenguas.value || [];
      this.listaGrupoIndigena = grupos.value || [];


    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }
  }

  async guardarDatos(): Promise<void> {
    this.loading = true;
    this.textLoading = "Cargando información de los técnicos";
    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    let errorCarga: boolean = false;
    let listaTecnicos: VDatosTecnicoDTO[] = [];
    let erroresDatosExcel: IPRONAT_ResultadoCargaTecnicos[] = [];
    try {
      this.excelDataCarga.forEach((row, index) => {

        const entidad = this.lista_CatEntidadFederativa.find(e => e.cDescEntidadFederativa == row["Entidad"]);
        const cultivo = this.lista_CatCultivoSistema.find(e => e.cDescCultivoSistema == row["Cultivo"]);
        const cargo = this.lista_CatCargoTecnico.find(e => e.cDescCargoTecnico == row["Cargo"]);
        const perfilAcademico = this.lista_CatPerfilAcademico.find(e => e.cDescPerfilAcademico == row["PerfilAcademico"]);
        const lenguaIndigena = this.listaLenguaIndigena.find(e => e.cDescLenguaIndigena == row["LenguaIndigena"]);
        const grupoIndigena = this.listaGrupoIndigena.find(e => e.cDescGrupoIndigena == row["GrupoIndigena"]);
        const apellidoPaterno = row["ApellidoPaterno"] != undefined ? row["ApellidoPaterno"] : undefined;
        const apellidoMaterno = row["ApellidoMaterno"] != undefined ? row["ApellidoMaterno"] : undefined;
        const nombre = row["Nombre"] != undefined ? row["Nombre"] : undefined;
        const curp = row["CURP"] != undefined ? row["CURP"] : undefined;
        const telefono = row["Telefono"] != undefined ? row["Telefono"].toString() : undefined;
        const email = row["Email"] != undefined ? row["Email"] : undefined;
        const fechaIngreso = row["FechaIngreso(dd/mm/yyyy)"] != undefined ? new Date((row["FechaIngreso(dd/mm/yyyy)"] - 25569) * 86400000) : undefined;
        //const fechaIngreso = Date.parse(row["FechaIngreso(dd/mm/yyyy)"]) ;
        //const dateFechaIngreso = new Date(fechaIngreso);

        // Validación de CURP

        if (!this._utilidadService.ValidarCURP(curp)) {
          const errorDatosExcel: IPRONAT_ResultadoCargaTecnicos = {
            error: true,
            mensaje: "Registro " + (index + 1).toString() + ". CURP INVALIDA"
          }
          erroresDatosExcel.push(errorDatosExcel);
          //console.warn(`CURP inválida: ${curp}`);
          return; // omitir este registro
        }



        if (entidad != undefined && nombre != undefined && curp != undefined &&
          email != undefined) {
          const tecnico: VDatosTecnicoDTO = {
            iCveTecnico: 0,
            cREGION_SADER: 0,
            iCveEntidadFederativa: entidad.iCveEntidadFederativa,
            cDescEntidadFederativa: "",
            iCveMunicipio: undefined,
            cDescMunicipio: "",
            iCveCategoriaCultivo: cultivo != undefined ? cultivo.iCveCategoriaCultivo : undefined,
            cDescCategoriaCultivo: "",
            iCveCultivoSistema: cultivo != undefined ? cultivo.iCveCultivoSistema : undefined,
            cDescCultivoSistema: "",
            iCveTecnicoCargo: cargo != undefined ? cargo.iCveCargoTecnico : undefined,
            cDescCargoTecnico: "",
            iCvePerfilAcademico: perfilAcademico != undefined ? perfilAcademico.iCvePerfilAcademico : undefined,
            cDescPerfilAcademico: "",
            cPrimerApellido: apellidoPaterno != undefined ? apellidoPaterno : undefined,
            cSegundoApellido: apellidoMaterno != undefined ? apellidoMaterno : undefined,
            cNombre: nombre,
            cCURP: curp,
            cTelefono: telefono != undefined ? telefono : undefined,
            cEmail: email,
            dFechaIngreso: fechaIngreso != undefined ? fechaIngreso : undefined,
            iCveEstatusOperacion: 7,
            cDescEstatusOperacion: "",
            iCveUsuarioRegistro: usuario.iCveUsuario,
            dFechaRegistro: new Date(),
            iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
            dFechaUltimaActualizacion: new Date(),
            iCveLenguaIndigena: lenguaIndigena != undefined ? lenguaIndigena.iCveLenguaIndigena : undefined,
            iCveGrupoIndigena: grupoIndigena != undefined ? grupoIndigena.iCveGrupoIndigena : undefined
          }

          listaTecnicos.push(tecnico);
        }
        else {
          const errorDatosExcel: IPRONAT_ResultadoCargaTecnicos = {
            error: true,
            mensaje: "El registro " + (index + 1).toString() + " no se puede procesar por que no tiene los campos mínimos (Nombre, CURP, correo, entidad)"
          }
          erroresDatosExcel.push(errorDatosExcel);
        }

      });

      if (erroresDatosExcel.length > 0) {
        this._utilidadService.mostrarAlerta('Error en los datos del excel', 'error');
        errorCarga = true;
        this.loading = false;
        var resultadosCarga: string = "Validación de los datos del excel. \nEl archivo no se proceso, favor de validar la información.\n";
        erroresDatosExcel.forEach((tecnico) => {
          resultadosCarga = resultadosCarga + tecnico.mensaje + "\n";
        });
        this._utilidadService.MostrarMensajeAccionWarning(resultadosCarga);
      }


    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos del excel', 'error');
      console.error('Error en la carga:', error);
      errorCarga = true;
      this.loading = false;
    } finally {

    }

    if (!errorCarga)
      if (listaTecnicos.length > 0) {
        await this._tecnicosService
          .PRONAT_ADD_List_DatosTecnico(listaTecnicos)
          .subscribe({
            next: async (data: { value: IPRONAT_ResultadoCargaTecnicos[] }) => {
              var cargaNumOk = data.value.filter(c => c.error == true);
              if (cargaNumOk.length > 0) {
                var resultadosCarga: string = "Resultados de la carga\n";
                data.value.forEach((tecnico) => {
                  resultadosCarga = resultadosCarga + tecnico.mensaje + "\n";
                });
                this._utilidadService.MostrarMensajeAccionWarning(resultadosCarga);
                this._utilidadService.mostrarAlerta(
                  'Hubo errores en la carga',
                  '!'
                );
              }
              else {
                //exito
                this._utilidadService.MostrarMensajeAccionOK('Se cargó exitosamente todos los tecnicos')
                this._utilidadService.mostrarAlerta(
                  'Carga realaizada con exito',
                  '!'
                );
              }
            },
            complete: () => {

              this.loading = false;
            },
            error: (e) => {
              this._utilidadService.mostrarAlerta(e.msg, '!');
              this.loading = false;
            },
          });
      }
      else {
        this._utilidadService.MostrarMensajeAccionWarning("No se proceso ningún registro, por favor valida tu información o la plantilla de excel");
        this._utilidadService.mostrarAlerta(
          'Hubo errores en la carga',
          '!'
        );
        this.loading = false;
      }


  }

  async actualizaEstatusTecnico(): Promise<void> {
    this.loading2 = true;
    this.textLoading2 = "Cargando información"
    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    let errorCarga: boolean = false;
    let listaTecnicos: VDatosTecnicoDTO[] = [];
    try {
      this.excelDataActualizacion.forEach((row) => {
        const estatus = EstatusOperacionTecnico.find(e => e.descEstatusOperacion == row["Estatus"]);
        if (estatus != undefined) {
          const tecnico = {
            cCURP: row["CURP"],
            iCveEstatusOperacion: estatus.cveEstatusOperacion,
            iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
          } as VDatosTecnicoDTO;


          // Validación de CURP
          if (!this._utilidadService.ValidarCURP(tecnico.cCURP)) {
            console.warn(`CURP inválida: ${tecnico.cCURP}`);
            return; // omitir este registro
          }
          listaTecnicos.push(tecnico);
        }
        //console.log(row);
      })
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos del excel', 'error');
      console.error('Error en la carga:', error);
      errorCarga = true;
      this.loading2 = false;
    } finally {

    }
    if (!errorCarga)
      if (listaTecnicos.length > 0) {

        await this._tecnicosService
          .PRONAT_Actualizar_EstatusTecnico(listaTecnicos)
          .subscribe({
            next: async (data: { value: number }) => {

              if (data.value > 0) {

                this._utilidadService.MostrarMensajeAccionOK('Actualización realizada correctamente')

                this._utilidadService.mostrarAlerta(
                  'Actualización realizada correctamente',
                  '!'
                );
              } else {
                this._utilidadService.mostrarAlerta(
                  'No se pudo realizar la actualización',
                  '!'
                );
              }
            },
            complete: () => {
              //this.router.navigate(['pages/SIMS_GuardNotificacionLista']);
              this.loading2 = false;
            },
            error: (e) => {
              this._utilidadService.mostrarAlerta(e.msg, '!');
              this.loading2 = false;
            },
          });

      }
      else {
        this._utilidadService.MostrarMensajeAccionWarning("No se proceso ningún registro, por favor valida tu información o la plantilla de excel");
        this._utilidadService.mostrarAlerta(
          'Hubo errores en la carga',
          '!'
        );
        this.loading2 = false;
      }
  }



  onFileChangeCarga(event: any) {


    this.loading = true;
    this.textLoading = "Validando información";
    this.selectedCargaFile = event.target.files[0] ?? null;
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const reader: FileReader = new FileReader();
    reader.onload = (e) => {
      const data = (e.target as FileReader).result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      this.excelDataCarga = XLSX.utils.sheet_to_json(worksheet);
      this.loading = false;
    };
    reader.readAsBinaryString(file);
  }


  onFileChangeActualizacion(event: any) {
    this.loading2 = true;
    this.textLoading2 = "Validando información"
    this.selectedActualizacionFile = event.target.files[0] ?? null;
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const reader: FileReader = new FileReader();
    reader.onload = (e) => {
      const data = (e.target as FileReader).result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      this.excelDataActualizacion = XLSX.utils.sheet_to_json(worksheet);
      this.loading2 = false;
    };
    reader.readAsBinaryString(file);
  }
}
