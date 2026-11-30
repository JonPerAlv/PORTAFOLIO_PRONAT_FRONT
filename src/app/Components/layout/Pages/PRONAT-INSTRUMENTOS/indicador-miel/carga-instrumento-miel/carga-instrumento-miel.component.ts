import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { MielSistema } from 'src/app/Components/layout/Utilidades/constants/catalogos.constants';
import { IInstrumentoMielApiDTO } from 'src/app/Interfaces/instrumento-miel-api-dto';
import { InstrumentoMielApisDTO } from 'src/app/Interfaces/instrumento-miel-apis-dto';
import { IInstrumentoMielDTO } from 'src/app/Interfaces/instrumento-miel-dto';
import { CatSemillaDTO } from 'src/app/Interfaces/pronat-cat-semilla-dto';
import { EspeciesMeliponinosDTO, IInstrumentoMielApisMaterialAhumadorDTO, IInstrumentoMielApisPracticasAgroecologicasDTO, IInstrumentoMielMeliponinaEspecieDTO, IInstrumentoMielProductosDTO, IInstrumentoMielServiciosDTO, IncrementoColoniaDTO, MaterialAhumadorDTO, PracticasAgroecologicasDTO, PresenciaAgroquimicosDTO, PrimerColoniaDTO, ProductosDTO, RazaDTO, ServiciosDTO, TipoCajaDTO, TipoLimiteDTO, TipoMeliponarioDTO, TipoSistemaDTO, TratamientosDentroDTO, TratamientosFueraDTO, UbicacionMeliponarioDTO } from 'src/app/Interfaces/pronat-catalogs-instrumento-miel-dto';

import { CatLimiteRendimientoEntidadDTO } from 'src/app/Interfaces/cat-limite-rendimiento-entidad-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { InstrumentosService } from 'src/app/Services/instrumentos.service';
import Swal from 'sweetalert2';
import { ModalAgregarDetalleEspecieComponent } from '../modal-agregar-detalle-especie/modal-agregar-detalle-especie.component';
import { IInstrumentoMielMeliponinaDTO } from 'src/app/Interfaces/instrumento-miel-meliponina-dto';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-carga-instrumento-miel',
  templateUrl: './carga-instrumento-miel.component.html',
  styleUrls: ['./carga-instrumento-miel.component.css'],
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  standalone: false
})

export class CargaInstrumentoMielComponent {
  instrumentoForm: FormGroup;
  loading: boolean = false;

  lista_CatEspeciesMeliponinos: EspeciesMeliponinosDTO[] = [];
  lista_CatIncrementoColonia: IncrementoColoniaDTO[] = [];
  lista_CatLimites: CatLimiteRendimientoEntidadDTO[] = [];
  lista_CatTipoLimite: TipoLimiteDTO[] = [];
  lista_CatTipoSistema: TipoSistemaDTO[] = [];
  lista_CatMaterialAhumador: MaterialAhumadorDTO[] = [];
  lista_CatPresenciaAgroquimicos: PresenciaAgroquimicosDTO[] = [];
  lista_CatPrimerColonia: PrimerColoniaDTO[] = [];
  lista_CatProductos: ProductosDTO[] = [];
  lista_CatRaza: RazaDTO[] = [];
  lista_CatServicios: ServiciosDTO[] = [];
  lista_CatTipoCaja: TipoCajaDTO[] = [];
  lista_CatTipoMeliponario: TipoMeliponarioDTO[] = [];
  lista_CatTratamientosDentro: TratamientosDentroDTO[] = [];
  lista_CatTratamientosFuera: TratamientosFueraDTO[] = [];
  lista_CatUbicacionMeliponario: UbicacionMeliponarioDTO[] = [];
  lista_CatPracticasAgroecologicas: PracticasAgroecologicasDTO[] = [];
  selectedAssigned: PracticasAgroecologicasDTO[] = [];
  selectedAvailable: PracticasAgroecologicasDTO[] = [];
  availableProviders: PracticasAgroecologicasDTO[] = [];
  assignedProviders: PracticasAgroecologicasDTO[] = [];
  idBase: number = 0;
  idIntrumentoMiel: number = 0;
  idIntrumentoMielApi: number = 0;
  idInstrumentoAsignacion: number = 0;
  estatusInstrumento: number = 0;
  limiteRendimientoTransicion: number = 0;
  limiteRendimientoConvencional: number = 0;
  limiteProduccionConvencional: number = 0;
  iIdEntidadFederativa: number = 0;

  datosInstrumentoMiel: IInstrumentoMielDTO;
  datosInstrumentoMielApi: IInstrumentoMielApiDTO;
  datosInstrumentoMielMeliponina: IInstrumentoMielMeliponinaDTO;
  listaCamposReqrertidosAprobacion: string[] = [];
  diccionarioCamposErrores: Map<string, string> = new Map<string, string>();


  constructor(private fb: FormBuilder, private _utilidadService: UtilidadService, private _pronatCatalogService: CatalogosService,
    private instrumentoSrvc: InstrumentosService,
    private url: ActivatedRoute, private datePipe: DatePipe, private cdr: ChangeDetectorRef
  ) {
    this.url.paramMap.subscribe(param => {
      this.idIntrumentoMiel = Number(param.get("idInstrumento"));
      this.idInstrumentoAsignacion = Number(param.get("iCveInstrumentoAsignacion"));
    });

  }

  private ensureActiveControlsRequired(control: AbstractControl): void {
    // No-op to avoid programmatically adding Validators.required
    return;
  }

  cargarDicionarioErrores(): void {
    //this.diccionarioCamposErrores.set('iIdCicloAgricola', 'Ciclo Agrícola');
    //this.diccionarioCamposErrores.set('iIdTextura', 'Textura');



  }

  getCampoError(campo: string): string {
    return this.diccionarioCamposErrores.get(campo) || campo;
  }

  getAllErrors(): string[] {
    const errores: string[] = [];
    Object.keys(this.instrumentoMiel.controls).forEach(key => {

      const control = this.instrumentoMiel.get(key);
      if (control && control.invalid && control.errors) {
        errores.push(this.getCampoError(key));
      }
    });



    if (this.instrumentoMielApis.errors != undefined)
      Object.keys(this.instrumentoMielApis.errors).forEach(key => {
        errores.push(this.getCampoError(key));
      });



    return errores;
  }

  getListaCamposErrores(camposFaltantes: string[]): string[] {
    return camposFaltantes.map(campo => this.getCampoError(campo));
  }

  async completarInstrumento(): Promise<void> {

    this.instrumentoMiel.markAllAsTouched();
    this.instrumentoMielApis.markAllAsTouched();

    let camposFaltantes: string[] = [];

    Object.keys(this.instrumentoMiel.controls).forEach(key => {
      const control = this.instrumentoMiel.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });

        camposFaltantes.push(key);
      }

    });

    if (this.instrumentoForm.invalid || this.instrumentoMielApis.invalid) {
      //const errores = this.collectFormErrors(this.instrumentoForm);
      const errores = this.getAllErrors();
      console.log(this.instrumentoForm);
      const html = 'El formulario contiene campos inválidos o incompletos.<br>' + errores.join(', ');
      await Swal.fire({
        icon: 'warning',
        title: 'Errores de validación',
        html: html,
        confirmButtonColor: '#f44336'
      });
      return;
    }

    const listaCamposErrores = this.getListaCamposErrores(camposFaltantes);

    if (camposFaltantes.length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Por favor completa los campos obligatorios.',
        //text: 'Por favor completa los campos obligatorios: ' + camposFaltantes.join(', '),
        text: (camposFaltantes.length > 0 ? 'Revisa cada sección del instrumento para identificar los campos obligatorios que faltan por completar: ' + listaCamposErrores.join(', ') + '. ' : ''),
        confirmButtonColor: '#f44336'

      });
      return;
    }

    const result = await Swal.fire({
      title: '¿Deseas completar el instrumento?',
      text: 'Al completar, el instrumento quedará bloqueado hasta el siguiente ciclo de programación.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Completar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#4caf50',
      cancelButtonColor: '#f44336',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      this.loading = true;


      try {

        const instrumentoMielApis: InstrumentoMielApisDTO = {} as InstrumentoMielApisDTO;
        const datosInstrumento = this.instrumentoMiel.value as IInstrumentoMielDTO;
        const datosInstrumentoApi = this.instrumentoMielApis.value as IInstrumentoMielApiDTO;
        datosInstrumento.iIdInstrumentoMiel = this.idIntrumentoMiel;
        datosInstrumento.iIdProductoSubTipo = MielSistema.APIS;
        datosInstrumentoApi.iIdInstrumentoMiel = this.idIntrumentoMiel;
        datosInstrumentoApi.iIdIntMielApi = this.idIntrumentoMielApi;

        datosInstrumento.pronaT_InstrumentoMielProductos = this.getProductos(datosInstrumento.iIdProductos);
        datosInstrumento.pronaT_InstrumentoMielServicios = this.getServicios(datosInstrumento.iIdServicios);
        datosInstrumentoApi.pronaT_InstrumentoMielApisMaterialAhumador = this.getMaterial(datosInstrumentoApi.iIdMateriales);
        datosInstrumentoApi.pronaT_InstrumentoMielApisPracticasAgroecologicas = this.getPracticas(this.assignedProviders.map(practica => practica.iIdPractica));


        instrumentoMielApis.InstrumentoMiel = datosInstrumento;
        instrumentoMielApis.InstrumentoMielApi = datosInstrumentoApi;

        await firstValueFrom(this.instrumentoSrvc.CompletarInstrumentoAsignacionMielApi(instrumentoMielApis, this.idInstrumentoAsignacion));
        this.estatusInstrumento = 3;
        this.instrumentoForm.disable();
        Swal.fire({ icon: 'success', title: 'Instrumento Concluido', confirmButtonColor: '#4caf50' });
      } catch (error) {
        console.error('Error completando instrumento:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: error?.message || 'Ocurrió un error al completar el instrumento.', confirmButtonColor: '#f44336' });
      } finally {
        this.loading = false;
      }

    }

  }

  hasRequired(controlName: string): boolean {
    let esRequerido: boolean = false;
    if (this.listaCamposReqrertidosAprobacion.includes(controlName)) {
      const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoMiel.' + controlName) || this.instrumentoForm.get('instrumentoMielApis.' + controlName) || this.instrumentoForm.get(controlName);
      if (ctrl && (ctrl.value == null || ctrl.value === '' || (typeof ctrl.value === 'number' && isNaN(ctrl.value)))) {
        esRequerido = true;
      }
    }
    return esRequerido;
  }

  private collectFormErrors(control: AbstractControl, path: string = ''): string[] {
    const errors: string[] = [];
    if (control instanceof FormGroup) {
      const fg = control as FormGroup;
      Object.keys(fg.controls).forEach(key => {
        const child = fg.controls[key];
        const childPath = path ? `${path}.${key}` : key;
        errors.push(...this.collectFormErrors(child, childPath));
      });
      return errors;
    }
    if (control instanceof FormArray) {
      const fa = control as FormArray;
      fa.controls.forEach((c, idx) => {
        const childPath = `${path}[${idx}]`;
        errors.push(...this.collectFormErrors(c, childPath));
      });
      return errors;
    }
    if (control.invalid && control.enabled) {
      const firstKey = Object.keys(control.errors || {})[0];
      let msg = `${path}: ${firstKey}`;
      if (firstKey === 'required') msg = `${path}: Campo requerido`;
      else if (firstKey === 'pattern') msg = `${path}: Formato inválido`;
      errors.push(msg);
    }
    return errors;
  }

  get datosInstrumento() {
    return this.instrumentoForm.get('datosInstrumento') as FormArray;
  }

  get instrumentoMiel() {
    return this.instrumentoForm.get('instrumentoMiel') as FormArray;
  }

  get instrumentoMielApis() {
    return this.instrumentoForm.get('instrumentoMielApis') as FormArray;
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;

    await this.inicializarFormulario();
    await this.cargarDatosInstrumento();

    this.instrumentoMiel.get('iColoniasProduccion').valueChanges.subscribe(colonias => {
      // No ejecutar lógica que habilite controles si el instrumento está concluido/cancelado
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.rectificaColonias();
    });

    this.instrumentoMiel.get('iColoniasCrecimiento').valueChanges.subscribe(colonias => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.rectificaColonias();
    });

    this.instrumentoMiel.get('iIdProductos').valueChanges.subscribe(idProducto => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalProductosAprovechados(idProducto);
    });

    this.instrumentoMiel.get('iIdServicios').valueChanges.subscribe(idServicio => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalServiciosAprovechados(idServicio);
    });

    this.instrumentoMiel.get('iHombresParticipan').valueChanges.subscribe(iCantidad => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalParticipantes();
    });

    this.instrumentoMiel.get('iMujeresParticipan').valueChanges.subscribe(iCantidad => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalParticipantes();
    });

    this.instrumentoMiel.get('iHombresPoblacionIndigena').valueChanges.subscribe(iCantidad => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalIndigenas();
    });

    this.instrumentoMiel.get('iMujeresPoblacionIndigena').valueChanges.subscribe(iCantidad => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalIndigenas();
    });

    this.instrumentoMiel.get('iHombresJovenes').valueChanges.subscribe(iCantidad => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalJovenes();
    });

    this.instrumentoMiel.get('iMujeresJovenes').valueChanges.subscribe(iCantidad => {
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) return;
      this.totalJovenes();
    });

    this.loading = false;
  }

  async inicializarFormulario(): Promise<void> {
    this.instrumentoForm = this.fb.group({
      datosInstrumento: this.fb.group({
        cTecnico: ['',],
        cProductor: ['',],
        cEstado: ['',],
        cMunicipio: ['',],
        cLocalidad: ['',],
        cEca: ['',],
        cUbicacion: ['',],
        cRegimenPropiedad: ['',],
        fSuperficie: ['',]
      }),
      instrumentoMiel: this.fb.group({
        iColoniasProduccion: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iColoniasCrecimiento: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iRectificaColonias: [{ value: null, disabled: true }],
        fRendimientoColonia: [null, [this._utilidadService.decimalRangeValidator(0.05, 7)]],
        cJustificacionRendimiento: ['', Validators.maxLength(500)],
        fCostoProduccion: [null, [this._utilidadService.decimalRangeValidator(0, 10000)]],

        iIdProductos: [null,],
        iTotalProductos: [{ value: null, disabled: true }],
        iIdServicios: [null,],
        iTotalServicios: [{ value: null, disabled: true }],
        iProductosValorAgregado: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iTotalProductosServicios: [{ value: null, disabled: true }],

        fUtilidadGenerada: [null, [this._utilidadService.decimalRangeValidator(0, 1000000)]],
        fRelacionBenefiicoCosto: [null, [this._utilidadService.decimalRangeValidator(0, 5)]],
        iEmpleosPagados: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iPersonasNoRemuneradas: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iHombresParticipan: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iMujeresParticipan: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iTotalParticipantes: [{ value: null, disabled: true }],
        iHombresPoblacionIndigena: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iMujeresPoblacionIndigena: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iTotalPoblacionIndigena: [{ value: null, disabled: true }],
        iHombresJovenes: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iMujeresJovenes: [null, [this._utilidadService.integerRangeValidator(0, 500)]],
        iTotalJovenes: [{ value: null, disabled: true }],

      }),
      instrumentoMielApis: this.fb.group({
        iIdRaza: [null,],
        iTotalApiarios: [null,],
        iTotalApiariosTrashumantes: [null,],
        iColoniasApiarios: [null,],
        iIdMateriales: [null,],
        bPerdidasColonias: [false,],
        bRegistroColonias: [false,],
        bReconocimientoBuenasPracticas: [false,],
        bCertificacionBuenasPracticas: [false,],
        bCertificacionOrganica: [false,],
        iIdPresenciaAgroquimicos: [null,],
        iIdIncrementoColonia: [null,],
        bDivisionColonias: [false,],
        bAlimentacionComplementariaEnergetica: [false,],
        bAlimentacionComplementariaProteica: [false,],
        bAlimentaAbejasMiel: [false,],
        bCambioReina: [false,],

        bPresenciaVarroa: [false,],
        bPresenciaEscarabajo: [false,],
        bPresenciaPolilla: [false,],
        bPresenciaNosemosois: [false,],
        bPresenciaLoqueAmericana: [false,],
        bPresenciaCriaEsificada: [false,],
        bUsaQuimicos: [false,],
        bUsaNaturales: [false,],
        bAplicaQuimicoMaterial: [false,],
        bAplicaNaturalMaterial: [false,],
        iIdTratamientosDentro: [null,],
        iIdTratamientosFuera: [null,],


        /*
        iIdTextura: [null,],
        iPendiente: [null, [this._utilidadService.integerRangeValidator(0, 30)]],
        iPh: [null, [this._utilidadService.integerRangeValidator(0, 14)]],
        fRendimientoColonia: [null, [this._utilidadService.decimalRangeValidator(0.05, 7)]],
        fOrp: [null, [this._utilidadService.integerRangeValidator(0, 350)]],
        iMateriaOrganica: [null, [this._utilidadService.integerRangeValidator(0, 10)]],

        dFechaSiembra: [null,],
        dFechaCosecha: [null,],
        iIdEspecie: [null,],
        iIdSemilla: [null,],
        iIdCategoriaSemilla: [null,],
        iIdColorSemilla: [null,],
        iIdVariedadSemilla: [{ value: null, disabled: true }],
        cNombreComercial: ['', Validators.pattern('^[A-Z0-9\\- ]*$')],
        iIdHabitoCrecimiento: [null,],
        iIdRegimenHidrico: [null,],
        iIdArregloSiembra: [null,],
        iIdPorcentajeSiniestro: [null,],
        iIdTipoSiniestro: [{ value: null, disabled: true }],



        iIdDestinoProduccion1: [null,],
        fPorcentajeDestinoProduccion1: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        iIdDestinoProduccion2: [null,],
        fPorcentajeDestinoProduccion2: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        iIdDestinoProduccion3: [null,],
        fPorcentajeDestinoProduccion3: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        fPrecioVenta: [null, [this._utilidadService.decimalRangeValidator(1, 10000)]],
        fIngresosCultivo: [null,]
        */
      }),
      instrumentoMielMeliponina: this.fb.group({
      })
    });


    try {
      const [
        catalogosInstrumentoMiel,


      ] = await Promise.all([
        lastValueFrom(this._pronatCatalogService.Leer_Catalogos_Instrumento_Miel()),
      ]);


      this.lista_CatEspeciesMeliponinos = catalogosInstrumentoMiel.value.especiesMeliponinos;
      this.lista_CatIncrementoColonia = catalogosInstrumentoMiel.value.incrementoColonia;
      this.lista_CatLimites = catalogosInstrumentoMiel.value.limites;
      this.lista_CatTipoLimite = catalogosInstrumentoMiel.value.tiposLimite;
      this.lista_CatTipoSistema = catalogosInstrumentoMiel.value.tiposSistema;
      this.lista_CatMaterialAhumador = catalogosInstrumentoMiel.value.materialAhumador;
      this.lista_CatPresenciaAgroquimicos = catalogosInstrumentoMiel.value.presenciaAgroquimicos;
      this.lista_CatPrimerColonia = catalogosInstrumentoMiel.value.primerColonia;
      this.lista_CatProductos = catalogosInstrumentoMiel.value.productos;
      this.lista_CatRaza = catalogosInstrumentoMiel.value.razaApis;
      this.lista_CatServicios = catalogosInstrumentoMiel.value.servicios;
      this.lista_CatTipoCaja = catalogosInstrumentoMiel.value.tipoCaja;
      this.lista_CatTipoMeliponario = catalogosInstrumentoMiel.value.tipoMeliponario;
      this.lista_CatTratamientosDentro = catalogosInstrumentoMiel.value.tratamientosDentro;
      this.lista_CatTratamientosFuera = catalogosInstrumentoMiel.value.tratamientosFuera;
      this.lista_CatUbicacionMeliponario = catalogosInstrumentoMiel.value.ubicacionMeliponario;
      this.lista_CatPracticasAgroecologicas = catalogosInstrumentoMiel.value.practicasAgroecologicas;
      this.lista_CatProductos = this.lista_CatProductos.filter(p => p.iIdSistema == MielSistema.APIS);
      this.lista_CatServicios = this.lista_CatServicios.filter(p => p.iIdSistema == MielSistema.APIS);


      this.cargarDicionarioErrores();

    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }

  }

  async cargarDatosInstrumento(): Promise<void> {
    try {
      const datosInstrumentos = await firstValueFrom(this.instrumentoSrvc.Leer_InstrumentoMiel(this.idIntrumentoMiel, this.idInstrumentoAsignacion));
      //this.instrumentoCompleto = datosInstrumentos.value;
      this.datosInstrumentoMiel = datosInstrumentos.value.instrumentoMiel;
      this.datosInstrumentoMielApi = datosInstrumentos.value.instrumentoMielApi;
      this.datosInstrumentoMielMeliponina = datosInstrumentos.value.instrumentoMielMeliponina;
      this.datosInstrumento.patchValue(datosInstrumentos.value.datosInstrumento);
      this.instrumentoMiel.patchValue(datosInstrumentos.value.instrumentoMiel);
      this.instrumentoMielApis.patchValue(datosInstrumentos.value.instrumentoMielApi);
      this.idIntrumentoMielApi = datosInstrumentos.value.instrumentoMielApi.iIdIntMielApi;

      // Guardar estatus del instrumento y deshabilitar si está cancelado o completado
      this.estatusInstrumento = datosInstrumentos.value.datosInstrumento.iCveCatEstatusAsignacion ?? 0;
      if (this.estatusInstrumento === 4 || this.estatusInstrumento === 3) {
        console.warn('⚠️ INSTRUMENTO CANCELADO/COMPLETADO - Deshabilitando formulario');
        this.instrumentoForm.disable();
        
      }

      this.rectificaColonias();
      this.totalProductosAprovechados(this.datosInstrumentoMiel.iIdProductos);
      this.totalServiciosAprovechados(this.datosInstrumentoMiel.iIdServicios);
      this.totalParticipantes();
      this.totalIndigenas();
      this.totalJovenes();

      this.availableProviders = [...this.lista_CatPracticasAgroecologicas.filter(practica => practica.iIdSistema == 1)];
      this.assignedProviders = this.availableProviders.filter(practica => this.datosInstrumentoMielApi.pronaT_InstrumentoMielApisPracticasAgroecologicas.some(t => t.iIdPractica == practica.iIdPractica));
      this.availableProviders = this.availableProviders.filter(practica => !this.assignedProviders.some(ap => ap.iIdPractica == practica.iIdPractica));


      var isMinimo: number = Math.max(...this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.map(p => p.iIdMielMeliponinaEspecie)) + 1;
      if (isMinimo == Infinity || isMinimo == -Infinity || isMinimo == undefined || isMinimo == 0)
        isMinimo = Math.floor(Math.random() * 1000);
      this.idBase = Math.floor(Math.random() * (isMinimo + 1)) + (isMinimo + 50);

      // Aplicar validadores de límites según la entidad (rendimiento / costo)
      this.iIdEntidadFederativa = datosInstrumentos.value.datosInstrumento.iCveEntidadFederativa;
      const limiteEntidad = this.lista_CatLimites.find(l => l.iIdCveEntidad == this.iIdEntidadFederativa);
      if (limiteEntidad != undefined) {
        this.limiteRendimientoTransicion = limiteEntidad.fRendimientoTransicion;
        this.limiteRendimientoConvencional = limiteEntidad.fRendimientoConvencional;
        this.limiteProduccionConvencional = limiteEntidad.fCostoProduccionConvencional;

        const validatorLimiteRendimientoConvencional: any = this._utilidadService.decimalRangeValidator(0.05, this.limiteRendimientoConvencional);
        const validatorLimiteProduccionConvencional: any = this._utilidadService.decimalRangeValidator(0, this.limiteProduccionConvencional);

        const rendimientoColonia = this.instrumentoMiel.get('fRendimientoColonia');
        const costoProduccion = this.instrumentoMiel.get('fCostoProduccion');

        if (rendimientoColonia != undefined) {
          if (!rendimientoColonia.hasValidator || !rendimientoColonia.hasValidator(validatorLimiteRendimientoConvencional)) {
            rendimientoColonia.addValidators(validatorLimiteRendimientoConvencional);
          }
        }
        if (costoProduccion != undefined) {
          if (!costoProduccion.hasValidator || !costoProduccion.hasValidator(validatorLimiteProduccionConvencional)) {
            costoProduccion.addValidators(validatorLimiteProduccionConvencional);
          }
        }
        rendimientoColonia?.updateValueAndValidity({ emitEvent: false });
        costoProduccion?.updateValueAndValidity({ emitEvent: false });
      }


    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos del instrumento', 'error');
      console.error('Error loading technician data:', error);
    }
  }

  async guardarDatos(): Promise<void> {
    // Verificar si el instrumento está cancelado o completado
    if (this.estatusInstrumento === 4) {
      Swal.fire({ icon: 'warning', title: 'Instrumento Cancelado', text: 'No se puede guardar un instrumento cancelado.', confirmButtonColor: '#3085d6' });
      return;
    }
    if (this.estatusInstrumento === 3) {
      Swal.fire({ icon: 'success', title: 'Instrumento Concluido', text: 'No se puede modificar un instrumento concluido.', confirmButtonColor: '#4caf50' });
      return;
    }

    // Do not add required validators programmatically
    this.instrumentoForm.markAllAsTouched();
    if (this.instrumentoForm.invalid) {
      const errores = this.collectFormErrors(this.instrumentoForm);
      const html = errores.length > 0 ? errores.map(e => `<div>- ${e}</div>`).join('') : 'El formulario contiene campos inválidos o incompletos.';
      await Swal.fire({
        icon: 'warning',
        title: 'Errores de validación',
        html: html,
        confirmButtonColor: '#f44336'
      });
      return;
    }

    this.loading = true;
    const instrumentoMielApis: InstrumentoMielApisDTO = {} as InstrumentoMielApisDTO;
    const datosInstrumento = this.instrumentoMiel.value as IInstrumentoMielDTO;
    const datosInstrumentoApi = this.instrumentoMielApis.value as IInstrumentoMielApiDTO;
    datosInstrumento.iIdInstrumentoMiel = this.idIntrumentoMiel;
    datosInstrumento.iIdProductoSubTipo = MielSistema.APIS;
    datosInstrumentoApi.iIdInstrumentoMiel = this.idIntrumentoMiel;
    datosInstrumentoApi.iIdIntMielApi = this.idIntrumentoMielApi;

    datosInstrumento.pronaT_InstrumentoMielProductos = this.getProductos(datosInstrumento.iIdProductos);
    datosInstrumento.pronaT_InstrumentoMielServicios = this.getServicios(datosInstrumento.iIdServicios);
    datosInstrumentoApi.pronaT_InstrumentoMielApisMaterialAhumador = this.getMaterial(datosInstrumentoApi.iIdMateriales);
    datosInstrumentoApi.pronaT_InstrumentoMielApisPracticasAgroecologicas = this.getPracticas(this.assignedProviders.map(practica => practica.iIdPractica));


    instrumentoMielApis.InstrumentoMiel = datosInstrumento;
    instrumentoMielApis.InstrumentoMielApi = datosInstrumentoApi;



    //datosInstrumento.pronaT_EtapaPracticaMiel = this.datosInstrumentoMiel.pronaT_EtapaPracticaMiel;
    //datosInstrumento.pronaT_InstrumentoMielTiposSiniestro = this.getTipoSiniestros(datosInstrumento.iIdTipoSiniestro);
    console.log(instrumentoMielApis);

    await firstValueFrom(this.instrumentoSrvc.ActualizarInstrumentoMiel(instrumentoMielApis, this.idInstrumentoAsignacion));
    await this.cargarDatosInstrumento();
    this.loading = false;
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Instrumento actualizado correctamente',
      confirmButtonColor: '#3085d6'
    });

  }

  rectificaColonias(): void {
    const ctrlColoniasProduccion = this.instrumentoMiel.get('iColoniasProduccion');
    const ctrlColoniasCrecimiento = this.instrumentoMiel.get('iColoniasCrecimiento');
    const ctrlRectificaColonias = this.instrumentoMiel.get('iRectificaColonias');

    if (ctrlColoniasCrecimiento != undefined && ctrlColoniasProduccion != undefined && ctrlRectificaColonias != undefined) {
      const colProd: number = Number(ctrlColoniasProduccion.value);
      const colCre: number = Number(ctrlColoniasCrecimiento.value);
      ctrlRectificaColonias.setValue(colProd + colCre);
    }

  }

  totalProductosAprovechados(idsProducto: number[]): void {
    const ctrlTotalProductos = this.instrumentoMiel.get('iTotalProductos');
    const ctrlTotalProductosServicios = this.instrumentoMiel.get('iTotalProductosServicios');
    const ctrlIdsServicios = this.instrumentoMiel.get('iIdServicios');
    const totalProductos = idsProducto.length;
    if (ctrlTotalProductos != undefined) {
      ctrlTotalProductos.setValue(totalProductos);
    }

    if (ctrlTotalProductosServicios != undefined && ctrlIdsServicios != undefined) {
      const totalServicios = ctrlIdsServicios.value ? ctrlIdsServicios.value.length : 0;
      ctrlTotalProductosServicios.setValue(totalProductos + totalServicios);
    }
  }

  totalServiciosAprovechados(idsServicios: number[]): void {
    const ctrlTotalServicios = this.instrumentoMiel.get('iTotalServicios');
    const ctrlTotalProductosServicios = this.instrumentoMiel.get('iTotalProductosServicios');
    const ctrlIdsProducto = this.instrumentoMiel.get('iIdProductos');
    if (ctrlTotalServicios != undefined) {
      ctrlTotalServicios.setValue(idsServicios.length);
    }
    if (ctrlTotalProductosServicios != undefined && ctrlIdsProducto != undefined) {
      const totalProductos = ctrlIdsProducto.value ? ctrlIdsProducto.value.length : 0;
      ctrlTotalProductosServicios.setValue(totalProductos + idsServicios.length);
    }
  }

  totalParticipantes(): void {
    const ctrlTotalParticipantes = this.instrumentoMiel.get('iTotalParticipantes');
    const iHombresParticipan = this.instrumentoMiel.get('iHombresParticipan');
    const iMujeresParticipan = this.instrumentoMiel.get('iMujeresParticipan');
    const iCantidad = (iHombresParticipan?.value || 0) + (iMujeresParticipan?.value || 0);
    if (ctrlTotalParticipantes != undefined) {
      ctrlTotalParticipantes.setValue(iCantidad);
    }
  }

  totalIndigenas(): void {
    const ctrlTotalParticipantes = this.instrumentoMiel.get('iTotalPoblacionIndigena');
    const iHombresIndigenas = this.instrumentoMiel.get('iHombresPoblacionIndigena');
    const iMujeresIndigenas = this.instrumentoMiel.get('iMujeresPoblacionIndigena');
    const iCantidad = (iHombresIndigenas?.value || 0) + (iMujeresIndigenas?.value || 0);
    if (ctrlTotalParticipantes != undefined) {
      ctrlTotalParticipantes.setValue(iCantidad);
    }
  }


  totalJovenes(): void {
    const ctrlTotalJovenes = this.instrumentoMiel.get('iTotalJovenes');
    const iHombresJovenes = this.instrumentoMiel.get('iHombresJovenes');
    const iMujeresJovenes = this.instrumentoMiel.get('iMujeresJovenes');
    const iCantidad = (iHombresJovenes?.value || 0) + (iMujeresJovenes?.value || 0);
    if (ctrlTotalJovenes != undefined) {
      ctrlTotalJovenes.setValue(iCantidad);
    }
  }


  getServicios(iIdsServicios: number[]) {
    let servicios: IInstrumentoMielServiciosDTO[] = [];
    if (iIdsServicios != undefined) {
      iIdsServicios.forEach((servicio) => {
        const existeServicio = this.datosInstrumentoMiel.pronaT_InstrumentoMielServicios.find(t => t.iIdServicio == servicio);
        const nuevoServicio: IInstrumentoMielServiciosDTO = {
          iIdInstrumentoMiel: this.datosInstrumentoMiel.iIdInstrumentoMiel,
          iIdInstrumentoMielServicio: 0,
          iIdServicio: servicio
        }
        if (existeServicio != undefined) {
          nuevoServicio.iIdInstrumentoMielServicio = existeServicio.iIdInstrumentoMielServicio;
        }
        servicios.push(nuevoServicio);
      })
    }
    return servicios;
  }

  getProductos(iIdsProductos: number[]) {
    let productos: IInstrumentoMielProductosDTO[] = [];
    if (iIdsProductos != undefined) {
      iIdsProductos.forEach((producto) => {
        const existeProducto = this.datosInstrumentoMiel.pronaT_InstrumentoMielProductos.find(t => t.iIdProducto == producto);
        const nuevoProducto: IInstrumentoMielProductosDTO = {
          iIdInstrumentoMiel: this.datosInstrumentoMiel.iIdInstrumentoMiel,
          iIdInstrumentoMielProducto: 0,
          iIdProducto: producto
        }
        if (existeProducto != undefined) {
          nuevoProducto.iIdInstrumentoMielProducto = existeProducto.iIdInstrumentoMielProducto;
        }
        productos.push(nuevoProducto);
      })
    }
    return productos;
  }

  getMaterial(iIdsMateriales: number[]) {
    let materiales: IInstrumentoMielApisMaterialAhumadorDTO[] = [];
    if (iIdsMateriales != undefined) {
      iIdsMateriales.forEach((material) => {
        const existeMaterial = this.datosInstrumentoMielApi.pronaT_InstrumentoMielApisMaterialAhumador.find(t => t.iIdMaterial == material);
        const nuevoMaterial: IInstrumentoMielApisMaterialAhumadorDTO = {
          iIdInstrumentoMielApis: this.datosInstrumentoMielApi.iIdIntMielApi,
          iIdInstrumentoMielApisMaterialAhumador: 0,
          iIdMaterial: material
        }
        if (existeMaterial != undefined) {
          nuevoMaterial.iIdInstrumentoMielApisMaterialAhumador = existeMaterial.iIdInstrumentoMielApisMaterialAhumador;
        }
        materiales.push(nuevoMaterial);
      })
    }
    return materiales;
  }

  getPracticas(iIdsPracticas: number[]) {
    let practicas: IInstrumentoMielApisPracticasAgroecologicasDTO[] = [];
    if (iIdsPracticas != undefined) {
      iIdsPracticas.forEach((practica) => {
        const existePractica = this.datosInstrumentoMielApi.pronaT_InstrumentoMielApisPracticasAgroecologicas.find(t => t.iIdPractica == practica);
        const nuevaPractica: IInstrumentoMielApisPracticasAgroecologicasDTO = {
          iIdIntMielApi: this.datosInstrumentoMielApi.iIdIntMielApi,
          iIdIntMielApiPractica: 0,
          iIdPractica: practica
        }
        if (existePractica != undefined) {
          nuevaPractica.iIdIntMielApiPractica = existePractica.iIdIntMielApiPractica;
        }
        practicas.push(nuevaPractica);
      })
    }
    return practicas;
  }



  toggleSelection(provider: any, listType: 'available' | 'assigned') {
    let selectedList = listType === 'available'
      ? this.selectedAvailable
      : this.selectedAssigned;

    selectedList.splice(0, selectedList.length);
    selectedList.push(provider);
    /*
        const index = selectedList.findIndex(p => p.iIdPractica === provider.iIdPractica);
    
        if (index > -1) {
          selectedList.splice(index, 1);
        } else {
          selectedList.push(provider);
        }
          */
  }


  get filteredAvailableProviders() {
    return this.availableProviders;
  }

  get filteredAssignedProviders() {
    return this.assignedProviders;
  }

  async drop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {


      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }
    //this.clearSelections();
  }


  moveSelectedToAvailable() {
    if (this.selectedAssigned.length === 0) return;
    this.transferItems(
      [...this.selectedAssigned],
      { id: 'assignedList', data: this.assignedProviders },
      { id: 'availableList', data: this.availableProviders }
    );
    this.clearSelections();

  }

  moveSelectedToAssigned() {
    if (this.selectedAvailable.length === 0) return;

    this.transferItems(
      [...this.selectedAvailable],
      { id: 'availableList', data: this.availableProviders },
      { id: 'assignedList', data: this.assignedProviders }
    );
    //this.clearSelections();
  }


  transferItems(items: any[], from: any, to: any) {
    const fromData = [...from.data];
    const toData = [...to.data];

    items.forEach(item => {
      const index = fromData.findIndex(p => p.iIdPractica === item.iIdPractica);
      if (index > -1) {
        fromData.splice(index, 1);
        toData.push(item);


      }
    });

    // Actualizar las listas inmediatamente
    from.data = fromData;
    to.data = toData;
  }

  clearSelections() {
    this.selectedAvailable = [];
    this.selectedAssigned = [];
  }

  isSelected(provider: any, listType: 'available' | 'assigned'): boolean {
    const selectedList = listType === 'available'
      ? this.selectedAvailable
      : this.selectedAssigned;

    return selectedList.some(p => p.iIdPractica === provider.iIdPractica);
  }

  editarDatos() {

    Object.keys(this.instrumentoMiel.controls).forEach(key => {
      const control = this.instrumentoMiel.get(key);
      if (this.hasRequired(key)) {
        control?.removeValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        control?.markAsTouched();
      }



    });

  }



}
