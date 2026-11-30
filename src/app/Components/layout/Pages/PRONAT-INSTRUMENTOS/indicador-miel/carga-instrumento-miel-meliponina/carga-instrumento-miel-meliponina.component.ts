import { Component } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CatLimiteRendimientoEntidadDTO } from 'src/app/Interfaces/cat-limite-rendimiento-entidad-dto';
import { IInstrumentoMielDTO } from 'src/app/Interfaces/instrumento-miel-dto';
import { IInstrumentoMielMeliponinaDTO } from 'src/app/Interfaces/instrumento-miel-meliponina-dto';
import { EspeciesMeliponinosDTO, IInstrMielMeliTratDentroDTO, IInstrMielMeliTratFueraDTO, IInstrumentoMielMeliponinaEspecieDTO, IInstrumentoMielMeliponinaPracticasAgroecologicasDTO, IInstrumentoMielProductosDTO, IInstrumentoMielServiciosDTO, IncrementoColoniaDTO, MaterialAhumadorDTO, PlagaDTO, PracticasAgroecologicasDTO, PresenciaAgroquimicosDTO, PrimerColoniaDTO, ProductosDTO, RazaDTO, ServiciosDTO, TipoCajaDTO, TipoLimiteDTO, TipoMeliponarioDTO, TipoSistemaDTO, TratamientosDentroDTO, TratamientosFueraDTO, UbicacionMeliponarioDTO } from 'src/app/Interfaces/pronat-catalogs-instrumento-miel-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { InstrumentosService } from 'src/app/Services/instrumentos.service';
import Swal from 'sweetalert2';
import { ModalAgregarDetalleEspecieComponent } from '../modal-agregar-detalle-especie/modal-agregar-detalle-especie.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { InstrumentoMielMeliponinasDTO } from 'src/app/Interfaces/instrumento-miel-apis-dto';
import { MielSistema } from 'src/app/Components/layout/Utilidades/constants/catalogos.constants';

@Component({
  selector: 'app-carga-instrumento-miel-meliponina',
  templateUrl: './carga-instrumento-miel-meliponina.component.html',
  styleUrl: './carga-instrumento-miel-meliponina.component.css',
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  standalone: false
})
export class CargaInstrumentoMielMeliponinaComponent {

  instrumentoForm: FormGroup;
  loading: boolean = false;
  idBase: number = 0;
  idIntrumentoMielMeliponina: number = 0;
  estatusInstrumento: number = 0;
  idIntrumentoMiel: number = 0;
  idIntrumentoMielApi: number = 0;
  idInstrumentoAsignacion: number = 0;
  datosInstrumentoMiel: IInstrumentoMielDTO;
  datosInstrumentoMielMeliponina: IInstrumentoMielMeliponinaDTO;
  selectedAssigned: PracticasAgroecologicasDTO[] = [];
  selectedAvailable: PracticasAgroecologicasDTO[] = [];
  availableProviders: PracticasAgroecologicasDTO[] = [];
  assignedProviders: PracticasAgroecologicasDTO[] = [];
  lista_CatEspeciesMeliponinos: EspeciesMeliponinosDTO[] = [];
  lista_CatIncrementoColonia: IncrementoColoniaDTO[] = [];
  lista_CatIncrementoColoniaMeliponina: IncrementoColoniaDTO[] = [];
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
  lista_CatTratamientosDentroCaja: TratamientosDentroDTO[] = [];
  lista_CatTratamientosFueraCaja: TratamientosFueraDTO[] = [];
  lista_CatUbicacionMeliponario: UbicacionMeliponarioDTO[] = [];
  lista_CatPracticasAgroecologicas: PracticasAgroecologicasDTO[] = [];
  lista_CatPlagas: PlagaDTO[] = [];
  diccionarioCamposErrores: Map<string, string> = new Map<string, string>();
  displayedColumns: string[] = [
    'cNombreEspecie',
    'cDescTipoCaja',
    'cTipoCaja',
    'iColoniasEspecie',
    'cDescPrimerColonia',
    'actions'

  ];

  listaCamposReqrertidosAprobacion: string[] = [
    'iIdCicloAgricola',


  ];

  constructor(private fb: FormBuilder, private _utilidadService: UtilidadService, private _pronatCatalogService: CatalogosService,
    private instrumentoSrvc: InstrumentosService, private url: ActivatedRoute, private dialog: MatDialog) {

    this.url.paramMap.subscribe(param => {
      this.idIntrumentoMiel = Number(param.get("idInstrumento"));
      this.idInstrumentoAsignacion = Number(param.get("iCveInstrumentoAsignacion"));
    });

  }

  cargarDicionarioErrores(): void {
    //this.diccionarioCamposErrores.set('iIdCicloAgricola', 'Ciclo Agrícola');
    //this.diccionarioCamposErrores.set('iIdTextura', 'Textura');



  }

  get datosInstrumento() {
    return this.instrumentoForm.get('datosInstrumento') as FormArray;
  }

  get instrumentoMiel() {
    return this.instrumentoForm.get('instrumentoMiel') as FormArray;
  }

  get instrumentoMielMeliponina() {
    return this.instrumentoForm.get('instrumentoMielMeliponina') as FormArray;
  }

  get filteredAvailableProviders() {
    return this.availableProviders;
  }

  get filteredAssignedProviders() {
    return this.assignedProviders;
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
        cCURPTecnico: ['',],
        cProductor: ['',],
        cCURPProductor: ['',],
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
      instrumentoMielMeliponina: this.fb.group({
        iIdTipoMeliponario: [null,],
        iIdUbicacionMeliponario: [null,],
        bEfectoAgroquimico: [null,],
        iIdPresenciaAgroquimico: [null,],
        bBitacoraMiel: [null,],
        bPerdidaColonia: [null,],
        iIdIncrementaColonia: [null,],
        bDivisionColonia: [null,],
        bExtraccionColonia: [null,],
        bTrampeoColonia: [null,],
        bAlimentaAbeja: [null,],
        bAlimentacionEnergetica: [null,],
        bAlimentacionProteica: [null,],
        iIdPlaga: [null,],
        bUsaProdQuimicos: [null,],
        bUsaProdNaturales: [null,],
        bMetodoDiagnosticoCria: [null,],
        bMetodoDiagnosticoAbeja: [null,],
        bRutinaPrevencionPlaga: [null,],
        bAlasDeformes: [null,],
        bComportamientoAtipico: [null,],
        bCeldaCaracInusual: [null,],
        iIdTratamientoDentro: [null,],
        iIdTratamientoFuera: [null,],
        iIdsTratamientosDentro: [null,],
        iIdsTratamientosFuera: [null,],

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
      this.lista_CatIncrementoColoniaMeliponina = catalogosInstrumentoMiel.value.incrementoColoniaMeliponina;
      this.lista_CatPlagas = catalogosInstrumentoMiel.value.plagas;
      this.lista_CatTratamientosDentroCaja = catalogosInstrumentoMiel.value.tratamientosDentroCaja;
      this.lista_CatTratamientosFueraCaja = catalogosInstrumentoMiel.value.tratamientosFueraCaja;
      this.lista_CatProductos = this.lista_CatProductos.filter(p => p.iIdSistema == MielSistema.MELIPONINOS);
      this.lista_CatServicios = this.lista_CatServicios.filter(p => p.iIdSistema == MielSistema.MELIPONINOS);

      this.cargarDicionarioErrores();

    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }
  }

  async cargarDatosInstrumento(): Promise<void> {
    try {
      const datosInstrumentos = await firstValueFrom(this.instrumentoSrvc.Leer_InstrumentoMielMeliponina(this.idIntrumentoMiel, this.idInstrumentoAsignacion));
      //this.instrumentoCompleto = datosInstrumentos.value;
      this.datosInstrumentoMiel = datosInstrumentos.value.instrumentoMiel;

      this.datosInstrumentoMielMeliponina = datosInstrumentos.value.instrumentoMielMeliponina;
      this.datosInstrumento.patchValue(datosInstrumentos.value.datosInstrumento);
      this.instrumentoMiel.patchValue(datosInstrumentos.value.instrumentoMiel);
      this.instrumentoMielMeliponina.patchValue(datosInstrumentos.value.instrumentoMielMeliponina);
      this.idIntrumentoMielMeliponina = datosInstrumentos.value.instrumentoMielMeliponina.iIdInstMielMeliponina;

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

      this.availableProviders = [...this.lista_CatPracticasAgroecologicas.filter(practica => practica.iIdSistema == MielSistema.MELIPONINOS)];
      this.assignedProviders = this.availableProviders.filter(practica => this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaPracticasAgroecologicas.some(t => t.iIdPractica == practica.iIdPractica));
      this.availableProviders = this.availableProviders.filter(practica => !this.assignedProviders.some(ap => ap.iIdPractica == practica.iIdPractica));


      var isMinimo: number = Math.max(...this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.map(p => p.iIdMielMeliponinaEspecie)) + 1;
      if (isMinimo == Infinity || isMinimo == -Infinity || isMinimo == undefined || isMinimo == 0)
        isMinimo = Math.floor(Math.random() * 1000);
      this.idBase = Math.floor(Math.random() * (isMinimo + 1)) + (isMinimo + 50);




    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos del instrumento', 'error');
      console.error('Error loading technician data:', error);
    }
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
    // FormControl
    if (control.invalid && control.enabled) {
      const firstKey = Object.keys(control.errors || {})[0];
      let msg = `${path}: ${firstKey}`;
      if (firstKey === 'required') msg = `${path}: Campo requerido`;
      else if (firstKey === 'pattern') msg = `${path}: Formato inválido`;
      errors.push(msg);
    }
    return errors;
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
    const instrumentoMielMeliponina: InstrumentoMielMeliponinasDTO = {} as InstrumentoMielMeliponinasDTO;
    const datosInstrumento = this.instrumentoMiel.value as IInstrumentoMielDTO;
    const datosInstrumentoMeliponina = this.instrumentoMielMeliponina.value as IInstrumentoMielMeliponinaDTO;
    datosInstrumento.iIdInstrumentoMiel = this.idIntrumentoMiel;
    datosInstrumento.iIdProductoSubTipo = MielSistema.MELIPONINOS;
    datosInstrumentoMeliponina.iIdInstrumentoMiel = this.idIntrumentoMiel;
    datosInstrumentoMeliponina.iIdInstMielMeliponina = this.idIntrumentoMielMeliponina;

    datosInstrumento.pronaT_InstrumentoMielProductos = this.getProductos(datosInstrumento.iIdProductos);
    datosInstrumento.pronaT_InstrumentoMielServicios = this.getServicios(datosInstrumento.iIdServicios);
    datosInstrumentoMeliponina.pronaT_InstrMielMeliTratDentro = this.getTratamientosDentro(datosInstrumentoMeliponina.iIdsTratamientosDentro);
    datosInstrumentoMeliponina.pronaT_InstrMielMeliTratFuera = this.getTratamientosFuera(datosInstrumentoMeliponina.iIdsTratamientosFuera);
    //datosInstrumentoApi.pronaT_InstrumentoMielApisMaterialAhumador = this.getMaterial(datosInstrumentoApi.iIdMateriales);
    datosInstrumentoMeliponina.pronaT_InstrumentoMielMeliponinaPracticasAgroecologicas = this.getPracticas(this.assignedProviders.map(practica => practica.iIdPractica));
    datosInstrumentoMeliponina.pronaT_InstrumentoMielMeliponinaEspecie = this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie;


    instrumentoMielMeliponina.InstrumentoMiel = datosInstrumento;
    instrumentoMielMeliponina.InstrumentoMielMeliponina = datosInstrumentoMeliponina;


    //console.log('Guardando datos del instrumento...');
    //console.log(this.filteredAssignedProviders);
    //console.log(instrumentoMielMeliponina);

    await firstValueFrom(this.instrumentoSrvc.ActualizarInstrumentoMielMeliponina(instrumentoMielMeliponina, this.idInstrumentoAsignacion));
    await this.cargarDatosInstrumento();
    this.loading = false;
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Instrumento actualizado correctamente',
      confirmButtonColor: '#3085d6'
    });

  }
  async completarInstrumento(): Promise<void> {

    this.instrumentoMiel.markAllAsTouched();
    this.instrumentoMielMeliponina.markAllAsTouched();

    let camposFaltantes: string[] = [];

    Object.keys(this.instrumentoMiel.controls).forEach(key => {
      const control = this.instrumentoMiel.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        camposFaltantes.push(key);
      }
    });

    if (this.instrumentoForm.invalid || this.instrumentoMielMeliponina.invalid) {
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

        const instrumentoMielMeliponina: InstrumentoMielMeliponinasDTO = {} as InstrumentoMielMeliponinasDTO;
        const datosInstrumento = this.instrumentoMiel.value as IInstrumentoMielDTO;
        const datosInstrumentoMeliponina = this.instrumentoMielMeliponina.value as IInstrumentoMielMeliponinaDTO;
        datosInstrumento.iIdInstrumentoMiel = this.idIntrumentoMiel;
        datosInstrumento.iIdProductoSubTipo = MielSistema.MELIPONINOS;
        datosInstrumentoMeliponina.iIdInstrumentoMiel = this.idIntrumentoMiel;
        datosInstrumentoMeliponina.iIdInstMielMeliponina = this.idIntrumentoMielMeliponina;

        datosInstrumento.pronaT_InstrumentoMielProductos = this.getProductos(datosInstrumento.iIdProductos);
        datosInstrumento.pronaT_InstrumentoMielServicios = this.getServicios(datosInstrumento.iIdServicios);
        //datosInstrumentoApi.pronaT_InstrumentoMielApisMaterialAhumador = this.getMaterial(datosInstrumentoApi.iIdMateriales);
        datosInstrumentoMeliponina.pronaT_InstrumentoMielMeliponinaPracticasAgroecologicas = this.getPracticas(this.assignedProviders.map(practica => practica.iIdPractica));


        instrumentoMielMeliponina.InstrumentoMiel = datosInstrumento;
        instrumentoMielMeliponina.InstrumentoMielMeliponina = datosInstrumentoMeliponina;

        await firstValueFrom(this.instrumentoSrvc.CompletarInstrumentoAsignacionMielMeliponina(instrumentoMielMeliponina, this.idInstrumentoAsignacion));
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

  getListaCamposErrores(camposFaltantes: string[]): string[] {
    return camposFaltantes.map(campo => this.getCampoError(campo));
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



    if (this.instrumentoMielMeliponina.errors != undefined)
      Object.keys(this.instrumentoMielMeliponina.errors).forEach(key => {
        errores.push(this.getCampoError(key));
      });



    return errores;
  }





  getPracticas(iIdsPracticas: number[]) {
    let practicas: IInstrumentoMielMeliponinaPracticasAgroecologicasDTO[] = [];
    if (iIdsPracticas != undefined) {
      iIdsPracticas.forEach((practica) => {
        const existePractica = this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaPracticasAgroecologicas.find(t => t.iIdPractica == practica);
        const nuevaPractica: IInstrumentoMielMeliponinaPracticasAgroecologicasDTO = {
          iIdIntMielMeliponina: this.datosInstrumentoMielMeliponina.iIdInstMielMeliponina,
          iIdIntMielMeliponinaPractica: 0,
          iIdPractica: practica
        }
        if (existePractica != undefined) {
          nuevaPractica.iIdIntMielMeliponinaPractica = existePractica.iIdIntMielMeliponinaPractica;
        }
        practicas.push(nuevaPractica);
      })
    }
    return practicas;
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

  getTratamientosDentro(iIdsTratamientosDentro: number[]) {
    let tratamientos: IInstrMielMeliTratDentroDTO[] = [];
    if (iIdsTratamientosDentro != undefined) {
      iIdsTratamientosDentro.forEach((tratamiento) => {
        const existeTratamiento = this.datosInstrumentoMielMeliponina.pronaT_InstrMielMeliTratDentro.find(t => t.iIdTratamientoDentro == tratamiento);
        const nuevoTratamiento: IInstrMielMeliTratDentroDTO = {
          iIdInstrumentoMielMeli: this.datosInstrumentoMielMeliponina.iIdInstMielMeliponina,
          iIdInstMielMeliDentroCaja: 0,
          iIdTratamientoDentro: tratamiento
        }
        if (existeTratamiento != undefined) {
          nuevoTratamiento.iIdInstMielMeliDentroCaja = existeTratamiento.iIdInstMielMeliDentroCaja;
        }
        tratamientos.push(nuevoTratamiento);
      })
    }
    return tratamientos;
  }

  getTratamientosFuera(iIdsTratamientosFuera: number[]) {
    let tratamientos: IInstrMielMeliTratFueraDTO[] = [];
    if (iIdsTratamientosFuera != undefined) {
      iIdsTratamientosFuera.forEach((tratamiento) => {
        const existeTratamiento = this.datosInstrumentoMielMeliponina.pronaT_InstrMielMeliTratFuera.find(t => t.iIdTratamientoFuera == tratamiento);
        const nuevoTratamiento: IInstrMielMeliTratFueraDTO = {
          iIdInstrumentoMielMeli: this.datosInstrumentoMielMeliponina.iIdInstMielMeliponina,
          iIdInstMielMeliFueraCaja: 0,
          iIdTratamientoFuera : tratamiento
        }
        if (existeTratamiento != undefined) {
          nuevoTratamiento.iIdInstMielMeliFueraCaja = existeTratamiento.iIdInstMielMeliFueraCaja;
        }
        tratamientos.push(nuevoTratamiento);
      })
    }
    return tratamientos;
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

  agregarDetalleEspecie(event: MouseEvent, especie: EspeciesMeliponinosDTO) {
    event.stopPropagation();

    let datosAgregarDetalleEspecie = {
      especie: especie,
      cajas: this.lista_CatTipoCaja,
      primerColonia: this.lista_CatPrimerColonia,
      nextId: this.idBase,
      iIdMielMeliponina: this.datosInstrumentoMielMeliponina.iIdInstMielMeliponina
    }
    this.idBase++;

    this.dialog.open(ModalAgregarDetalleEspecieComponent, {
      disableClose: false,
      width: '95%',
      data: { datosDetalleEspecie: datosAgregarDetalleEspecie }
    }).afterClosed().subscribe(result => {
      if (result != undefined)
        this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.push(result);
    });

  }

  getDataSource(especie: EspeciesMeliponinosDTO) {
    var datosEtapa: any;
    if (this.datosInstrumentoMielMeliponina != undefined) {
      var especieDetalle = this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.filter(m => m.iIdEspecie == especie.iIdEspeciesMeliponinos);
      datosEtapa = new MatTableDataSource<IInstrumentoMielMeliponinaEspecieDTO>(especieDetalle);
    }
    return datosEtapa;

  }

  editarPractica(especie: EspeciesMeliponinosDTO, detalleEspecie: IInstrumentoMielMeliponinaEspecieDTO) {

    let datosAgregarDetalleEspecie = {
      especie: especie,
      cajas: this.lista_CatTipoCaja,
      primerColonia: this.lista_CatPrimerColonia,
      nextId: this.idBase,
      iIdMielMeliponina: this.datosInstrumentoMielMeliponina.iIdInstMielMeliponina,
      especieEdit: detalleEspecie

    }

    this.dialog.open(ModalAgregarDetalleEspecieComponent, {
      disableClose: false,
      width: '95%',
      data: { datosDetalleEspecie: datosAgregarDetalleEspecie }
    }).afterClosed().subscribe(result => {
      if (result != undefined)
        var editEspecie = this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.findIndex(e => e.iIdMielMeliponinaEspecie == result.iIdMielMeliponinaEspecie);
      if (editEspecie != -1) {
        this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie[editEspecie] = result;
      }

    });


  }

  eliminarPractica(detalleEspecie: IInstrumentoMielMeliponinaEspecieDTO) {



    var editEspecie = this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.findIndex(e => e.iIdMielMeliponinaEspecie == detalleEspecie.iIdMielMeliponinaEspecie);
    if (editEspecie != -1) {


      Swal.fire({
        title: 'Confirmar eliminación',
        html: `¿Está seguro que deseas eliminar la especie: ${detalleEspecie.cNombreEspecie}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#4caf50',
        cancelButtonColor: '#f44336',
        confirmButtonText: 'Eliminar',
        cancelButtonText: 'Cancelar',
        reverseButtons: true,
        showLoaderOnConfirm: true

      }).then((result) => {
        if (result.isConfirmed) {
          this.datosInstrumentoMielMeliponina.pronaT_InstrumentoMielMeliponinaEspecie.splice(editEspecie, 1);
        }
      });



    }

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

  toggleSelection(provider: any, listType: 'available' | 'assigned') {
    let selectedList = listType === 'available'
      ? this.selectedAvailable
      : this.selectedAssigned;

    selectedList.splice(0, selectedList.length);
    selectedList.push(provider);

  }

  hasRequired(controlName: string): boolean {
    let esRequerido: boolean = false;
    if (this.listaCamposReqrertidosAprobacion.includes(controlName)) {
      const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoFrijol.' + controlName) || this.instrumentoForm.get(controlName);
      if (ctrl && (ctrl.value == null || ctrl.value === '' || (typeof ctrl.value === 'number' && isNaN(ctrl.value)))) {
        esRequerido = true;
      }
    }

    if (this.listaCamposReqrertidosAprobacion.includes(controlName)) {
      const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoFrijol.gastosEtapa.' + controlName) || this.instrumentoForm.get(controlName);
      if (ctrl && (ctrl.value == null || ctrl.value === '' || (typeof ctrl.value === 'number' && isNaN(ctrl.value)))) {
        esRequerido = true;
      }
    }
    //console.log(`Control: ${controlName}, esRequerido: ${esRequerido}`);
    return esRequerido;
    //return !!(ctrl && ctrl.hasError && ctrl.hasError('required') && (ctrl.touched || ctrl.dirty));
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
