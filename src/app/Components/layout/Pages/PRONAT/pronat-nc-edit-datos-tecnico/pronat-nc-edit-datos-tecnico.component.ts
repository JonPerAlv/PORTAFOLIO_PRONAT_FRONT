import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { lastValueFrom, firstValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { CatPerfilAcademicoDTO } from 'src/app/Interfaces/cat-perfil-academico-dto';
import { PRONATCatCargoTecnicoDTO } from 'src/app/Interfaces/pronat-cat-cargo-tecnico-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { PRONATCatGrupoIndigenaDTO } from 'src/app/Interfaces/pronat-cat-grupo-indigena-dto';
import { PRONATCatLenguaIndigenaDTO } from 'src/app/Interfaces/pronat-cat-lengua-indigena-dto';
import { PRONATTecnicoECADTO } from 'src/app/Interfaces/pronat-tecnico-eca-dto';
import { VDatosECADTO } from 'src/app/Interfaces/v-datos-eca-dto';
import { VDatosTecnicoDTO } from 'src/app/Interfaces/v-datos-tecnico-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { MIGService } from 'src/app/Services/mig.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import Swal from 'sweetalert2';
import { ModalSeleccionECAComponent } from '../Modales/modal-seleccion-eca/modal-seleccion-eca.component';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { AnalyticsService } from 'src/app/Services/analytics.service';

@Component({
    selector: 'app-pronat-nc-edit-datos-tecnico',
    templateUrl: './pronat-nc-edit-datos-tecnico.component.html',
    styleUrl: './pronat-nc-edit-datos-tecnico.component.css', providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class PRONATNCEditDatosTecnicoComponent implements OnInit {

  tecnicoForm: FormGroup;
  loading: boolean = false;
  curpValida: boolean = true;

  // Catalog lists
  lista_CatCargoTecnico: PRONATCatCargoTecnicoDTO[] = [];
  lista_CatCategoriaCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  lista_CatCultivoSistema: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio: CatMunicipioDTO[] = [];
  lista_CatPerfilAcademico: CatPerfilAcademicoDTO[] = [];
  listaECA: VDatosECADTO[] = [];
  // Filtered lists
  lista_CatCultivoSistemaFiltrados: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];

  listaGrupoIndigena: PRONATCatGrupoIndigenaDTO[] = [];
  listaLenguaIndigena: PRONATCatLenguaIndigenaDTO[] = [];

  iCveTecnicoRecibido: number;

  constructor(
    private fb: FormBuilder,
    private _utilidadService: UtilidadService,
    private _tecnicosService: TecnicosService,
    private _catalogosService: CatalogosService,
    private _ecasService: ECASService,
    private _unidadesService: UnidadesService,
    private _migService: MIGService,
    private dialog: MatDialog,
        private route: ActivatedRoute,
        private router: Router,
    private analytics: AnalyticsService


  ) { }


     async ngOnInit() {
        const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
        this.iCveTecnicoRecibido = Number(this.route.snapshot.queryParamMap.get('iCveTecnico'));

    this.loading = true;
    await this.inicializarFormulario();
    await this.cargarDatosTecnico();
    this.setupFormListeners();
    this.loading = false;

    this.tecnicoForm.get('cCURP')?.disable();
    this.tecnicoForm.get('cEmail')?.disable();
  }

  async inicializarFormulario(): Promise<void> {
    this.tecnicoForm = this.fb.group({
      iCveTecnico: [null],
      cCURP: ['', [
        Validators.required,
        (control) => this._utilidadService.ValidarCURP(control.value)
      ]],
      cNombre: ['', Validators.required],
      cPrimerApellido: ['', Validators.required],
      cSegundoApellido: [''],
      iCveTecnicoCargo: [null, Validators.required],
      iCveCategoriaCultivo: [null, Validators.required],
      iCveCultivoSistema: [null, Validators.required],
      iCveEntidadFederativa: [null, Validators.required],
      iCveMunicipio: [null, Validators.required],
      cLocalidad: [''],
      iCvePerfilAcademico: [null, Validators.required],
      iCveGrupoIndigena: [null],
      iCveLenguaIndigena: [null],
      cEmail: ['', [
        Validators.required,
        Validators.email,
        (control) => this._utilidadService.validaCorreoGMAIL(control.value)
      ]],
      cTelefono: ['', Validators.required],
      dFechaIngreso: [null, Validators.required]
    });

    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    try {
      const [
        entidades,
        cargos,
        categorias,
        perfiles,
        lenguas,
        grupos,
        ecas
      ] = await Promise.all([
        lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCargoTecnico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo()),
        lastValueFrom(this._migService.Leer_Cat_PerfilAcademico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatLenguaIndigena()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatGrupoIndigena()),
        lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(this.iCveTecnicoRecibido))


      ]);

      this.lista_CatEntidadFederativa = entidades.value;
      this.lista_CatCargoTecnico = cargos.value;
      this.lista_CatCategoriaCultivo = categorias.value;
      this.lista_CatPerfilAcademico = perfiles.value;
      this.listaLenguaIndigena = lenguas.value || [];
      this.listaGrupoIndigena = grupos.value || [];
      this.listaECA = ecas.value || [];


    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }
  }

  private setupFormListeners(): void {
    // CURP validation
    this.tecnicoForm.get('cCURP')?.valueChanges.subscribe(curp => {
      this.curpValida = this._utilidadService.ValidarCURP(curp);
    });

    // Cultivo category change

    this.tecnicoForm.get('iCveCategoriaCultivo')?.valueChanges.subscribe(async () => {
      await this.cargarCultivosPorCategoria();
    });
    // State change
    this.tecnicoForm.get('iCveEntidadFederativa')?.valueChanges.subscribe(async () => {
      await this.cargarMunicipiosPorEstado();
    });
  }

async cargarDatosTecnico(): Promise<void> {
  
  try {
    const respuesta = await firstValueFrom(
      this._tecnicosService.Leer_V_DatosTecnico(this.iCveTecnicoRecibido)
    );

    const datosTecnico: VDatosTecnicoDTO = respuesta.value;

    // Conversión segura de fechas (verifica si existen y son string válidos)
    if (datosTecnico.dFechaIngreso) {
      datosTecnico.dFechaIngreso = new Date(datosTecnico.dFechaIngreso);
    }

    if (datosTecnico.dFechaRegistro) {
      datosTecnico.dFechaRegistro = new Date(datosTecnico.dFechaRegistro);
    }

    if (datosTecnico.dFechaUltimaActualizacion) {
      datosTecnico.dFechaUltimaActualizacion = new Date(datosTecnico.dFechaUltimaActualizacion);
    }

    this.tecnicoForm.patchValue(datosTecnico);
    this.curpValida = this._utilidadService.ValidarCURP(datosTecnico.cCURP);

    if (datosTecnico.iCveEntidadFederativa) {
      await this.cargarMunicipiosPorEstado();
    }

    if (datosTecnico.iCveCategoriaCultivo) {
      this.cargarCultivosPorCategoria();
    }
  } catch (error) {
    this._utilidadService.mostrarAlerta('Error al cargar datos del técnico', 'error');
    console.error('Error loading technician data:', error);
  }
}


  async cargarMunicipiosPorEstado(): Promise<void> {
    const estadoId = this.tecnicoForm.get('iCveEntidadFederativa')?.value;

    if (!estadoId) {
      this.lista_CatMunicipioFiltrados = [];
      this.tecnicoForm.get('iCveMunicipio')?.reset();
      return;
    }

    this.loading = true;

    try {


      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));


      this.lista_CatMunicipio = municipios.value;
      this.lista_CatMunicipioFiltrados = this.lista_CatMunicipio
        ;

      // Check if current municipality belongs to the new state
      const municipioActual = this.tecnicoForm.get('iCveMunicipio')?.value;
      if (municipioActual && !this.lista_CatMunicipioFiltrados.some(m => m.iCveMunicipio === municipioActual)) {
        this.tecnicoForm.get('iCveMunicipio')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.loading = false;
    }
  }

  async cargarCultivosPorCategoria(): Promise<void> {
    const categoriaId = this.tecnicoForm.get('iCveCategoriaCultivo')?.value;

    if (!categoriaId) {
      this.lista_CatCultivoSistemaFiltrados = [];
      this.tecnicoForm.get('iCveCultivoSistema')?.reset();
      return;
    }

    this.loading = true;

    try {


      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistema(categoriaId));


      this.lista_CatCultivoSistema = cultivos.value;
      this.lista_CatCultivoSistemaFiltrados = this.lista_CatCultivoSistema
        ;

      // Check if current municipality belongs to the new state
      const cultivoActual = this.tecnicoForm.get('iCveCultivoSistema')?.value;
      if (cultivoActual && !this.lista_CatCultivoSistemaFiltrados.some(m => m.iCveCultivoSistema === cultivoActual)) {
        this.tecnicoForm.get('iCveCultivoSistema')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos', 'error');
      console.error('Error loading cultivos:', error);
    } finally {
      this.loading = false;
    }
  }



  marcarCamposComoTouched(): void {
    Object.values(this.tecnicoForm.controls).forEach(control => {
      control.markAsTouched();
    });

    if (!this.tecnicoForm.valid) {
      this.MostrarAlertaErrores()
    }
  }
  async MostrarAlertaErrores() {
    const result = await Swal.fire({
      title: 'Errores',
      text: 'No se puede continuar con el guardado porque presenta errores. Verifique los campos marcados en rojo.',
      icon: 'error',
      showCancelButton: true,
      showConfirmButton: false,
      cancelButtonColor: '#d33',
      cancelButtonText: 'Cerrar',
    });

    // Aquí puedes hacer algo después de que el usuario cierre la alerta si es necesario
  }


  async guardarDatos(): Promise<void> {


    this.marcarCamposComoTouched();

    if (this.tecnicoForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      return;
    }

    if (!this.curpValida) {
      this._utilidadService.mostrarAlerta('La CURP no es válida', 'error');
      return;
    }

    this.loading = true;

    try {

      //console.log(this.tecnicoForm.value)

      let datosGuardadoTecnico: VDatosTecnicoDTO = this.tecnicoForm.value;
      let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      datosGuardadoTecnico.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
      await this._tecnicosService
        .PRONAT_Editar_V_DatosTecnico(datosGuardadoTecnico)
        .subscribe({
          next: async (data: { value: number }) => {

            if (data.value > 0) {

              this._utilidadService.MostrarMensajeAccionOK('Registro actualizado correctamente')

              this._utilidadService.mostrarAlerta(
                'Registro actualizado correctamente',
                '!'
              );
            } else {
              this._utilidadService.mostrarAlerta(
                'No se pudo actualizar el registro',
                '!'
              );
            }
          },
          complete: () => {
            //this.router.navigate(['pages/SIMS_GuardNotificacionLista']);
          },
          error: (e) => {
            this._utilidadService.mostrarAlerta(e.msg, '!');
          },
        });

    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al guardar los datos', 'error');
      console.error('Error saving data:', error);
    } finally {
      this.loading = false;
    }
  }

  async cancelarEdicion(): Promise<void> {
    const result = await Swal.fire({
      title: 'Cancelación',
      text: '¿Está seguro que desea cancelar? Los cambios no guardados se perderán.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Continuar editando',
      cancelButtonText: 'Sí, cancelar',
    });

    if (result.dismiss === Swal.DismissReason.cancel) {
      // Reload original data
      await this.cargarDatosTecnico();
    }
  }

  EliminarRelacionECA(ecaIn: VDatosECADTO) {
    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    let eca: PRONATTecnicoECADTO = {
      iCveTecnico: this.iCveTecnicoRecibido,
      iCveECA: ecaIn.iCveECA,
    };

    //console.log(eca);

    Swal.fire({
      title: 'Eliminar ECA',
      text: '¿Está seguro que desea eliminar la relación con la ECA?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        this.loading = true;
        try {
          const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
          eca.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
          eca.bActivo = false; // Marcar como inactivo en lugar de eliminar
          await firstValueFrom(this._ecasService.PRONAT_EliminarRelacionECA(eca));
          this._utilidadService.mostrarAlerta('Relación eliminada correctamente', 'success');
          await this.cargarDatosTecnico(); // Recargar datos después de eliminar
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al eliminar la relación', 'error');
        } finally {
          this.loading = false;
          this.inicializarFormulario(); // Mover aquí la inicialización
        }
      }
    });
  }



  // Reemplaza el método abrirseleccioneca() con:
  async abrirseleccioneca(): Promise<void> {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    const dialogRef = this.dialog.open(ModalSeleccionECAComponent, {
      width: '850px',
      data: {
        iCveTecnico: this.iCveTecnicoRecibido,
        listaECAsAsignadas: this.listaECA
      }
    });

    dialogRef.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        // Recargar las ECAs asignadas si se asignó una nueva
        this.loading = true;
        try {
          const ecas = await firstValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(this.iCveTecnicoRecibido));
          this.listaECA = ecas.value || [];
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al actualizar la lista de ECAs', 'error');
        } finally {
          this.loading = false;
        }
      }
    });
  }
}