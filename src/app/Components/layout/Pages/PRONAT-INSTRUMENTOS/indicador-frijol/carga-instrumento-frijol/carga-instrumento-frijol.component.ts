import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CatLimiteRendimientoEntidadDTO } from 'src/app/Interfaces/cat-limite-rendimiento-entidad-dto';
import { IInstrumentoFrijolDTO } from 'src/app/Interfaces/instrumento-frijol-dto';
import { CatCicloAgricolaDTO } from 'src/app/Interfaces/pronat-cat-ciclo-agricola-dto';
import { CatDestinoProduccionDTO } from 'src/app/Interfaces/pronat-cat-destino-produccion-dto';
import { CatMesesDTO } from 'src/app/Interfaces/pronat-cat-meses-dto';
import { CatPorcentajeSiniestroDTO } from 'src/app/Interfaces/pronat-cat-porcentaje-siniestro-dto';
import { CatSemillaDTO } from 'src/app/Interfaces/pronat-cat-semilla-dto';
import { CatSistemaProductivoDTO } from 'src/app/Interfaces/pronat-cat-sistema-productivo-dto';
import { CatTexturaDTO } from 'src/app/Interfaces/pronat-cat-textura-dto';
import { CatTipoManejoDTO } from 'src/app/Interfaces/pronat-cat-tipo-manejo-dto';
import { CatTipoSiniestroDTO } from 'src/app/Interfaces/pronat-cat-tipo-siniestro-dto';
import { CatUnidadDTO } from 'src/app/Interfaces/pronat-cat-unidad-dto';
import { ArregloSiembraDTO, CategoriaSemillaDTO, ColorSemillaFrijolDTO, ColorVariedadSemillaDTO, EspecieDTO, EtapaFrijolDTO, EtapaPracticaFrijolDTO, GastosEtapaFrijolDTO, HabitoCrecimientoDTO, IInstrumentoFrijolTiposSiniestroDTO, InsumoFrijolDTO, LaboresFrijolDTO, ManejoDTO, PracticaFrijolDTO, RegimenHidricoFrijolDTO } from 'src/app/Interfaces/pronat-catalogs-instrumento-frijol-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { InstrumentosService } from 'src/app/Services/instrumentos.service';
import { EtapasFrijol, EtapasMaiz } from 'src/app/Components/layout/Utilidades/constants/catalogos.constants';
import Swal from "sweetalert2";
import { ModalAgregarPracticaFrijolComponent } from '../modal-agregar-practica-frijol/modal-agregar-practica-frijol.component';

@Component({
  selector: 'app-carga-instrumento-frijol',
  templateUrl: './carga-instrumento-frijol.component.html',
  styleUrl: './carga-instrumento-frijol.component.css',
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CargaInstrumentoFrijolComponent {

  instrumentoForm: FormGroup;
  loading: boolean = false;
  esRegimenTemporal: boolean = false;
  rangoMjnimoRedimiento: number = .1;
  lista_CatSemillas: CatSemillaDTO[] = [];
  lista_CatTexturas: CatTexturaDTO[] = [];
  lista_CatManejo: ManejoDTO[] = [];
  lista_CatTipoManejo: CatTipoManejoDTO[] = [];
  lista_CatEspecie: EspecieDTO[] = [];
  lista_CatSemilla: CatSemillaDTO[] = [];
  lista_CatCategoriaSemilla: CategoriaSemillaDTO[] = [];
  lista_CatVariedadSemilla: ColorVariedadSemillaDTO[] = [];
  lista_CatVariedadSemillaFilter: ColorVariedadSemillaDTO[] = [];
  lista_CatHabitoCrecimiento: HabitoCrecimientoDTO[] = [];

  lista_CatEtapa: EtapaFrijolDTO[] = [];
  lista_CatPracticas: PracticaFrijolDTO[] = [];

  lista_CatInsumo: InsumoFrijolDTO[] = [];
  lista_CatCicloAgricola: CatCicloAgricolaDTO[] = [];
  lista_CatRegimenHidricoInst: RegimenHidricoFrijolDTO[] = [];
  lista_CatColorSemilla: ColorSemillaFrijolDTO[] = [];
  lista_CatArregloSiembra: ArregloSiembraDTO[] = [];
  lista_CatPorcentajeSiniestro: CatPorcentajeSiniestroDTO[] = [];
  lista_CatTipoSiniestro: CatTipoSiniestroDTO[] = [];
  lista_CatDestinoProduccion: CatDestinoProduccionDTO[] = [];
  lista_CatMeses: CatMesesDTO[] = [];
  lista_CatUnidad: CatUnidadDTO[] = [];
  lista_CatLimites: CatLimiteRendimientoEntidadDTO[] = [];
  lista_LaboresFrijolDTO: LaboresFrijolDTO[] = [];
  idBase: number = 0;
  minDate = new Date(1753, 0, 1);
  diccionarioCamposErrores: Map<string, string> = new Map<string, string>();

  // Cache para DataSources de las tablas
  private dataSourcesCache: Map<number, MatTableDataSource<EtapaPracticaFrijolDTO>> = new Map();
  totalInversionCalculado: string = '$0.00';
  idIntrumentoFrijol: number = 0;
  idInstrumentoAsignacion: number = 0;
  estatusInstrumento: number = 0;
  limiteRendimientoTransicion: number = 0;
  limiteRendimientoConvencional: number = 0;
  limiteProduccionConvencional: number = 0;
  iIdEntidadFederativa: number = 0;
  datosInstrumentoFrijol: IInstrumentoFrijolDTO;
  catEtapasFrijol = EtapasFrijol; // Enum para usar en el template
  displayedColumns: string[] = [
    'cDescPractica',
    'cDescMes',
    'cDescTipoManejo',
    'cDescInsumo',
    'iCantidadAplicada',
    'cDescUnidad',
    'iJornalServicio',
    'actions'

  ];

  listaCamposReqrertidosAprobacion: string[] = [
    'iIdCicloAgricola',
    'iIdManejo',
    'iIdTextura',
    'iPendiente',
    'iPh',
    'fCe',
    'fOrp',
    'iMateriaOrganica',
    'dFechaSiembra',
    'dFechaCosecha',
    'iIdEspecie',
    'iIdSemilla',
    'iIdCategoriaSemilla',
    'iIdColorSemilla',
    'iIdVariedadSemilla',
    'cNombreComercial',
    'iIdHabitoCrecimiento',
    'iIdRegimenHidrico',
    'iIdArregloSiembra',
    'fSuperficieTransicion',
    'fRendimientoTransicion',
    'fRendimientoConvencional',
    'fSuperficieConvencional',
    'fPorcentajeSuperficieAgroecologico',
    'fInversionBioninsumos',
    'iIdDestinoProduccion1',
    'fPorcentajeDestinoProduccion1',
    'fPrecioVentaDestino1'

  ];

  constructor(private fb: FormBuilder, private _utilidadService: UtilidadService,
    private _pronatCatalogService: CatalogosService,
    private dialog: MatDialog, private instrumentoSrvc: InstrumentosService,
    private url: ActivatedRoute, private datePipe: DatePipe,
    private cdr: ChangeDetectorRef
  ) {
    this.url.paramMap.subscribe(param => {
      this.idIntrumentoFrijol = Number(param.get("idInstrumento"));
      this.idInstrumentoAsignacion = Number(param.get("iCveInstrumentoAsignacion"));
    });

  }

  private ensureActiveControlsRequired(control: AbstractControl): void {
    // Previously added required validators programmatically.
    // Make this a no-op to avoid injecting Validators.required.
    return;
  }

  cargarDicionarioErrores(): void {
    this.diccionarioCamposErrores.set('iIdCicloAgricola', 'Ciclo Agrícola');
    this.diccionarioCamposErrores.set('iIdTextura', 'Textura');
    this.diccionarioCamposErrores.set('fPendiente', 'Pendiente');
    this.diccionarioCamposErrores.set('fPh', 'PH');
    this.diccionarioCamposErrores.set('fCe', 'CE');
    this.diccionarioCamposErrores.set('iOrp', 'ORP');
    this.diccionarioCamposErrores.set('fMateriaOrganica', 'Materia Orgánica');
    this.diccionarioCamposErrores.set('dFechaSiembra', 'Fecha de Siembra');
    this.diccionarioCamposErrores.set('dFechaCosecha', 'Fecha de Cosecha');
    this.diccionarioCamposErrores.set('iIdSemilla', 'Semilla');
    this.diccionarioCamposErrores.set('cNombreComercial', 'Nombre Comercial');
    this.diccionarioCamposErrores.set('cVariedad', 'Variedad');
    this.diccionarioCamposErrores.set('iIdColorSemilla', 'Color de Semilla');
    this.diccionarioCamposErrores.set('iIdRazaCultivo', 'Raza de Cultivo');
    this.diccionarioCamposErrores.set('iIdRegimenHidrico', 'Régimen Hídrico');
    this.diccionarioCamposErrores.set('iIntegrantes', 'Número de Integrantes');
    this.diccionarioCamposErrores.set('iIdPorcentajeSiniestro', 'Porcentaje siniestro');
    this.diccionarioCamposErrores.set('iIdTipoSiniestro', 'Tipo siniestro');
    this.diccionarioCamposErrores.set('fSuperficieTransicion', 'Superficie en Transición');
    this.diccionarioCamposErrores.set('fRendimientoTransicion', 'Rendimiento en Transición');
    this.diccionarioCamposErrores.set('fRendimientoConvencional', 'Rendimiento Convencional');
    this.diccionarioCamposErrores.set('fSuperficieConvencional', 'Superficie Convencional');
    this.diccionarioCamposErrores.set('fPorcentajeSuperficieAgroecologico', 'Porcentaje de Superficie Agroecológica');
    this.diccionarioCamposErrores.set('fInversionBioninsumos', 'Inversión en Bioninsumos');
    this.diccionarioCamposErrores.set('fInversionAgroquimicos', 'Inversión en Agroquímicos');
    this.diccionarioCamposErrores.set('iIdDestinoProduccion1', 'Destino de Producción 1');
    this.diccionarioCamposErrores.set('fPorcentajeDestinoProduccion1', 'Porcentaje de Destino de Producción 1');
    this.diccionarioCamposErrores.set('fPrecioVentaDestino1', 'Precio de Venta Destino 1');
    this.diccionarioCamposErrores.set('iIdDestinoProduccion2', 'Destino de Producción 2');
    this.diccionarioCamposErrores.set('fPorcentajeDestinoProduccion2', 'Porcentaje de Destino de Producción 2');
    this.diccionarioCamposErrores.set('fPrecioVentaDestino2', 'Precio de Venta Destino 2');
    this.diccionarioCamposErrores.set('iIdDestinoProduccion3', 'Destino de Producción 3');
    this.diccionarioCamposErrores.set('fPorcentajeDestinoProduccion3', 'Porcentaje de Destino de Producción ');
    this.diccionarioCamposErrores.set('fPrecioVentaDestino3', 'Precio de Venta Destino 3');
    this.diccionarioCamposErrores.set('fIngresosCultivo', 'Ingresos Cultivo');
    this.diccionarioCamposErrores.set('porcentajeSumaExceeded', 'Porcentajes de la Producción');
    this.diccionarioCamposErrores.set('gastosEtapa', 'Suma de los gastos de las etapas');

    this.lista_CatEtapa.forEach(etapa => {
      this.diccionarioCamposErrores.set('fGastoEtapa_' + etapa.iIdEtapa, 'Gasto de Etapa ' + etapa.cDescEtapa);
    });

  }

  async completarInstrumento(): Promise<void> {
    // Do not programmatically mark controls as required; keep original behavior.
    this.instrumentoForm.markAllAsTouched();

    let camposFaltantes: string[] = [];

    Object.keys(this.instrumentoFrijol.controls).forEach(key => {
      const control = this.instrumentoFrijol.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });

        camposFaltantes.push(key);
      }

    });

    Object.keys(this.instrumentoFrijolGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoFrijolGastosEtapa.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity();

        camposFaltantes.push(key);
      }

    });


    const control = this.instrumentoFrijol.get('gastosEtapa');
    control?.addValidators(this.gastosEtapaValidator())
    control?.markAsTouched();
    control?.updateValueAndValidity({ onlySelf: true });

    

 

    //Validar superficie total
    const superficieTransicion = this.instrumentoFrijol.get('fSuperficieTransicion')?.value || 0;
    const superficieConvencional = this.instrumentoFrijol.get('fSuperficieConvencional')?.value || 0;
    const superficieTotal = this.datosInstrumento.get('fSuperficie')?.value || 0;
    const suma: number = Number((Number(superficieTransicion) + Number(superficieConvencional)).toFixed(2));
    const supTot: number = Number(superficieTotal);
    if (suma != supTot) {
      Swal.fire({
        icon: 'error',
        title: 'Superfice total incorrecta',
        text: 'La suma de la superficie transición y convencional debe ser igual a la superficie total.',
        confirmButtonColor: '#f44336'
      });

      //console.log(this.instrumentoForm);
      return;
    }
    console.log(this.instrumentoForm.invalid);

    if (this.instrumentoForm.invalid || this.instrumentoFrijolGastosEtapa.invalid) {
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

    const practicasFaltantes = this.validaPracticasFaltantes();
    const listaCamposErrores = this.getListaCamposErrores(camposFaltantes);

    if (camposFaltantes.length > 0 || practicasFaltantes.length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Por favor completa los campos obligatorios.',
        //text: 'Por favor completa los campos obligatorios: ' + camposFaltantes.join(', '),
        //text: 'Revisa cada sección del instrumento para identificar los campos obligatorios que faltan por completar.',
        text: (camposFaltantes.length > 0 ? 'Revisa cada sección del instrumento para identificar los campos obligatorios que faltan por completar: ' + listaCamposErrores.join(', ') + '. ' : '') +
          (practicasFaltantes.length > 0 ? 'Las siguientes etapas requieren al menos una práctica asociada: ' + practicasFaltantes.join(', ') : ''),
        confirmButtonColor: '#f44336'
      });

      //console.log(this.instrumentoForm);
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

      const datosInstrumento = this.instrumentoFrijol.value as IInstrumentoFrijolDTO;
      datosInstrumento.fCostoTransicion = 0;
      //datosInstrumento.fRendimientoConvencional = 0;
      datosInstrumento.iIdIntrumentoFrijol = this.idIntrumentoFrijol;
      datosInstrumento.pronaT_EtapaPracticaFrijol = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol;
      datosInstrumento.pronaT_InstrumentoFrijolTiposSiniestro = this.getTipoSiniestros(datosInstrumento.iIdTipoSiniestro);
      datosInstrumento.pronaT_GastosEtapaFrijol = this.getGastosEtapaFrijol();

      this.loading = true;
      try {
        await firstValueFrom(this.instrumentoSrvc.CompletarInstrumentoAsignacionFrijol(datosInstrumento, this.idInstrumentoAsignacion));
        this.estatusInstrumento = 3;
        this.instrumentoForm.disable();
        Swal.fire({ icon: 'success', title: 'Instrumento Concluido', confirmButtonColor: '#4caf50' });
        this.cdr.markForCheck();
      } catch (error) {
        console.error('Error completando instrumento:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: error?.message || 'Ocurrió un error al completar el instrumento.', confirmButtonColor: '#f44336' });
      } finally {
        this.loading = false;
      }

    }
  }

  getRequeridTetxt(controlName: string): string {
    const controlFrijol = this.instrumentoFrijol.get(controlName);
    const controlGasto = this.instrumentoFrijolGastosEtapa.get(controlName);
    var tieneErrorFrijol = controlFrijol?.hasError('required') && (controlFrijol.touched || controlFrijol.dirty);
    var tieneErrorGasto = controlGasto?.hasError('required') && (controlGasto.touched || controlGasto.dirty);
    const tieneError = tieneErrorFrijol || tieneErrorGasto;
    return (this.listaCamposReqrertidosAprobacion.includes(controlName) && !tieneError) ? '*' : '';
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

  get datosInstrumento() {
    return this.instrumentoForm.get('datosInstrumento') as FormArray;
  }

  get instrumentoFrijol() {
    return this.instrumentoForm.get('instrumentoFrijol') as FormArray;
  }

  get instrumentoFrijolGastosEtapa() {
    return this.instrumentoFrijol.get('gastosEtapa') as FormArray;
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;
    await this.inicializarFormulario();

    await this.cargarDatosInstrumento();

    this.instrumentoFrijol.get('iIdColorSemilla').valueChanges.subscribe(idColorSemilla => {
      this.habilitarVariedadSemilla(idColorSemilla);
    });

    this.instrumentoFrijol.get('iIdDestinoProduccion1').valueChanges.subscribe(destinoProduccion => {
      this.habilitarPorcentajeProduccion(destinoProduccion, 1);
    });

    this.instrumentoFrijol.get('iIdDestinoProduccion2').valueChanges.subscribe(destinoProduccion => {
      this.habilitarPorcentajeProduccion(destinoProduccion, 2);
    });

    this.instrumentoFrijol.get('iIdDestinoProduccion3').valueChanges.subscribe(destinoProduccion => {
      this.habilitarPorcentajeProduccion(destinoProduccion, 3);
    });

    this.instrumentoFrijol.get('iIdPorcentajeSiniestro').valueChanges.subscribe(porcentajeSeleccionado => {
      this.habilitarTipoSinientro(porcentajeSeleccionado);
    });

    this.instrumentoFrijol.get('fSuperficieTransicion').valueChanges.subscribe(superficieTransicion => {
      this.calcularSuperficies(Number(superficieTransicion));
    });

    this.instrumentoFrijol.get('fSuperficieConvencional').valueChanges.subscribe(superficieConvencional => {
      this.calcularSuperficiesConvencional(Number(superficieConvencional));
    });

    this.instrumentoFrijol.get('iIdRegimenHidrico').valueChanges.subscribe(idRegimenHidricoInst => {
      this.deshabilitarRiego(idRegimenHidricoInst);
    });

    this.instrumentoFrijol.get('fSuperficieTransicion').valueChanges.subscribe(() => {
      this.instrumentoFrijol.updateValueAndValidity({ emitEvent: true });
      //this.cdr.markForCheck();
    });

    this.instrumentoFrijol.get('fSuperficieTransicion').valueChanges.subscribe(() => {
      this.instrumentoFrijol.updateValueAndValidity({ emitEvent: true });
      //this.cdr.markForCheck();
    });

    this.instrumentoFrijol.get('fRendimientoTransicion').valueChanges.subscribe(() => {
      this.instrumentoFrijol.updateValueAndValidity({ emitEvent: true });
      //this.cdr.markForCheck();
    });

    this.instrumentoFrijol.get('fRendimientoConvencional').valueChanges.subscribe(() => {
      this.instrumentoFrijol.updateValueAndValidity({ emitEvent: true });
      //this.cdr.markForCheck();
    });

    this.instrumentoFrijol.get('iIdSemilla').valueChanges.subscribe(idSemilla => {
      const ctrl = this.instrumentoFrijol.get('cNombreComercial');
      const ctrlVariedad = this.instrumentoFrijol.get('iIdVariedadSemilla');
      // No activar si el instrumento está concluido o cancelado
      if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
        ctrl?.disable();
        ctrl?.updateValueAndValidity({ emitEvent: true });
        return;
      }
      // Si el formulario está siendo deshabilitado (por ejemplo, al completar),
      // evitar limpiar el valor existente para no perder el nombre comercial.
      if (this.instrumentoForm?.disabled) {
        return;
      }

      if (idSemilla === 1 || idSemilla === 2) {
        //ctrl?.enable();
        // Do not add Validators.required programmatically
        //ctrl?.updateValueAndValidity({ emitEvent: true });

        ctrlVariedad?.disable();
        ctrlVariedad?.updateValueAndValidity({ emitEvent: true });
        this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'iIdVariedadSemilla');
      } else {
        // Do not add required; just disable control when not applicable
        //ctrl?.disable();
        //ctrl?.updateValueAndValidity({ emitEvent: true });

        ctrlVariedad?.enable();
        ctrlVariedad?.updateValueAndValidity({ emitEvent: true });
        this.listaCamposReqrertidosAprobacion.push('iIdVariedadSemilla');
      }
      ctrl?.markAsTouched({ onlySelf: true });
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
      instrumentoFrijol: this.fb.group({
        iIdCicloAgricola: [null,],
        iIdManejo: [null,],
        iIdTextura: [null,],
        iPendiente: [null, [this._utilidadService.decimalRangeValidator(0, 45)]],
        iPh: [null, [this._utilidadService.decimalRangeValidator(4, 9)]],
        fCe: [null, [this._utilidadService.decimalRangeValidator(0.05, 7)]],
        fOrp: [null, [this._utilidadService.integerRangeValidator(-300, 350)]],
        iMateriaOrganica: [null, [this._utilidadService.decimalRangeValidator(0.5, 7)]],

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

        fSuperficieTransicion: [null,],
        fRendimientoTransicion: [null,],
        fCostoTransicion: [{ value: null, disabled: true }],
        fSuperficieConvencional: [null,],
        fRendimientoConvencional: [null,],
        fPorcentajeSuperficieAgroecologico: [null,],
        fCostoConvencional: [null,],
        fInversionBioninsumos: [null, [this._utilidadService.decimalRangeValidator(100, 15000)]],
        fInversionAgroquimicos: [null, [this._utilidadService.decimalRangeValidator(0, 20000)]],

        iIdDestinoProduccion1: [null,],
        fPorcentajeDestinoProduccion1: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        iIdDestinoProduccion2: [null,],
        fPorcentajeDestinoProduccion2: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        iIdDestinoProduccion3: [null,],
        fPorcentajeDestinoProduccion3: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        fPrecioVenta: [null, [this._utilidadService.decimalRangeValidator(1, 10000)]],
        fIngresosCultivo: [null, [this._utilidadService.decimalRangeValidator(0, 25000)]],
        fPrecioVentaDestino1: [null, [this._utilidadService.decimalRangeValidator(1000, 35000)]],
        fPrecioVentaDestino2: [null, [this._utilidadService.decimalRangeValidator(1000, 35000)]],
        fPrecioVentaDestino3: [null, [this._utilidadService.decimalRangeValidator(1000, 35000)]],
        gastosEtapa: this.fb.group({}, { validators: [this.gastosEtapaValidator()] })
      }, { validators: [this.porcentajeSumaValidator()] })
    }, { validators: [this.superficieSumaValidator()] });


    try {
      const [
        catalogosInstrumentoFrijol,
        texturas,
        semillas,
        cicloAgricola,
        tipoSiniestro,
        porcentajeSiniestro,
        destinoProduccion,
        meses,
        unidad,
        limites,
        tiposManejo,
        laboresFrijol

      ] = await Promise.all([
        lastValueFrom(this._pronatCatalogService.Leer_Catalogos_Instrumento_Frijol()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatTextura()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatSemillas()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatCicloAgricola()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatTipoSiniestro()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatPorcentajeSiniestro()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatDestinoProduccion()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatMeses()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatUnidad()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatLimiteRendimientoEntidad()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatTipoManejo()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_LaboresFrijol()),

      ]);


      this.lista_CatTexturas = texturas.value;
      this.lista_CatManejo = catalogosInstrumentoFrijol.value.manejos;
      this.lista_CatTipoManejo = tiposManejo.value;
      this.lista_CatEspecie = catalogosInstrumentoFrijol.value.especies;
      this.lista_CatSemilla = semillas.value;
      this.lista_CatCategoriaSemilla = catalogosInstrumentoFrijol.value.categoriaSemilla;
      this.lista_CatVariedadSemilla = catalogosInstrumentoFrijol.value.colorVariedadSemilla;
      this.lista_CatHabitoCrecimiento = catalogosInstrumentoFrijol.value.habitoCrecimiento;

      this.lista_CatEtapa = catalogosInstrumentoFrijol.value.etapas;
      this.lista_CatPracticas = catalogosInstrumentoFrijol.value.practicas;

      this.lista_CatInsumo = catalogosInstrumentoFrijol.value.insumos;
      this.lista_CatCicloAgricola = cicloAgricola.value;
      this.lista_CatRegimenHidricoInst = catalogosInstrumentoFrijol.value.regimenHidrico;
      this.lista_CatColorSemilla = catalogosInstrumentoFrijol.value.colorSemilla;
      this.lista_CatArregloSiembra = catalogosInstrumentoFrijol.value.arregloSiembra;
      this.lista_CatPorcentajeSiniestro = porcentajeSiniestro.value;
      this.lista_CatTipoSiniestro = tipoSiniestro.value;
      this.lista_CatDestinoProduccion = destinoProduccion.value;
      this.lista_CatMeses = meses.value;
      this.lista_CatUnidad = unidad.value;
      this.lista_CatLimites = limites.value;
      this.lista_LaboresFrijolDTO = laboresFrijol.value;

      //Crear formulario dinamicos para los gastos por etapa        
      this.lista_CatEtapa.forEach(etapa => {
        var laborEtapa = this.lista_LaboresFrijolDTO.find(l => l.iIdEtapa == etapa.iIdEtapa);
        if (laborEtapa != undefined) {
          var validatorLaborEtapa: ValidatorFn = this._utilidadService.decimalRangeValidator(laborEtapa.fMinimo, laborEtapa.fMaximo);

          const control = this.fb.control(null, [validatorLaborEtapa]);
          (this.instrumentoFrijol.get('gastosEtapa') as FormGroup).addControl('fGastoEtapa_' + etapa.iIdEtapa.toString(), control);

          // Suscribirse a cambios para actualizar inversión total automáticamente
          control.valueChanges.subscribe(() => {
            this.actualizarInversionTotal();
            this.cdr.markForCheck();
          });
        }
      });

      this.cargarDicionarioErrores();

    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }

  }

  validaPracticasFaltantes(): string[] {

    let practicasFaltantes: string[] = [];
    this.lista_CatEtapa.filter(etapa => etapa.iIdEtapa !== EtapasMaiz.OTROS_GASTOS).forEach(etapa => {
      if (this.listaCamposReqrertidosAprobacion.includes('fGastoEtapa_' + etapa.iIdEtapa.toString())) {
        const etapaPractica = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.filter(ep => ep.iIdEtapa === etapa.iIdEtapa);
        if (!etapaPractica || etapaPractica.length === 0) {
          practicasFaltantes.push(etapa.cDescEtapa);
        }
      }
    });

    return practicasFaltantes;

  }

  getListaCamposErrores(camposFaltantes: string[]): string[] {
    return camposFaltantes.map(campo => this.getCampoError(campo));
  }

  getAllErrors(): string[] {
    const errores: string[] = [];
    Object.keys(this.instrumentoFrijol.controls).forEach(key => {
      const control = this.instrumentoFrijol.get(key);
      if (control && control.invalid && control.errors) {
        errores.push(this.getCampoError(key));
      }
    });

    Object.keys(this.instrumentoFrijolGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoFrijolGastosEtapa.get(key);
      if (control && control.invalid && control.errors) {
        errores.push(this.getCampoError(key));
      }
    });

    if (this.instrumentoFrijol.errors != undefined)
      Object.keys(this.instrumentoFrijol.errors).forEach(key => {
        errores.push(this.getCampoError(key));
      });


    return errores;
  }

  calcularSuperficiesConvencional(superficieConvencional: number): void {
    const superficieTotal = this.datosInstrumento.get('fSuperficie');
    const supTotal: number = Number(superficieTotal.value);
    const ctrlRendimientoConvencional = this.instrumentoFrijol.get('fRendimientoConvencional');
    const ctrlPorcentajeSuperficieAgroecologico = this.instrumentoFrijol.get('fPorcentajeSuperficieAgroecologico');
    const ctrlSuperficieTransicion = this.instrumentoFrijol.get('fSuperficieTransicion');
    const idPorcentajeSiniestro = parseFloat(this.instrumentoFrijol.get('iIdPorcentajeSiniestro').value || 0);

    if (ctrlSuperficieTransicion != undefined) {
      if (supTotal == superficieConvencional) {
        ctrlSuperficieTransicion.patchValue(0);
        //ctrlPorcentajeSuperficieAgroecologico.patchValue((100).toFixed(2));
      }
      else {
        if (ctrlPorcentajeSuperficieAgroecologico != undefined) {
          const supTran = parseFloat(ctrlSuperficieTransicion.value || 0)
          const cantidadSupTran = ((superficieConvencional + supTran) * 100) / supTotal;
          //ctrlPorcentajeSuperficieAgroecologico.setValue(cantidadSupTran.toFixed(2));
        }
      }
    }

    if (ctrlRendimientoConvencional != undefined) {
      if (superficieConvencional == 0) {
        ctrlRendimientoConvencional.reset();
        ctrlRendimientoConvencional.disable();
        this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'fRendimientoConvencional');

      }
      else {
        if (idPorcentajeSiniestro != 5) {
          ctrlRendimientoConvencional.enable();
          this.listaCamposReqrertidosAprobacion.push('fRendimientoConvencional');
        }
      }
    }

    //const porcentajeSiniestro = this.instrumentoFrijol.get('iIdPorcentajeSiniestro').value || 0;

    //this.actualizarRangoRendimiento(porcentajeSiniestro);
  }



  calcularSuperficies(superficieTransicion: number): void {
    const superficieTotal = this.datosInstrumento.get('fSuperficie');
    const supTotal: number = Number(superficieTotal.value);

    const ctrlPorcentajeSuperficieAgroecologico = this.instrumentoFrijol.get('fPorcentajeSuperficieAgroecologico');
    const ctrlSuperficieConvencional = this.instrumentoFrijol.get('fSuperficieConvencional');
    const ctrlRendimientoTransicion = this.instrumentoFrijol.get('fRendimientoTransicion');
    const idPorcentajeSiniestro = parseFloat(this.instrumentoFrijol.get('iIdPorcentajeSiniestro').value || 0);


    if (ctrlSuperficieConvencional != undefined) {
      if (supTotal == superficieTransicion) {
        ctrlSuperficieConvencional.patchValue(0);
        ctrlPorcentajeSuperficieAgroecologico.patchValue((100).toFixed(2));
      }
      else {
        if (ctrlPorcentajeSuperficieAgroecologico != undefined) {
          
          const cantidadSupTran = ((superficieTransicion) * 100) / supTotal;
          ctrlPorcentajeSuperficieAgroecologico.setValue(cantidadSupTran.toFixed(2));
        }

      }
    }

    if (ctrlRendimientoTransicion != undefined) {
      if (superficieTransicion == 0) {
        ctrlRendimientoTransicion.reset();
        ctrlRendimientoTransicion.disable();
        this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'fRendimientoTransicion');
      }
      else {
        if (idPorcentajeSiniestro != 5) {
          ctrlRendimientoTransicion.enable();
          this.listaCamposReqrertidosAprobacion.push('fRendimientoTransicion');
        }
      }
    }

    //const porcentajeSiniestro = this.instrumentoFrijol.get('iIdPorcentajeSiniestro').value || 0;

    //this.actualizarRangoRendimiento(porcentajeSiniestro);
  }

  habilitarTipoSinientro(porcentajeSeleccionado: number): void {
    const tipoSiniestro = this.instrumentoFrijol.get('iIdTipoSiniestro');
    const gastoCosecha = this.instrumentoFrijolGastosEtapa.get('fGastoEtapa_' + EtapasFrijol.COSECHA);
    if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
      tipoSiniestro?.disable();
      return;
    }
    if (porcentajeSeleccionado) {
      // Si se selecciona un porcentaje, habilitar el combo de tipo de siniestro
      tipoSiniestro?.enable();
      // Do not add required validator programmatically
      tipoSiniestro?.updateValueAndValidity();
    } else {
      // Si no se seleccionó un porcentaje, deshabilitar y limpiar el combo de tipo de siniestro
      tipoSiniestro?.disable();
    }

    let listaGastosEtapa: string[] = [];
    let listaTodosGastosEtapa: string[] = [];
    let listaDestino: string[] = ['iIdDestinoProduccion1', 'fPorcentajeDestinoProduccion1', 'fPrecioVentaDestino1',];


    //Si el tipo de siniestro es perdida total
    if (porcentajeSeleccionado == 5) {
      listaGastosEtapa = this.lista_LaboresFrijolDTO.filter(l => l.iIdEtapa == EtapasFrijol.ACONDICIONAMIENTO_DEL_PREDIO || l.iIdEtapa == EtapasFrijol.SIEMBRA).map(l => "fGastoEtapa_" + l.iIdEtapa);
      gastoCosecha?.reset();
      gastoCosecha?.disable();
      //this.actualizarDataSource(this.lista_CatEtapa.find(e => e.iIdEtapa == EtapasFrijol.COSECHA));
      //const practicasEtapa = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.filter(g => g.iIdEtapa != EtapasFrijol.COSECHA);
      this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.filter(g => g.iIdEtapa != EtapasFrijol.COSECHA);
      const dataSource = new MatTableDataSource<EtapaPracticaFrijolDTO>([]);
      this.dataSourcesCache.set(EtapasFrijol.COSECHA, dataSource);


      if (this.listaCamposReqrertidosAprobacion.some(campo => listaDestino.includes(campo))) {
        this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => !listaDestino.includes(campo));
      }
    }
    else {
      gastoCosecha?.enable();
      listaGastosEtapa = this.lista_LaboresFrijolDTO.filter(l => l.iIdEtapa != EtapasFrijol.OTROS_GASTOS).map(l => "fGastoEtapa_" + l.iIdEtapa);
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.concat(listaDestino);
    }
    //Agregar la lista de gastos de etapa a deshabilitar a la lista general
    //Validar que la lista de gastos de etapa no se haya agregado previamente
    listaTodosGastosEtapa = this.lista_LaboresFrijolDTO.map(l => "fGastoEtapa_" + l.iIdEtapa);
    if (this.listaCamposReqrertidosAprobacion.some(campo => listaTodosGastosEtapa.includes(campo))) {
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => !listaTodosGastosEtapa.includes(campo));
    }
    this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.concat(listaGastosEtapa);

    //Actulizar los controles de gastos de etapa
    this.actualizarGastosEtapa(listaGastosEtapa);

    this.actualizarDestinoProduccion(porcentajeSeleccionado);
    //this.actualizarRangoRendimiento(porcentajeSeleccionado);
  }

  actualizarGastosEtapa(listaGastosEtapa: string[]): void {
    let listaTodosGastosEtapa = this.lista_LaboresFrijolDTO.map(l => "fGastoEtapa_" + l.iIdEtapa);
    listaTodosGastosEtapa.forEach(gastoEtapa => {
      if (!listaGastosEtapa.includes(gastoEtapa)) {
        const control = this.instrumentoFrijolGastosEtapa.get(gastoEtapa);
        if (control != undefined) {
          control?.removeValidators(Validators.required);
          control?.markAsTouched();
          control?.updateValueAndValidity();
          //control?.reset();
          //control?.disable();
        }
      }

    });
  }

  actualizarDestinoProduccion(idPorcentaje: number): void {
    let listaDestino: string[] = ['iIdDestinoProduccion1', 'fPorcentajeDestinoProduccion1', 'fPrecioVentaDestino1'];
    let listaDestinoPerdidaTotal: string[] = ['iIdDestinoProduccion1', 'iIdDestinoProduccion2', 'iIdDestinoProduccion3'];
    listaDestino.forEach(destino => {
      const control = this.instrumentoFrijol.get(destino);
      if (control != undefined) {
        if (idPorcentaje == 5) {
          control?.reset();
          control?.removeValidators(Validators.required);
          control?.markAsTouched();
          control?.updateValueAndValidity();
          //control?.reset();
          //control?.disable();
        } else {
          //control?.addValidators(Validators.required);
          control?.markAsTouched();
          control?.updateValueAndValidity();
        }

      }
    });

    listaDestinoPerdidaTotal.forEach(destino => {
      const control = this.instrumentoFrijol.get(destino);
      if (control != undefined) {
        if (idPorcentaje == 5) {
          control?.reset();
          control?.disable();
        }
        else {
          control?.enable();
        }
      }

    });

  }

  actualizarRangoRendimiento(idPorcentaje: number): void {

    const rendimientoTransicion = this.instrumentoFrijol.get('fRendimientoTransicion');
    const rendimientoConvencional = this.instrumentoFrijol.get('fRendimientoConvencional');
    const superficieTransicion = parseFloat(this.instrumentoFrijol.get('fSuperficieTransicion').value || 0);
    const superficieConvencional = parseFloat(this.instrumentoFrijol.get('fSuperficieConvencional').value || 0);

    this.rangoMjnimoRedimiento = 0;
    var validatorLimiteRendimientoTransicion: ValidatorFn = this._utilidadService.decimalRangeValidator(this.rangoMjnimoRedimiento, this.limiteRendimientoTransicion);
    var validatorLimiteRendimientoConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(this.rangoMjnimoRedimiento, this.limiteRendimientoConvencional);

    //rendimientoTransicion?.enable();
    rendimientoTransicion?.clearValidators();
    rendimientoTransicion?.addValidators(validatorLimiteRendimientoTransicion);
    rendimientoTransicion?.updateValueAndValidity();
    

    //rendimientoConvencional?.enable();
    rendimientoConvencional?.clearValidators();
    rendimientoConvencional?.addValidators(validatorLimiteRendimientoConvencional);
    rendimientoConvencional?.updateValueAndValidity();
    


    /*
        //PERDIDA TOTAL
        if (idPorcentaje == 5) {
          this.rangoMjnimoRedimiento = 0;
    
          rendimientoTransicion?.reset();
          rendimientoTransicion?.clearValidators();
          rendimientoTransicion?.disable();
    
          rendimientoConvencional?.reset();
          rendimientoConvencional?.clearValidators();
          rendimientoConvencional?.disable();
    
          this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo != 'fRendimientoTransicion' && campo != 'fRendimientoConvencional');
        }
        else {
          this.rangoMjnimoRedimiento = .1;
    
          this.limiteRendimientoTransicion = 10;
          this.limiteRendimientoConvencional = 10;
          var validatorLimiteRendimientoTransicion: ValidatorFn = this._utilidadService.decimalRangeValidator(this.rangoMjnimoRedimiento, this.limiteRendimientoTransicion);
          var validatorLimiteRendimientoConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(this.rangoMjnimoRedimiento, this.limiteRendimientoConvencional);
    
    
          if (superficieTransicion != 0) {
            rendimientoTransicion?.enable();
            rendimientoTransicion?.clearValidators();
            rendimientoTransicion?.addValidators(validatorLimiteRendimientoTransicion);
            rendimientoTransicion?.updateValueAndValidity();
            this.listaCamposReqrertidosAprobacion.push('fRendimientoTransicion');
          }
          else {
            rendimientoTransicion?.reset();
            rendimientoTransicion?.clearValidators();
            rendimientoTransicion?.disable();
            this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo != 'fRendimientoTransicion');
          }
    
          if (superficieConvencional != 0) {
            rendimientoConvencional?.enable();
            rendimientoConvencional?.clearValidators();
            rendimientoConvencional?.addValidators(validatorLimiteRendimientoConvencional);
            rendimientoConvencional?.updateValueAndValidity();
            this.listaCamposReqrertidosAprobacion.push('fRendimientoConvencional');
          }
          else {
            rendimientoConvencional?.reset();
            rendimientoConvencional?.disable();
            rendimientoConvencional?.clearValidators();
            this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo != 'fRendimientoConvencional');
          }
    
    
        }
    */
  }

  getCampoError(campo: string): string {
    return this.diccionarioCamposErrores.get(campo) || campo;
  }

  habilitarVariedadSemilla(idColorSemilla: number): void {
    const listColorVariedadSemilla = this.instrumentoFrijol.get('iIdVariedadSemilla');
    if (listColorVariedadSemilla != undefined) {
      listColorVariedadSemilla.enable();
      this.lista_CatVariedadSemillaFilter = this.lista_CatVariedadSemilla.filter(i => i.iIdColorSemilla == idColorSemilla);
      /*
      if (this.lista_CatVariedadSemillaFilter != undefined && this.lista_CatVariedadSemillaFilter.length > 0) {
        listInsumos.patchValue(this.lista_CatInsumo[0].iIdInsumo);
      }
        */

    }
  }

  habilitarPorcentajeProduccion(destinoProduccion: string, idDestinoProduccion): void {
    const porcentajeProduccion = this.instrumentoFrijol.get('fPorcentajeDestinoProduccion' + idDestinoProduccion.toString());
    const precioVentaProduccion = this.instrumentoFrijol.get('fPrecioVentaDestino' + idDestinoProduccion.toString());
    // No activar controles si el instrumento está concluido o cancelado
    if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
      porcentajeProduccion?.disable();
      precioVentaProduccion?.disable();
      return;
    }
    if (destinoProduccion) {
      // Si se selecciona un destino, habilitar el combo de tipo de porcentaje de produccion
      porcentajeProduccion?.enable();
      precioVentaProduccion?.enable();

      porcentajeProduccion?.addValidators(Validators.required);
      precioVentaProduccion?.addValidators(Validators.required);
      // Do not add required validator programmatically

      porcentajeProduccion?.markAsTouched();
      precioVentaProduccion?.markAsTouched();

      porcentajeProduccion?.updateValueAndValidity();
      precioVentaProduccion?.updateValueAndValidity();

      this.listaCamposReqrertidosAprobacion.push('fPorcentajeDestinoProduccion' + idDestinoProduccion.toString())
      this.listaCamposReqrertidosAprobacion.push('fPrecioVentaDestino' + idDestinoProduccion.toString())
    } else {
      // Si no se seleccionó un porcentaje, deshabilitar y limpiar el combo de tipo de porcentaje de produccion
      porcentajeProduccion?.disable();
      porcentajeProduccion?.reset();
      precioVentaProduccion?.disable();
      precioVentaProduccion?.reset();

      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(l => l != 'fPorcentajeDestinoProduccion' + idDestinoProduccion.toString() && l != 'fPrecioVentaDestino' + idDestinoProduccion.toString())
    }
  }

  get rendimientoSumaError() {
    return this.instrumentoForm.get('instrumentoFrijol')?.getError('rendimientoSumaExceeded');
  }

  get superficieSumaError() {
    return this.instrumentoForm.getError('superficieSumaExceeded');
  }

  get gastoSumaError() {
    return this.instrumentoForm.get('instrumentoFrijol.gastosEtapa')?.getError('gastoSumaExceeded');
    //return this.instrumentoForm.getError('gastoSumaExceeded');    
  }

  get porcentajeSumaError() {
    return this.instrumentoForm.get('instrumentoFrijol')?.getError('porcentajeSumaExceeded');
  }

  gastosEtapaValidator(): ValidatorFn {


    return (control: AbstractControl): { [key: string]: any } | null => {

      const formGroup = control as FormGroup;
      let suma: number = 0;
      const gastoMaximo: number = 65000; // Definir un gasto máximo razonable

      let listaTodosGastosEtapa = this.lista_LaboresFrijolDTO.map(l => "fGastoEtapa_" + l.iIdEtapa);
      listaTodosGastosEtapa.forEach(gastoEtapa => {
        const gasto = parseFloat(formGroup.get(gastoEtapa)?.value) || 0;
        suma += gasto;
      });

      if (suma > gastoMaximo) {
        return {
          gastoSumaExceeded: {
            max: gastoMaximo,
            actual: suma
          }
        };
      }

      return null;
    }




  }

  private rendimientoSumaValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const formGroup = control as FormGroup;
      if (!formGroup.get('fRendimientoTransicion') || !formGroup.get('fRendimientoConvencional')) {
        return null;
      }

      const rendimientoTransicion = parseFloat(formGroup.get('fRendimientoTransicion')?.value) || 0;
      const rendimientoConvencional = parseFloat(formGroup.get('fRendimientoConvencional')?.value) || 0;
      const suma: number = Number((rendimientoTransicion + rendimientoConvencional).toFixed(2));

      if (suma > this.limiteRendimientoConvencional) {
        return {
          rendimientoSumaExceeded: {
            max: this.limiteRendimientoConvencional,
            actual: suma
          }
        };
      }

      return null;
    };
  }

  private superficieSumaValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const formGroup = control as FormGroup;
      if (!formGroup.get('instrumentoFrijol.fSuperficieTransicion') || !formGroup.get('instrumentoFrijol.fSuperficieConvencional')) {
        return null;
      }

      const superficieTransicion = parseFloat(formGroup.get('instrumentoFrijol.fSuperficieTransicion')?.value) || 0;
      const superficieConvencional = parseFloat(formGroup.get('instrumentoFrijol.fSuperficieConvencional')?.value) || 0;
      const superficieTotal = parseFloat(formGroup.get('datosInstrumento.fSuperficie')?.value) || 0;

      const suma: number = Number((superficieTransicion + superficieConvencional).toFixed(2));

      if (suma > superficieTotal) {
        return {
          superficieSumaExceeded: {
            max: superficieTotal,
            actual: suma
          }
        };
      }

      return null;
    };
  }

  async cargarDatosInstrumento(): Promise<void> {
    try {
      const datosInstrumentos = await firstValueFrom(this.instrumentoSrvc.Leer_InstrumentoFrijol(this.idIntrumentoFrijol, this.idInstrumentoAsignacion));
      //this.instrumentoCompleto = datosInstrumentos.value;
      this.datosInstrumentoFrijol = datosInstrumentos.value.instrumentoFrijol;
      this.datosInstrumento.patchValue(datosInstrumentos.value.datosInstrumento);
      this.instrumentoFrijol.patchValue(datosInstrumentos.value.instrumentoFrijol);

      // Guardar el estatus del instrumento
      this.estatusInstrumento = datosInstrumentos.value.datosInstrumento.iCveCatEstatusAsignacion ?? 0;
      console.log('========================================');
      console.log('ESTATUS DEL INSTRUMENTO FRIJOL:', this.estatusInstrumento);
      console.log('Objeto completo datosInstrumento:', datosInstrumentos.value.datosInstrumento);
      console.log('iCveCatEstatusAsignacion:', datosInstrumentos.value.datosInstrumento.iCveCatEstatusAsignacion);
      console.log('========================================');

      // Si el estatus es 4 (Cancelado) o 3 (Completado), deshabilitar todo el formulario
      if (this.estatusInstrumento === 4 || this.estatusInstrumento === 3) {
        console.warn('⚠️ INSTRUMENTO CANCELADO/COMPLETADO - Deshabilitando formulario');
        this.instrumentoForm.disable();
        this.cdr.markForCheck();
      }
      this.cargarGastosEtapaFrijol();
      this.habilitarTipoSinientro(this.datosInstrumentoFrijol.iIdPorcentajeSiniestro != undefined ? this.datosInstrumentoFrijol.iIdPorcentajeSiniestro : undefined);
      this.habilitarVariedadSemilla(this.datosInstrumentoFrijol.iIdColorSemilla != undefined ? this.datosInstrumentoFrijol.iIdColorSemilla : undefined)
      this.habilitarPorcentajeProduccion(this.datosInstrumentoFrijol.iIdDestinoProduccion1 != undefined ? this.datosInstrumentoFrijol.iIdDestinoProduccion1.toString() : undefined, 1);
      this.habilitarPorcentajeProduccion(this.datosInstrumentoFrijol.iIdDestinoProduccion2 != undefined ? this.datosInstrumentoFrijol.iIdDestinoProduccion2.toString() : undefined, 2);
      this.habilitarPorcentajeProduccion(this.datosInstrumentoFrijol.iIdDestinoProduccion3 != undefined ? this.datosInstrumentoFrijol.iIdDestinoProduccion3.toString() : undefined, 3);
      this.calcularSuperficies(this.datosInstrumentoFrijol.fSuperficieTransicion != undefined ? this.datosInstrumentoFrijol.fSuperficieTransicion : 0);
      this.calcularSuperficiesConvencional(this.datosInstrumentoFrijol.fSuperficieConvencional != undefined ? this.datosInstrumentoFrijol.fSuperficieConvencional : 0);
      this.deshabilitarRiego(this.datosInstrumentoFrijol.iIdRegimenHidrico != undefined ? this.datosInstrumentoFrijol.iIdRegimenHidrico : 0);
      this.iIdEntidadFederativa = datosInstrumentos.value.datosInstrumento.iCveEntidadFederativa;

      var isMinimo: number = Math.max(...this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.map(p => p.iIdEtapaPracticaFrijol)) + 1;
      if (isMinimo == Infinity || isMinimo == -Infinity || isMinimo == undefined || isMinimo == 0)
        isMinimo = Math.floor(Math.random() * 1000);
      this.idBase = Math.floor(Math.random() * (isMinimo + 1)) + (isMinimo + 50);



      const limiteEntidad = this.lista_CatLimites.find(l => l.iIdCveEntidad == this.iIdEntidadFederativa);
      if (limiteEntidad != undefined) {
        this.limiteRendimientoTransicion = limiteEntidad.fRendimientoTransicion;
        this.limiteRendimientoConvencional = limiteEntidad.fRendimientoConvencional;
        this.limiteProduccionConvencional = limiteEntidad.fCostoProduccionConvencional;
        this.limiteRendimientoTransicion = 10;
        this.limiteRendimientoConvencional = 10;
        /*
        var validatorLimiteRendimientoTransicion: ValidatorFn = this._utilidadService.decimalRangeValidator(1, this.limiteRendimientoTransicion);
        var validatorLimiteRendimientoConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(1, this.limiteRendimientoConvencional);
        var validatorLimiteProduccionConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(1, this.limiteProduccionConvencional);

        const rendimientoTransicion = this.instrumentoFrijol.get('fRendimientoTransicion');
        const rendimientoConvencional = this.instrumentoFrijol.get('fRendimientoConvencional');
        const costoConvencional = this.instrumentoFrijol.get('fCostoConvencional');
        if (rendimientoTransicion != undefined && rendimientoConvencional != undefined && costoConvencional != undefined) {
          if (!rendimientoTransicion.hasValidator(validatorLimiteRendimientoTransicion)) {
            rendimientoTransicion.addValidators(validatorLimiteRendimientoTransicion);
          }
          if (!rendimientoConvencional.hasValidator(validatorLimiteRendimientoConvencional)) {
            rendimientoConvencional.addValidators(validatorLimiteRendimientoConvencional);
          }
          if (!costoConvencional.hasValidator(validatorLimiteProduccionConvencional)) {
            costoConvencional.addValidators(validatorLimiteProduccionConvencional);
          }
        }
      */
        this.actualizarDestinoProduccion(this.datosInstrumentoFrijol.iIdPorcentajeSiniestro != undefined ? this.datosInstrumentoFrijol.iIdPorcentajeSiniestro : 0);
        this.actualizarRangoRendimiento(this.datosInstrumentoFrijol.iIdPorcentajeSiniestro != undefined ? this.datosInstrumentoFrijol.iIdPorcentajeSiniestro : 0);

      }

      // Inicializar cache de DataSources y calcular inversión total
      this.actualizarTodosDataSources();

    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos del instrumento', 'error');
      console.error('Error loading technician data:', error);
    } finally {
      this.cdr.markForCheck();
    }
  }

  async guardarDatos(): Promise<void> {
    // Verificar si el instrumento está cancelado o completado
    if (this.estatusInstrumento === 4) {
      Swal.fire({
        icon: 'warning',
        title: 'Instrumento Cancelado',
        text: 'No se puede guardar un instrumento cancelado.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    if (this.estatusInstrumento === 3) {
      Swal.fire({
        icon: 'success',
        title: 'Instrumento Concluido',
        text: 'No se puede modificar un instrumento concluido.',
        confirmButtonColor: '#4caf50'
      });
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

    const datosInstrumento = this.instrumentoFrijol.value as IInstrumentoFrijolDTO;
    datosInstrumento.fCostoTransicion = 0;
    //datosInstrumento.fRendimientoConvencional = 0;
    datosInstrumento.iIdIntrumentoFrijol = this.idIntrumentoFrijol;
    datosInstrumento.pronaT_EtapaPracticaFrijol = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol;
    datosInstrumento.pronaT_InstrumentoFrijolTiposSiniestro = this.getTipoSiniestros(datosInstrumento.iIdTipoSiniestro);
    datosInstrumento.pronaT_GastosEtapaFrijol = this.getGastosEtapaFrijol();
    console.log(datosInstrumento);
    this.loading = true;
    try {
      await firstValueFrom(this.instrumentoSrvc.ActualizarInstrumentoFrijol(datosInstrumento, this.idInstrumentoAsignacion));
      // Actualizar solo los datos necesarios en memoria sin hacer una nueva petición al servidor
      this.datosInstrumentoFrijol = { ...this.datosInstrumentoFrijol, ...datosInstrumento };

      // Actualizar el estatus a 2 (En Proceso) si no lo está ya
      if (this.estatusInstrumento !== 2 && this.estatusInstrumento !== 3) {
        this.estatusInstrumento = 2;
        // Aquí podrías llamar a un servicio para actualizar el estatus en el backend si es necesario
      }

      this.loading = false;
      this.cdr.markForCheck();
      Swal.fire({
        icon: 'success',
        title: 'Éxito',
        text: 'Instrumento actualizado correctamente',
        confirmButtonColor: '#3085d6'
      });
    } catch (error) {
      this.loading = false;
      this.cdr.markForCheck();
      this._utilidadService.mostrarAlerta('Error al guardar el instrumento', 'error');
      console.error('Error saving instrument:', error);
    }
  }

  getTipoSiniestros(iIdsTipoSiniestro: number[]) {
    let tiposSiniestro: IInstrumentoFrijolTiposSiniestroDTO[] = [];
    if (iIdsTipoSiniestro != undefined) {
      iIdsTipoSiniestro.forEach((siniestro) => {
        const existeSiniestro = this.datosInstrumentoFrijol.pronaT_InstrumentoFrijolTiposSiniestro.find(t => t.iIdTipoSiniestro == siniestro);
        const nuevoSiniestro: IInstrumentoFrijolTiposSiniestroDTO = {
          iIdIntrumentoFrijol: this.datosInstrumentoFrijol.iIdIntrumentoFrijol,
          iIdIntrumentoFrijolTipoSiniestro: 0,
          iIdTipoSiniestro: siniestro
        }
        if (existeSiniestro != undefined) {
          nuevoSiniestro.iIdIntrumentoFrijolTipoSiniestro = existeSiniestro.iIdIntrumentoFrijolTipoSiniestro;
        }

        tiposSiniestro.push(nuevoSiniestro);
      })
    }
    return tiposSiniestro;
  }

  getDataSource(etapa: EtapaFrijolDTO): MatTableDataSource<EtapaPracticaFrijolDTO> {
    // Usar cache para evitar crear nuevos DataSources en cada change detection
    if (!this.dataSourcesCache.has(etapa.iIdEtapa)) {
      this.actualizarDataSource(etapa);
    }
    return this.dataSourcesCache.get(etapa.iIdEtapa)!;
  }

  private actualizarDataSource(etapa: EtapaFrijolDTO): void {
    if (this.datosInstrumentoFrijol != undefined) {
      const practicasEtapa = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.filter(m => m.iIdEtapa == etapa.iIdEtapa);
      const dataSource = new MatTableDataSource<EtapaPracticaFrijolDTO>(practicasEtapa);
      this.dataSourcesCache.set(etapa.iIdEtapa, dataSource);
    }
  }

  private actualizarTodosDataSources(): void {
    this.lista_CatEtapa.forEach(etapa => this.actualizarDataSource(etapa));
    this.actualizarInversionTotal();
  }

  getStyleHeader(etapa: EtapaFrijolDTO) {
    let styleHeader: string = "header-practica-style";
    styleHeader = styleHeader + etapa.iIdEtapa.toString();
    return styleHeader;

  }

  agregarPractica(event: MouseEvent, etapa: EtapaFrijolDTO) {
    event.stopPropagation();

    let datosAgregarPractica = {
      etapa: etapa,
      practicas: this.lista_CatPracticas.filter(p => p.iIdEtapaFrijol == etapa.iIdEtapa),
      tiposManejo: this.lista_CatTipoManejo,
      insumos: this.lista_CatInsumo,
      unidades: this.lista_CatUnidad,
      meses: this.lista_CatMeses,
      //nextId: Math.max(...this.datosInstrumentoMaiz.pronaT_EtapaPractica.map(p => p.iIdEtapaPractica)) + 1,
      nextId: this.idBase,
      idInstrumentoFrijol: this.datosInstrumentoFrijol.iIdIntrumentoFrijol

    }
    this.idBase++;



    this.dialog.open(ModalAgregarPracticaFrijolComponent, {
      disableClose: false,
      width: '95%',
      data: { datosPractica: datosAgregarPractica }
    }).afterClosed().subscribe(result => {
      if (result != undefined) {
        this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.push(result);
        this.actualizarDataSource(etapa);
        this.cdr.markForCheck();
      }
    });
  }


  editarPractica(etapa: EtapaFrijolDTO, practica: EtapaPracticaFrijolDTO) {
    let datosAgregarPractica = {
      etapa: etapa,
      practicas: this.lista_CatPracticas.filter(p => p.iIdEtapaFrijol == etapa.iIdEtapa),
      tiposManejo: this.lista_CatTipoManejo,
      insumos: this.lista_CatInsumo,
      unidades: this.lista_CatUnidad,
      meses: this.lista_CatMeses,
      idInstrumentoFrijol: this.datosInstrumentoFrijol.iIdIntrumentoFrijol,
      practicaEdit: practica
    }

    this.dialog.open(ModalAgregarPracticaFrijolComponent, {
      disableClose: false,
      width: '95%',
      data: { datosPractica: datosAgregarPractica }
    }).afterClosed().subscribe(result => {
      if (result != undefined) {
        const editaPractivca = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.findIndex(p => p.iIdEtapaPracticaFrijol == result.iIdEtapaPracticaFrijol);
        if (editaPractivca != -1) {
          this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol[editaPractivca] = result;
          this.actualizarDataSource(etapa);
          this.cdr.markForCheck();
        }
      }
    });
  }

  eliminarPractica(practica: EtapaPracticaFrijolDTO) {
    var eliminarPractica = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.findIndex(p => p.iIdEtapaPracticaFrijol == practica.iIdEtapaPracticaFrijol);
    if (eliminarPractica != -1) {


      Swal.fire({
        title: 'Confirmar eliminación',
        html: `¿Está seguro que deseas eliminar la practica: ${practica.practica.cDescPractica}?`,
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
          this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.splice(eliminarPractica, 1);
          const etapa = this.lista_CatEtapa.find(e => e.iIdEtapa === practica.iIdEtapa);
          if (etapa) {
            this.actualizarDataSource(etapa);
            this.cdr.markForCheck();
          }
        }
      });
    }
  }

  getGastosEtapaFrijol(): GastosEtapaFrijolDTO[] {
    let gastosEtapaFrijol: GastosEtapaFrijolDTO[] = [];
    this.lista_CatEtapa.forEach(etapa => {
      let gastoPractica = this.instrumentoFrijolGastosEtapa.get('fGastoEtapa_' + etapa.iIdEtapa.toString())?.value;
      if (gastoPractica != undefined && gastoPractica != null && !isNaN(Number(gastoPractica))) {
        const gasto: GastosEtapaFrijolDTO = {
          iIdInstrumento: this.datosInstrumentoFrijol.iIdIntrumentoFrijol,
          iIdEtapa: etapa.iIdEtapa,
          fGastoEtapa: Number(gastoPractica),
          iIdGastoEtapa: 0
        };

        gastosEtapaFrijol.push(gasto);
      }
    });

    return gastosEtapaFrijol;
  }

  cargarGastosEtapaFrijol() {
    this.datosInstrumentoFrijol.pronaT_GastosEtapaFrijol?.forEach(gastoEtapa => {
      const gastoControl = this.instrumentoFrijolGastosEtapa.get('fGastoEtapa_' + gastoEtapa.iIdEtapa.toString());
      if (gastoControl != undefined) {
        gastoControl.setValue(gastoEtapa.fGastoEtapa);
      }
    });
  }

  getLaborPorEtapa(etapa: EtapaFrijolDTO): string | undefined {
    let laborEtapa = this.lista_LaboresFrijolDTO.find(l => l.iIdEtapa == etapa.iIdEtapa);

    return this.formatCurrency(laborEtapa?.fMinimo) + ' y ' + this.formatCurrency(laborEtapa?.fMaximo);
  }

  formatCurrency(amount: number, locale: string = 'es-MX', currencyCode: string = 'MXN'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  }

  // TrackBy functions para optimizar ngFor
  trackByEtapaId(index: number, etapa: EtapaFrijolDTO): number {
    return etapa.iIdEtapa;
  }

  actualizarInversionTotal(): void {
    let totalInversion: number = 0;
    this.lista_CatEtapa.forEach(etapa => {
      let gastoPractica = this.instrumentoFrijolGastosEtapa.get('fGastoEtapa_' + etapa.iIdEtapa.toString())?.value;
      if (gastoPractica != undefined && gastoPractica != null && !isNaN(Number(gastoPractica))) {
        totalInversion += Number(gastoPractica);
      }
    });

    this.totalInversionCalculado = this.formatCurrency(totalInversion);
    this.instrumentoFrijol.get('fCostoTransicion').patchValue(this.totalInversionCalculado.replace("$", ""), { emitEvent: false });
  }

  deshabilitarEtapaRiego(iIdEtapa: number): boolean {
    const tipoSiniestro = this.instrumentoFrijol.get('iIdPorcentajeSiniestro')?.value;

    if ((this.esRegimenTemporal && iIdEtapa == EtapasFrijol.RIEGOS) || (tipoSiniestro == 5 && iIdEtapa == EtapasFrijol.COSECHA)) {
      return true;
    }
    return false;
  }

  deshabilitarRiego(idRegimenHidricoInst: number): void {
    if (idRegimenHidricoInst === 1) {
      this.esRegimenTemporal = true;
      //Deshabilitar y limpiar el gasto de riegos
      const gastoRiegoControl = this.instrumentoFrijolGastosEtapa.get('fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());

      //gastoRiegoControl?.removeValidators(Validators.required);
      //gastoRiegoControl?.markAsTouched();
      //gastoRiegoControl?.updateValueAndValidity();

      gastoRiegoControl?.reset();
      gastoRiegoControl?.disable();
      //Eliminar practicas de riego asociadas      
      this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol = this.datosInstrumentoFrijol.pronaT_EtapaPracticaFrijol.filter(ep => ep.iIdEtapa != EtapasMaiz.RIEGOS);
      //Elimninar gasto de riego de la lista de campos requeridos para aprobacion
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());

    }
    else {
      this.esRegimenTemporal = false;
      //Habilitar el gasto de riegos
      const gastoRiegoControl = this.instrumentoFrijolGastosEtapa.get('fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());
      gastoRiegoControl?.enable();

      gastoRiegoControl?.markAsTouched();
      gastoRiegoControl?.updateValueAndValidity();

      this.listaCamposReqrertidosAprobacion.push('fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());

    }

  }

  porcentajeSumaValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const formGroup = control as FormGroup;
      let suma: number = 0;

      const ctrolPorcentajeDestinoProduccion1 = formGroup.get('fPorcentajeDestinoProduccion1');
      const ctrolPorcentajeDestinoProduccion2 = formGroup.get('fPorcentajeDestinoProduccion2');
      const ctrolPorcentajeDestinoProduccion3 = formGroup.get('fPorcentajeDestinoProduccion3');

      if (ctrolPorcentajeDestinoProduccion1.disabled && ctrolPorcentajeDestinoProduccion2.disabled && ctrolPorcentajeDestinoProduccion3.disabled)
        return null;

      const porcentajeDestinoProduccion1 = parseFloat(formGroup.get('fPorcentajeDestinoProduccion1')?.value) || 0;
      const porcentajeDestinoProduccion2 = parseFloat(formGroup.get('fPorcentajeDestinoProduccion2')?.value) || 0;
      const porcentajeDestinoProduccion3 = parseFloat(formGroup.get('fPorcentajeDestinoProduccion3')?.value) || 0;

      if (ctrolPorcentajeDestinoProduccion1?.hasValidator(Validators.required))
        suma += porcentajeDestinoProduccion1;
      if (ctrolPorcentajeDestinoProduccion2?.hasValidator(Validators.required))
        suma += porcentajeDestinoProduccion2;
      if (ctrolPorcentajeDestinoProduccion3?.hasValidator(Validators.required))
        suma += porcentajeDestinoProduccion3;

      if (suma != 100)
        return {
          porcentajeSumaExceeded: {
            max: 100,
            actual: suma
          }
        };


      return null;
    }
  }

  editarDatos() {

    Object.keys(this.instrumentoFrijol.controls).forEach(key => {
      const control = this.instrumentoFrijol.get(key);
      if (this.hasRequired(key)) {
        control?.removeValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        control?.markAsTouched();
      }



    });

    Object.keys(this.instrumentoFrijolGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoFrijolGastosEtapa.get(key);
      if (this.hasRequired(key)) {
        control?.removeValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        control?.markAsTouched();
      }

    });

    const control = this.instrumentoFrijol.get('gastosEtapa');
    control?.clearValidators();
    control?.markAsTouched();
    control?.updateValueAndValidity({ onlySelf: true });

    

  }

}
