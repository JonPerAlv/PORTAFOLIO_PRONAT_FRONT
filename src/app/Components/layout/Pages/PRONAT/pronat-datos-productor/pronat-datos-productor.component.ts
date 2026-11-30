import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { VDatosProductorDTO } from 'src/app/Interfaces/v-datos-productor-dto';

import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { PRONATService } from 'src/app/Services/pronat.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { PrediosService } from 'src/app/Services/predios.service';
import { ProgramasService } from 'src/app/Services/programas.service';
import Swal from 'sweetalert2';
import { ActivatedRoute, Router } from '@angular/router';
import { PRONATLeerPredioActivoXProductorDTO } from 'src/app/Interfaces/pronat-leer-predio-activo-xproductor-dto';
import { PRONATCatEstatusOperacionDTO } from 'src/app/Interfaces/pronat-cat-estatus-operacion-dto';
import { ModalPredioComponent } from '../Modales/modal-predio/modal-predio.component';
import { MatDialog } from '@angular/material/dialog';
import { PRONATProductorDTO } from 'src/app/Interfaces/pronat-productor-dto';
import { PRONATCatGrupoIndigenaDTO } from 'src/app/Interfaces/pronat-cat-grupo-indigena-dto';
import { PRONATCatLenguaIndigenaDTO } from 'src/app/Interfaces/pronat-cat-lengua-indigena-dto';
import { PRONATCatRegimenAgrarioDTO } from 'src/app/Interfaces/pronat-cat-regimen-agrario-dto';
import { PRONATECAPRODUCTORDTO } from 'src/app/Interfaces/pronat-eca-productor-dto';
import { ModalSeleccionECAProductorComponent } from '../Modales/modal-seleccion-eca-productor/modal-seleccion-eca-productor.component';
import { PRONATLeerProductorProgramasDTO } from 'src/app/Interfaces/pronat-leer-productor-programas-dto';
import { ModalProgramasComponent } from '../Modales/modal-programas/modal-programas.component';
import { VDatosECADTO } from 'src/app/Interfaces/v-datos-eca-dto';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import { PRONATCatTipoComercializacionDTO } from 'src/app/Interfaces/pronat-cat-tipo-comercializacion-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { ProductorService } from 'src/app/Services/productor.service';
// ProductoresService already imported above where needed

@Component({
    selector: 'app-pronat-datos-productor',
    templateUrl: './pronat-datos-productor.component.html',
    styleUrls: ['./pronat-datos-productor.component.css'],
    providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class PRONATDatosProductorComponent implements OnInit {

today: Date = new Date();
  productorForm: FormGroup;
  loading: boolean = false;
  curpValida: boolean = true;
  modoEdicion: boolean = false;

  // Catalog lists
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
 // lista_CatEntidadFederativa_Part: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio: CatMunicipioDTO[] = [];
 // lista_CatMunicipio_Part: CatMunicipioDTO[] = [];


  listaSexos = [
    { valor: 'H', descripcion: 'Hombre' },
    { valor: 'M', descripcion: 'Mujer' }
  ];

  // Filtered lists
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];
  //lista_CatMunicipioFiltrados_Part: CatMunicipioDTO[] = [];
  iCveProductor: number;

  // Propiedades para Predios
  listaPredios: PRONATLeerPredioActivoXProductorDTO[] = [];
  columnasPredios: string[] = ['ubicacion', 'cultivo', 'superficie', 'coordenadas', 'contacto', 'acciones'];

  listaProgramas: PRONATLeerProductorProgramasDTO[] = [];
  columnasProgramas: string[] = ['cDescProgramaPertenencia', 'dFechaInicio', 'dFechaFin', 'bActivo', 'acciones'];


  listaEstatusOperacion: PRONATCatEstatusOperacionDTO[] = [];


  listaGrupoIndigena: PRONATCatGrupoIndigenaDTO[] = [];
  listaLenguaIndigena: PRONATCatLenguaIndigenaDTO[] = [];
  listaRegimenAgrario: PRONATCatRegimenAgrarioDTO[] = [];
  listaTipoComercializacion: PRONATCatTipoComercializacionDTO[] = [];

  // Catálogos de categorías y cultivos
  lista_CatCategoriaCultivo: any[] = [];
  lista_CatCultivoSistema: any[] = [];
  lista_CatCultivoSistemaFiltrados: any[] = [];


  bVistaADDPredio: boolean = false;
  bVistaADDPrograma: boolean = false;
  bVistaDELETEPredio: boolean = false;
  bVistaDELETEPrograma: boolean = false;

  bDatosVerificados: boolean = false;
  listaECA: VDatosECADTO[] = [];

  PermisosEdicion: boolean = false;
  datosProductor: VDatosProductorDTO;
  // Override para permitir edición sin restricciones de UI
  esRolAdmin: boolean = false;


  constructor(
    private fb: FormBuilder,
    private _utilidadService: UtilidadService,
    private _pronatService: PRONATService,
    private _productorService: ProductorService,
    private _productoresService: ProductoresService,
    private _unidadesService: UnidadesService,
    private _catalogosService: CatalogosService,
    private _ecasService: ECASService,
    private _prediosService: PrediosService,
    private _programasService: ProgramasService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private router: Router,
    private analytics: AnalyticsService
  ) {
    this.iCveProductor = this.route.snapshot.params['id'] || window.history.state.numero;
    this.modoEdicion = !!this.iCveProductor;
  }

  async ngOnInit() {
    const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    this.loading = true;
    try {
      await this.inicializarFormulario();

      if (this.modoEdicion) {
        await this.cargarDatosProductor();
        await this.CargarDatosPredios();
        await this.cargarProgramas();
        await this.cargarDatosECAS();
      } else {
        this.productorForm.get('iCveEstatusOperacion')?.setValue(5);
      }

      this.setupFormListeners();
    } finally {
      this.loading = false;
    }

    let usuario = this._utilidadService.obtenerSesionUsuarioStorage()
    // Roles 0 y 6: edición sin restricciones en UI (botón habilitado)
    this.esRolAdmin = !!usuario && (usuario.iCveRol === 0 || usuario.iCveRol === 6);

    // Roles 0 y 6: sin restricciones, pueden modificar todo
    if (this.esRolAdmin) {
      // No aplicar ninguna restricción
      return;
    }

    // Solo preseleccionar/limitar por entidad del técnico (rol 1) cuando es ALTA (no edición)
    if (usuario.iCveRol === 1 && !this.modoEdicion) {
      this.productorForm.get('iCveEntidadFederativa')?.setValue(usuario.iCveEntidadFederativa);

      this.lista_CatEntidadFederativa = this.lista_CatEntidadFederativa.filter(entidad => entidad.iCveEntidadFederativa === usuario.iCveEntidadFederativa);
    }

    // Para roles distintos a 0 y 6, bloquear modificación de Entidad Federativa
    if (!this.esRolAdmin) {
      // Si es alta y no tiene valor aún, intenta prefijar con la EF del usuario
      if (!this.modoEdicion && !this.productorForm.get('iCveEntidadFederativa')?.value && usuario?.iCveEntidadFederativa) {
        this.productorForm.get('iCveEntidadFederativa')?.setValue(usuario.iCveEntidadFederativa);
      }
      this.productorForm.get('iCveEntidadFederativa')?.disable();
    }

    this.PermisosEdicion = this._utilidadService.obtenerPermisoDePagina('PRONAT_DatosProductor').bActualizacion;

  }

  async cargarDatosECAS() {
    try {

      const resultado = await lastValueFrom(
        this._productoresService.Leer_Lista_PRONAT_ECASxPRODUCTOR(this.iCveProductor)
      );

      //console.log(resultado);

      if (resultado && resultado.value) {
        this.listaECA = resultado.value;
      } else {
        this.listaECA = [];
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar ECAS', 'error');
    }

  }

  async cargarProgramas(): Promise<void> {
    try {


      const resultado = await lastValueFrom(
        this._productoresService.PRONAT_LeerProductorProgramasXProductor(this.iCveProductor)
      );

      if (resultado && resultado.value) {
        this.listaProgramas = resultado.value;
      } else {
        this.listaProgramas = [];
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar programas', 'error');
    }
  }

  async CargarDatosPredios(): Promise<void> {
    try {
      const filtro: PRONATLeerPredioActivoXProductorDTO = {
        iCveProductor: this.iCveProductor,
        iCveEstatusOperacion: 5 // Activo
      };

      const resultado = await lastValueFrom(
        this._prediosService.PRONAT_LeerPredioActivoXProductor(filtro)
      );

      if (resultado && resultado.value) {
        this.listaPredios = resultado.value;
      } else {
        this.listaPredios = [];
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar predios', 'error');
    }
  }

  async inicializarFormulario(): Promise<void> {
    this.productorForm = this.fb.group({
      iCveProductor: [null],
      iCveEntidadFederativa: [null, Validators.required],
      cDescEntidadFederativa: [{ value: '', disabled: false }],
      iCveMunicipio: [null, Validators.required],
      cDescMunicipio: [{ value: '', disabled: false }],
      // iCveEntidadFederativa_Part: [null, Validators.required],
      // cDescEntidadFederativa_Part: [{ value: '', disabled: false }],
      // iCveMunicipio_Part: [null, Validators.required],
      // cDescMunicipio_Part: [{ value: '', disabled: false }],
      cPrimerApellido: ['', Validators.required],
      cSegundoApellido: [''],
      cNombre: ['', Validators.required],
      cSexo: ['', Validators.required],
      cCURP: ['', [
        Validators.required,
        (control) => this._utilidadService.ValidarCURP(control.value)
      ]],
      cLocalidad_Comunidad: [''],
      iCveEstatusOperacion: [null],
      cDescEstatusOperacion: [{ value: '', disabled: false }],
      cTipoEstatusOperacion: [{ value: '', disabled: false }],
      iCveUsuarioRegistro: [null],
      dFechaRegistro: [{ value: null, disabled: true }],
      iCveUsuarioUltimaActualizacion: [null],
      iCveGrupoIndigena: [null],
      iCveLenguaIndigena: [null],
      iCveRegimenAgrario: ['', Validators.required],
      iCveTipoComercializacion: [null],
      dFechaUltimaActualizacion: [{ value: null, disabled: true }],
      bCreditoCosechandoS: [false],
      bSemillaEspecial: [false],
      bProductorInovador: [false],
      dFechaInicio: [null],
      dFechaBaja: [null],
      iCveCategoriaCultivo: [null, Validators.required],
      iCveCultivoSistema: [null, Validators.required],
    });

    try {
      const [
        entidades,
        lenguas,
        grupos,
        estatus,
        regimenAgrario,
        tipoComercializacion,
        categorias
      ] = await Promise.all([
        lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatLenguaIndigena()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatGrupoIndigena()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatEstatusOperacion('Productor')),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatRegimenAgrario()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatTipoComercializacion()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo())]);

      this.lista_CatEntidadFederativa = entidades.value || [];
      //this.lista_CatEntidadFederativa_Part = entidades.value || [];
      this.listaLenguaIndigena = lenguas.value || [];
      this.listaGrupoIndigena = grupos.value || [];
      this.listaEstatusOperacion = estatus.value || [];
      this.listaRegimenAgrario = regimenAgrario.value || [];
      this.listaTipoComercializacion = tipoComercializacion.value || [];

      console.log('Tipo Comercialización:', this.listaTipoComercializacion);
      this.lista_CatCategoriaCultivo = categorias.value || [];
      this.lista_CatCultivoSistemaFiltrados = [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }
  }

  private setupFormListeners(): void {
    // CURP validation
    this.productorForm.get('cCURP')?.valueChanges.subscribe(curp => {
      this.curpValida = this._utilidadService.ValidarCURP(curp);
    });

    // Estado change listener
    this.productorForm.get('iCveEntidadFederativa')?.valueChanges.subscribe(async (estadoId) => {
      if (estadoId) {
        const estado = this.lista_CatEntidadFederativa.find(e => e.iCveEntidadFederativa === estadoId);
        this.productorForm.get('cDescEntidadFederativa')?.setValue(estado?.cDescEntidadFederativa || '');
      }
      await this.cargarMunicipiosPorEstado();
    });

    // Municipio change listener
    this.productorForm.get('iCveMunicipio')?.valueChanges.subscribe(municipioId => {
      if (municipioId) {
        const municipio = this.lista_CatMunicipioFiltrados.find(m => m.iCveMunicipio === municipioId);
        this.productorForm.get('cDescMunicipio')?.setValue(municipio?.cDescMunicipio || '');
      }
    });


    // // Estado change listener para entidad particular
    // this.productorForm.get('iCveEntidadFederativa_Part')?.valueChanges.subscribe(async (estadoId) => {
    //   if (estadoId) {
    //     const estado = this.lista_CatEntidadFederativa_Part.find(e => e.iCveEntidadFederativa === estadoId);
    //     this.productorForm.get('cDescEntidadFederativa_Part')?.setValue(estado?.cDescEntidadFederativa || '');
    //   }
    //   await this.cargarMunicipiosPorEstado_Part(); // <-- CORREGIDO
    // });

    // // Municipio change listener
    // this.productorForm.get('iCveMunicipio_Part')?.valueChanges.subscribe(municipioId => {
    //   if (municipioId) {
    //     const municipio = this.lista_CatMunicipioFiltrados_Part.find(m => m.iCveMunicipio === municipioId);
    //     this.productorForm.get('cDescMunicipio_Part')?.setValue(municipio?.cDescMunicipio || '');
    //   }
    // });

    // Listener para categoría de cultivo
    this.productorForm.get('iCveCategoriaCultivo')?.valueChanges.subscribe(async (categoriaId) => {
      await this.cargarCultivosPorCategoria();
    });
  }

  async cargarCultivosPorCategoria(): Promise<void> {
    const categoriaId = this.productorForm.get('iCveCategoriaCultivo')?.value;
    if (!categoriaId) {
      this.lista_CatCultivoSistemaFiltrados = [];
      this.productorForm.get('iCveCultivoSistema')?.reset();
      return;
    }
    try {
      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistema(categoriaId));
      this.lista_CatCultivoSistema = cultivos.value || [];
      this.lista_CatCultivoSistemaFiltrados = this.lista_CatCultivoSistema;
      // Si el cultivo seleccionado ya no pertenece a la categoría, lo resetea
      const cultivoActual = this.productorForm.get('iCveCultivoSistema')?.value;
      if (cultivoActual && !this.lista_CatCultivoSistemaFiltrados.some(c => c.iCveCultivoSistema === cultivoActual)) {
        this.productorForm.get('iCveCultivoSistema')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos', 'error');
      this.lista_CatCultivoSistemaFiltrados = [];
      this.lista_CatCultivoSistema = [];
    }
  }

  async cargarDatosProductor(): Promise<void> {
    if (!this.iCveProductor) {
      this._utilidadService.mostrarAlerta('No se ha especificado un productor', 'error');
      return;
    }
    const responseVer = await firstValueFrom(
      this._productoresService.PRONAT_Leer_VerificarProductor(this.iCveProductor)
    );
    this.bDatosVerificados = responseVer.value;

    try {
      const respuesta = await firstValueFrom(
        this._productoresService.Leer_V_DatosProductor(this.iCveProductor)
      );
      this.datosProductor = respuesta.value as VDatosProductorDTO;
      console.log(this.datosProductor);

      if (this.datosProductor) {
        const fechaRegistro = this.datosProductor.dFechaRegistro ? new Date(this.datosProductor.dFechaRegistro) : null;
        const fechaActualizacion = this.datosProductor.dFechaUltimaActualizacion ? new Date(this.datosProductor.dFechaUltimaActualizacion) : null;

        this.productorForm.patchValue({
          ...this.datosProductor,
          dFechaRegistro: fechaRegistro,
          dFechaUltimaActualizacion: fechaActualizacion
        });

        this.productorForm.get('dFechaRegistro')?.disable();
        this.productorForm.get('dFechaUltimaActualizacion')?.disable();

        this.curpValida = this._utilidadService.ValidarCURP(this.datosProductor.cCURP);

        if (this.datosProductor.iCveEntidadFederativa) {
          await this.cargarMunicipiosPorEstado();
        }
        // if (this.datosProductor.iCveEntidadFederativa_Part) {
        //   await this.cargarMunicipiosPorEstado_Part();
        // }
        if (this.datosProductor.iCveCategoriaCultivo) {
          this.productorForm.get('iCveCategoriaCultivo')?.setValue(this.datosProductor.iCveCategoriaCultivo);
          await this.cargarCultivosPorCategoria();
        }
        if (this.datosProductor.iCveCultivoSistema) {
          this.productorForm.get('iCveCultivoSistema')?.setValue(this.datosProductor.iCveCultivoSistema);
        }
      } else {
        this._utilidadService.mostrarAlerta('No se encontraron datos del productor', 'warning');
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar datos del productor', 'error');
      console.error('Error loading productor data:', error);
    }
  }

  async cargarMunicipiosPorEstado(): Promise<void> {
    const estadoId = this.productorForm.get('iCveEntidadFederativa')?.value;

    if (!estadoId) {
      this.lista_CatMunicipioFiltrados = [];
      this.productorForm.get('iCveMunicipio')?.reset();
      this.productorForm.get('cDescMunicipio')?.reset();
      return;
    }

    this.loading = true;

    try {
      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
      this.lista_CatMunicipio = municipios.value || [];
      this.lista_CatMunicipioFiltrados = this.lista_CatMunicipio;

      const municipioActual = this.productorForm.get('iCveMunicipio')?.value;
      if (municipioActual && !this.lista_CatMunicipioFiltrados.some(m => m.iCveMunicipio === municipioActual)) {
        this.productorForm.get('iCveMunicipio')?.reset();
        this.productorForm.get('cDescMunicipio')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.loading = false;
    }
  }

  // async cargarMunicipiosPorEstado_Part(): Promise<void> {
  //   const estadoId = this.productorForm.get('iCveEntidadFederativa_Part')?.value;

  //   if (!estadoId) {
  //     this.lista_CatMunicipioFiltrados = [];
  //     this.productorForm.get('iCveMunicipio_Part')?.reset();
  //     this.productorForm.get('cDescMunicipio_Part')?.reset();
  //     return;
  //   }

  //   this.loading = true;

  //   try {
  //     const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
  //     this.lista_CatMunicipio_Part = municipios.value || [];
  //     this.lista_CatMunicipioFiltrados_Part = this.lista_CatMunicipio_Part;

  //     const municipioActual = this.productorForm.get('iCveMunicipio_Part')?.value;
  //     if (municipioActual && !this.lista_CatMunicipioFiltrados_Part.some(m => m.iCveMunicipio === municipioActual)) {
  //       this.productorForm.get('iCveMunicipio_Part')?.reset();
  //       this.productorForm.get('cDescMunicipio_Part')?.reset();
  //     }
  //   } catch (error) {
  //     this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
  //     console.error('Error loading municipalities:', error);
  //   } finally {
  //     this.loading = false;
  //   }
  // }

  marcarCamposComoTouched(): void {
    Object.values(this.productorForm.controls).forEach(control => {
      control.markAsTouched();
    });

    if (!this.productorForm.valid) {
      this.MostrarAlertaErrores();
    }

    console.log('Form invalid:', this.productorForm.invalid);
    console.log('Form errors:', this.productorForm.errors);
    console.log('Controles:', this.productorForm.controls);
  }

  // Accion del botón "Validar Campos": marca, muestra errores y enfoca el primero inválido
  validarCampos(): void {
    this.marcarCamposComoTouched();
    if (this.productorForm.invalid) {
      this.focusFirstInvalidControl();
    }
  }

  async MostrarAlertaErrores() {
    await Swal.fire({
      title: 'Errores',
      text: 'No se puede continuar con el guardado porque presenta errores. Verifique los campos marcados en rojo.',
      icon: 'error',
      showCancelButton: true,
      showConfirmButton: false,
      cancelButtonColor: '#d33',
      cancelButtonText: 'Cerrar',
    });
  }


  async guardarDatos(): Promise<void> {
    console.log('Guardando datos del productor...', this.productorForm.value);
    this.marcarCamposComoTouched();

    if (this.productorForm.invalid) {
      await this.MostrarAlertaErrores();
      this.focusFirstInvalidControl();
      return;
    }

    if (!this.curpValida) {
      this._utilidadService.mostrarAlerta('La CURP no es válida (formato inválido)', 'error');
      return;
    }

    if (this._utilidadService.EsCurpMenor(this.productorForm.value.cCURP)) {
      this._utilidadService.mostrarAlerta('La CURP no es válida (menor de edad)', 'error');
      return;
    }

    // Validación de letras de la CURP vs nombres
    const formValues = this.productorForm.getRawValue();

    debugger
    const curp = formValues.cCURP?.toUpperCase() || '';
    const primerApellido = formValues.cPrimerApellido?.toUpperCase() || '';
    const segundoApellido = formValues.cSegundoApellido?.toUpperCase() || '';
    const nombre = formValues.cNombre?.toUpperCase() || '';

    const getCurpLetters = (texto: string, tipo: 'primerApellido' | 'segundoApellido' | 'nombre') => {
      if (!texto) return 'X';
      const palabras = texto.split(' ');
      let primeraPalabra = palabras[0];
      const preposiciones = ['DA', 'DAS', 'DE', 'DEL', 'DER', 'DI', 'DIE', 'DD', 'Y', 'EL', 'LA', 'LOS', 'LAS', 'LE', 'LES', 'MAC', 'MC', 'VAN', 'VON'];
      if (preposiciones.includes(primeraPalabra) && palabras.length > 1) {
        primeraPalabra = palabras[1];
      }
      switch (tipo) {
        case 'primerApellido':
          const primeraLetra = primeraPalabra[0];
          const vocales = ['A', 'E', 'I', 'O', 'U'];
          for (let i = 1; i < primeraPalabra.length; i++) {
            if (vocales.includes(primeraPalabra[i])) {
              return primeraLetra + primeraPalabra[i];
            }
          }
          return primeraLetra + 'X';
        case 'segundoApellido':
          return primeraPalabra[0];
        case 'nombre':
          const nombresIgnorar = ['MARIA', 'JOSE', 'MA', 'J'];
          if (nombresIgnorar.includes(primeraPalabra) && palabras.length > 1) {
            return palabras[1][0];
          }
          return primeraPalabra[0];
      }
    };

    const letrasPrimerApellido = getCurpLetters(primerApellido, 'primerApellido');
    const letrasSegundoApellido = getCurpLetters(segundoApellido, 'segundoApellido');
    const letrasNombre = getCurpLetters(nombre, 'nombre');
    const curpIniciales = curp.substring(0, 4);
    const inicialesCalculadas = letrasPrimerApellido + letrasSegundoApellido + letrasNombre;

    if (curpIniciales !== inicialesCalculadas) {
      const confirmResult = await Swal.fire({
        title: 'Inconsistencia en los datos',
        html: `Los nombres y apellidos no coinciden con el formato oficial de la CURP.<br><br>
             <strong>CURP proporcionada:</strong> ${curp}<br>
             <strong>Primer Apellido (${letrasPrimerApellido}):</strong> ${primerApellido}<br>
             <strong>Segundo Apellido (${letrasSegundoApellido}):</strong> ${segundoApellido || 'N/A'}<br>
             <strong>Nombre (${letrasNombre}):</strong> ${nombre}<br><br>
             Las primeras 4 letras de la CURP deberían ser: <strong>${inicialesCalculadas}</strong><br><br>
             ¿Desea continuar con el guardado de todas formas?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, guardar igual',
        cancelButtonText: 'No, corregir'
      });
      if (!confirmResult.isConfirmed) {
        return;
      }
    }

    // Construir solo el objeto que el backend espera
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const datosProductor: any = {

      cNombre: formValues.cNombre,
      iCveEstatusOperacion: formValues.iCveEstatusOperacion ?? 5,
      iCveEntidadFederativa: formValues.iCveEntidadFederativa,
      iCveMunicipio: formValues.iCveMunicipio,
      iCveEntidadFederativa_Part: 0,//formValues.iCveEntidadFederativa_Part,
      iCveMunicipio_Part: 0,//formValues.iCveMunicipio_Part,
      cPrimerApellido: formValues.cPrimerApellido,
      cSegundoApellido: formValues.cSegundoApellido,
      cSexo: formValues.cSexo,
      cCURP: formValues.cCURP,
      cLocalidad_Comunidad: formValues.cLocalidad_Comunidad,
      iCveLenguaIndigena: formValues.iCveLenguaIndigena,
      iCveGrupoIndigena: formValues.iCveGrupoIndigena,
      iCveRegimenAgrario: formValues.iCveRegimenAgrario,
      iCveTipoComercializacion: formValues.iCveTipoComercializacion,
      cRFC: formValues.cRFC,
      bCreditoCosechandoS: formValues.bCreditoCosechandoS,
      bSemillaEspecial: formValues.bSemillaEspecial,
      bProductorInovador: formValues.bProductorInovador,
      dFechaBaja: formValues.dFechaBaja,
      dFechaInicio: formValues.dFechaInicio,
      iCveUsuarioRegistro: usuario.iCveUsuarioRegistro,
      iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
      iCveCategoriaCultivo: formValues.iCveCategoriaCultivo,
      iCveCultivoSistema: formValues.iCveCultivoSistema,
    };

    // Elimina campos nulos o vacíos si el backend no los requiere
    Object.keys(datosProductor).forEach(key => {
      if (datosProductor[key] === null || datosProductor[key] === '') {
        delete datosProductor[key];
      }
    });

    this.loading = true;
    try {
      let resultado: any;
      if (this.modoEdicion) {
        datosProductor.iCveProductor = formValues.iCveProductor;
        datosProductor.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
        resultado = await firstValueFrom(
          this._productoresService.PRONAT_Editar_V_DatosProductor(datosProductor)
        );
      } else {

        debugger
        datosProductor.iCveUsuarioRegistro = usuario.iCveUsuario;
        resultado = await firstValueFrom(
          this._productoresService.PRONAT_ADD_V_DatosProductor(datosProductor)
        );
      }

      if (resultado.value > 0) {
        const mensaje = `Productor ${this.modoEdicion ? 'actualizado' : 'creado'} correctamente`;
        await Swal.fire({
          title: 'Éxito',
          text: mensaje,
          icon: 'success',
          confirmButtonText: 'Aceptar'
        });

        if (!this.modoEdicion) {
          this.router.navigate(['/pages/PRONAT_TEC_ListaProd']);
        } else {
          this._utilidadService.mostrarAlerta(mensaje, 'success');
          await this.cargarDatosProductor();
        }
      } else {
        this._utilidadService.mostrarAlerta(resultado?.msg || 'Error al guardar', 'error');
      }
    } catch (error: any) {
      let msg = 'Error al guardar los datos';
      if (error?.error?.message) {
        msg += ': ' + error.error.message;
      } else if (error?.message) {
        msg += ': ' + error.message;
      }
      this._utilidadService.mostrarAlerta(msg, 'error');
      console.error(error);
    } finally {
      this.loading = false;
    }
  }

  // Dar de baja al productor: cambia estatus a 6 sin validaciones adicionales
  async darDeBajaProductor(): Promise<void> {
    if (!this.modoEdicion || !this.iCveProductor) {
      return;
    }

    const formValues = this.productorForm.getRawValue();
    const apellidos = [formValues.cPrimerApellido, formValues.cSegundoApellido].filter(Boolean).join(' ');
    const nombre = formValues.cNombre || '';
    const curp = formValues.cCURP ? ` (${formValues.cCURP})` : '';
    const name = (apellidos || nombre) ? `${apellidos ? apellidos + ', ' : ''}${nombre}${curp}` : this.iCveProductor;

    const confirm = await Swal.fire({
      title: 'Dar de baja productor',
      text: `Se dará de baja al productor ${name} y se deshabilitará su relación con el técnico y con las ECA asignadas. ¿Continuar?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, dar de baja',
      cancelButtonText: 'Cancelar'
    });

    if (!confirm.isConfirmed) return;

    this.loading = true;
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const formValues = this.productorForm.getRawValue();

      // Construir payload basado en el DTO existente, forzando estatus 6
      const datosProductor: any = {
        iCveProductor: this.iCveProductor,
        cNombre: formValues.cNombre,
        iCveEstatusOperacion: 6,
        iCveEntidadFederativa: formValues.iCveEntidadFederativa,
        iCveMunicipio: formValues.iCveMunicipio,
        cPrimerApellido: formValues.cPrimerApellido,
        cSegundoApellido: formValues.cSegundoApellido,
        cSexo: formValues.cSexo,
        cCURP: formValues.cCURP,
        cLocalidad_Comunidad: formValues.cLocalidad_Comunidad,
        iCveLenguaIndigena: formValues.iCveLenguaIndigena,
        iCveGrupoIndigena: formValues.iCveGrupoIndigena,
        iCveRegimenAgrario: formValues.iCveRegimenAgrario,
        iCveTipoComercializacion: formValues.iCveTipoComercializacion,
        cRFC: formValues.cRFC,
        bCreditoCosechandoS: formValues.bCreditoCosechandoS,
        bSemillaEspecial: formValues.bSemillaEspecial,
        bProductorInovador: formValues.bProductorInovador,
        dFechaBaja: formValues.dFechaBaja,
        dFechaInicio: formValues.dFechaInicio,
        iCveUsuarioRegistro: usuario?.iCveUsuarioRegistro,
        iCveUsuarioUltimaActualizacion: usuario?.iCveUsuario,
        iCveCategoriaCultivo: formValues.iCveCategoriaCultivo,
        iCveCultivoSistema: formValues.iCveCultivoSistema,
      };

      // Elimina campos nulos/indefinidos
      Object.keys(datosProductor).forEach(key => {
        if (datosProductor[key] === null || datosProductor[key] === undefined || datosProductor[key] === '') {
          delete datosProductor[key];
        }
      });

      const resp = await firstValueFrom(this._productorService.PRONAT_PRODUCTOR_CambioEstatus(datosProductor));
      if (resp && resp.status) {
        this.productorForm.get('iCveEstatusOperacion')?.setValue(6);
        // Limpiar relaciones con técnico y ECA
        try {
          const desasignPayload: any = { iCveProductor: this.iCveProductor, iCveUsuarioUltimaActualizacion: datosProductor.iCveUsuarioUltimaActualizacion };
          await firstValueFrom(this._productoresService.PRONAT_DesasignarProductorATecnico(desasignPayload));
        } catch (e) {
          console.warn('Error desasignando productor del técnico:', e);
        }

        try {
          const eliminarEcaPayload: any = { iCveProductor: this.iCveProductor, iCveUsuarioUltimaActualizacion: datosProductor.iCveUsuarioUltimaActualizacion };
          await firstValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarEcaPayload));
        } catch (e) {
          console.warn('Error eliminando relación ECA->Productor:', e);
        }

        await Swal.fire({
          title: 'Cambio realizado',
          text:  'El estatus del productor fue cambiado a Inactivo y se quitaron sus relaciones con ECA y técnico.',
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Aceptar'
        });
      } else {
        await Swal.fire({
          title: 'No se pudo realizar el cambio',
          text: (resp && resp.msg) || 'Ocurrió un error al actualizar el estatus.',
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Aceptar'
        });
      }
    } catch (error) {
      await Swal.fire({
        title: 'Error',
        text: 'Ocurrió un error al actualizar el estatus.',
        icon: 'error',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Aceptar'
      });
    } finally {
      this.loading = false;
    }
  }

  // Getter para controlar el estado del botón Guardar desde la plantilla
  get puedeGuardar(): boolean {
    // Si es admin (roles 0 o 6) siempre puede intentar guardar (validación corre al hacer clic)
    if (this.esRolAdmin) return true;
    // En otros casos, solo se bloquea por permisos de página
    return this.PermisosEdicion !== false;
  }

  // Enfoca el primer control inválido para facilitar la corrección
  private focusFirstInvalidControl(): void {
    const firstInvalidControlName = Object.keys(this.productorForm.controls)
      .find(key => this.productorForm.get(key)?.invalid);

    if (firstInvalidControlName) {
      const invalidControl = document.querySelector(`[formControlName="${firstInvalidControlName}"]`) as HTMLElement | null;
      if (invalidControl) {
        invalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = invalidControl.querySelector('input, textarea, select') as HTMLElement | null;
        (input || invalidControl).focus?.();
      }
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
      if (this.modoEdicion) {
        await this.cargarDatosProductor();
      } else {
        this.productorForm.reset();
        this.productorForm.get('iCveEstatusOperacion')?.setValue(5);
      }
    }
  }

  abrirModalPredio(predio?: PRONATLeerPredioActivoXProductorDTO): void {
    if (!this.iCveProductor) {
      this._utilidadService.mostrarAlerta('Primero debe guardar el productor', 'warning');
      return;
    }

    const dialogRef = this.dialog.open(ModalPredioComponent, {
      width: '90vw',
      maxWidth: '800px',
      height: '90vh',
      maxHeight: '800px',
      disableClose: true,
      panelClass: 'custom-modal-container',
      data: {
        iCveProductor: this.iCveProductor,
        predio: predio || null,
        datosProductor : this.datosProductor
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'guardado') {
        this.CargarDatosPredios();
      }
    });
  }

  async eliminarPredio(predio: PRONATLeerPredioActivoXProductorDTO): Promise<void> {
    const result = await Swal.fire({
      title: '¿Eliminar Predio?',
      text: `¿Está seguro que desea eliminar el predio de ${predio.cLocalidad_Comunidad}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      this.loading = true;
      try {
        const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
        predio.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
        const resultado = await firstValueFrom(
          this._prediosService.PRONAT_EliminarPredioXProductor(predio)
        );

        if (resultado.value) {
          this._utilidadService.mostrarAlerta('Predio eliminado correctamente', 'success');
          await this.CargarDatosPredios();
          await this.cargarDatosProductor(); // <--- Recarga los datos del productor
        } else {
          this._utilidadService.mostrarAlerta('No se pudo eliminar el predio', 'error');
        }
      } catch (error) {
        this._utilidadService.mostrarAlerta('Error al eliminar el predio', 'error');
      } finally {
        this.loading = false;
      }
    }
  }

  editarPredio(predio: PRONATLeerPredioActivoXProductorDTO): void {
    this.abrirModalPredio(predio);
  }





  //Métodos para Programas
  abrirModalPrograma(programa?: PRONATLeerProductorProgramasDTO): void {
    const dialogRef = this.dialog.open(ModalProgramasComponent, {
      disableClose: true,
      data: {
        iCveProductor: this.iCveProductor,
        programa: programa || null
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'guardado') {
        this.cargarProgramas();
      }
    });
  }

  async eliminarPrograma(programa: PRONATLeerProductorProgramasDTO): Promise<void> {
    const result = await Swal.fire({
      title: '¿Eliminar Programa?',
      text: `¿Está seguro que desea eliminar este programa?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      this.loading = true;
      try {
        const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
        programa.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
        const resultado = await firstValueFrom(
          this._programasService.PRONAT_EliminarProgramaXProductor(programa)
        );

        if (resultado.value > 0) {
          this._utilidadService.mostrarAlerta('Programa eliminado correctamente', 'success');
          await this.cargarProgramas();
          await this.cargarDatosProductor(); // <--- Recarga los datos del productor
        } else {
          this._utilidadService.mostrarAlerta('No se pudo eliminar el programa', 'error');
        }
      } catch (error) {
        this._utilidadService.mostrarAlerta('Error al eliminar el programa', 'error');
      } finally {
        this.loading = false;
      }
    }
  }

  editarPrograma(programa: PRONATLeerProductorProgramasDTO): void {
    this.abrirModalPrograma(programa);
  }

  async VerificarDatosProductor() {
    // Antes de validar en backend, asegúrate de que los obligatorios están completos
    this.marcarCamposComoTouched();
    if (this.productorForm.invalid) {
      await this.MostrarAlertaErrores();
      this.focusFirstInvalidControl();
      return; // No continuar si hay campos requeridos sin llenar
    }

    try {
      let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const productorDTO: PRONATProductorDTO = {
        iCveProductor: this.iCveProductor,
        cNombre: '',
        iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
      };

      // Llamar al servicio y esperar la respuesta
      const respuesta = await firstValueFrom(
        this._productoresService.PRONAT_VerificarProductor(productorDTO)
      );

      // Verificar la respuesta del backend
      if (!respuesta.status || !respuesta.value) {
        throw new Error(respuesta.msg || 'Error desconocido al verificar productor');
      }

      // Mostrar alerta de éxito
      Swal.fire({
        title: '¡Verificación exitosa!',
        text: respuesta.msg || 'Los datos del productor han sido verificados correctamente',
        icon: 'success',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#3085d6'
      }
      ).then(() => {
        // Recargar los datos del productor
        // this.cargarDatosProductor();
        this.bDatosVerificados = true;
      }
      );

    } catch (error) {
      // Mostrar alerta de error
      Swal.fire({
        title: 'Error en verificación',
        text: 'Ocurrió un problema al verificar los datos del productor: ' +
          ((error as any)?.error?.message || (error as Error).message),
        icon: 'error',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#d33'
      });
    }
  }


  EliminarRelacionECA(ecaIn: VDatosECADTO) {
    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    let eca: PRONATECAPRODUCTORDTO = {
      iCveProductor: this.iCveProductor,
      iCveECA: ecaIn.iCveECA,
    };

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
          eca.iCveEstatusOperacion = 10; // Marcar como inactivo en lugar de eliminar
          await firstValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eca));
          this._utilidadService.mostrarAlerta('Relación eliminada correctamente', 'success');
          await this.cargarDatosECAS(); // Recargar ECAs
          await this.cargarDatosProductor(); // Recargar datos del productor
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al eliminar la relación', 'error');
        } finally {
          this.loading = false;
          // Quita this.inicializarFormulario();
        }
      }
    });
  }



  // Reemplaza el método abrirseleccioneca() con:
  async abrirseleccioneca(): Promise<void> {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    const dialogRef = this.dialog.open(ModalSeleccionECAProductorComponent, {
      width: '850px',
      data: {
        iCveProductor: this.iCveProductor,
        listaECAsAsignadas: this.listaECA
      }
    });

    dialogRef.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        // Recargar las ECAs asignadas si se asignó una nueva
        this.loading = true;
        try {
          const ecas = await firstValueFrom(this._productoresService.Leer_Lista_PRONAT_ECASxPRODUCTOR(this.iCveProductor));
          this.listaECA = ecas.value || [];
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al actualizar la lista de ECAs', 'error');
        } finally {
          this.loading = false;
        }
      }
    });
  }
  get estatusSeleccionado() {
    return this.productorForm.get('iCveEstatusOperacion')?.value;
  }
}