import { Component } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom, lastValueFrom, max } from 'rxjs';
import { InstrumentoLechePracticasDTO } from 'src/app/Interfaces/practica-leche-dto';
import { CatClimaDTO } from 'src/app/Interfaces/pronat-cat-clima-dto';
import { CatSistemaProductivoDTO } from 'src/app/Interfaces/pronat-cat-sistema-productivo-dto';
import { CampanasZoosanitariasDTO, CanalComercializacionDTO, InstrumentoLecheCausaDesechoDTO, InstrumentoLecheDiagnosticoMastitisDTO, InstrumentoLecheEnfermedadTrastornoDTO, InstrumentoLecheInfraestructuraDTO, InstrumentoLechePracticaOrdenaDTO, InstrumentoLecheProductoDTO, InstrumentoLecheTipoRegistroDTO, InstrumentoLecheTipoSuplementacionDTO, MetodoReproduccionDTO, OtrosIngresosDTO, PracticasLecheDTO, PRONAT_INST_LECHE_Cat_ActividadExtraDTO, PRONAT_INST_LECHE_Cat_AsociacionDTO, PRONAT_INST_LECHE_Cat_BioinsumosDTO, PRONAT_INST_LECHE_Cat_CampanaZoosanitariaDTO, PRONAT_INST_LECHE_Cat_CausaDesechoDTO, PRONAT_INST_LECHE_Cat_DiagnosticoMastitisDTO, PRONAT_INST_LECHE_Cat_EnfermedadTrastornoDTO, PRONAT_INST_LECHE_Cat_FuenteAguaAgrDTO, PRONAT_INST_LECHE_Cat_FuenteAguaGanDTO, PRONAT_INST_LECHE_Cat_GeneroDTO, PRONAT_INST_LECHE_Cat_IdentificacionAnimalesDTO, PRONAT_INST_LECHE_Cat_InfraestructuraDTO, PRONAT_INST_LECHE_Cat_MetodoReproductivoDTO, PRONAT_INST_LECHE_Cat_PracticaOrdenaDTO, PRONAT_INST_LECHE_Cat_ProductoDTO, PRONAT_INST_LECHE_Cat_QuienInseminaDTO, PRONAT_INST_LECHE_Cat_RealizaEmpadreDTO, PRONAT_INST_LECHE_Cat_SistemaPastoreoDTO, PRONAT_INST_LECHE_Cat_TenenciaTanqueDTO, PRONAT_INST_LECHE_Cat_TipoOrdenadoraDTO, PRONAT_INST_LECHE_Cat_TipoRegistroDTO, PRONAT_INST_LECHE_Cat_TipoSuplementacionDTO, RazasHatoDTO, RegimenAgrarioLecheDTO, RegimenPropiedadDTO, SistemaAlimentacionDTO, TipoLecheDTO, TipoOrdenaDTO } from 'src/app/Interfaces/pronat-catalogs-instrumento-leche-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { InstrumentosService } from 'src/app/Services/instrumentos.service';
import Swal from "sweetalert2";
import { ModalAgregarPracticaLecheComponent } from '../modal-agregar-practica-leche/modal-agregar-practica-leche.component';
import { MatDialog } from '@angular/material/dialog';
import { InstrumentoLecheDTO } from 'src/app/Interfaces/instrumento-leche-dto';
import { CatMesesDTO } from 'src/app/Interfaces/pronat-cat-meses-dto';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';

@Component({
  selector: 'app-carga-instrumento-leche',
  templateUrl: './carga-instrumento-leche.component.html',
  styleUrl: './carga-instrumento-leche.component.css',
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  standalone: false
})
export class CargaInstrumentoLecheComponent {

  instrumentoForm: FormGroup;
  loading: boolean = false;
  idIntrumentoLeche: number = 0;
  idInstrumentoAsignacion: number = 0;
  estatusInstrumento: number = 0;
  lista_CatClimas: CatClimaDTO[] = [];
  lista_CatMeses: CatMesesDTO[] = [];
  lista_CatPracticasLeche: PracticasLecheDTO[] = [];
  lista_CatSistemaProductivo: CatSistemaProductivoDTO[] = [];
  lista_CatRegimenPropiedad: RegimenPropiedadDTO[] = [];
  lista_CatRegimenAgrario: RegimenAgrarioLecheDTO[] = [];
  lista_CatSistemaAlimentacion: SistemaAlimentacionDTO[] = [];
  lista_CatCampanasZoosanitarias: CampanasZoosanitariasDTO[] = [];
  lista_CatMetodoReproduccion: MetodoReproduccionDTO[] = [];
  lista_CatRazasHato: RazasHatoDTO[] = [];
  lista_CatCanalComercializacion: CanalComercializacionDTO[] = [];
  lista_CatTipoLeche: TipoLecheDTO[] = [];
  lista_CatTipoOrdena: TipoOrdenaDTO[] = [];
  lista_CatOtrosIngresos: OtrosIngresosDTO[] = [];

  lista_CatGenero: PRONAT_INST_LECHE_Cat_GeneroDTO[] = [];
  lista_CatAsociacion: PRONAT_INST_LECHE_Cat_AsociacionDTO[] = [];
  lista_CatActividadExtra: PRONAT_INST_LECHE_Cat_ActividadExtraDTO[] = [];
  lista_CatSistemaPastoreo: PRONAT_INST_LECHE_Cat_SistemaPastoreoDTO[] = [];
  lista_CatProducto: PRONAT_INST_LECHE_Cat_ProductoDTO[] = [];
  lista_CatTipoOrdenadora: PRONAT_INST_LECHE_Cat_TipoOrdenadoraDTO[] = [];
  lista_CatInfraestructura: PRONAT_INST_LECHE_Cat_InfraestructuraDTO[] = [];
  lista_CatFuenteAguaAgr: PRONAT_INST_LECHE_Cat_FuenteAguaAgrDTO[] = [];
  lista_CatFuenteAguaGan: PRONAT_INST_LECHE_Cat_FuenteAguaGanDTO[] = [];
  lista_CatTenenciaTanque: PRONAT_INST_LECHE_Cat_TenenciaTanqueDTO[] = [];
  lista_CatIdentificacionAnimales: PRONAT_INST_LECHE_Cat_IdentificacionAnimalesDTO[] = [];
  lista_CatTipoRegistro: PRONAT_INST_LECHE_Cat_TipoRegistroDTO[] = [];
  lista_CatQuienInsemina: PRONAT_INST_LECHE_Cat_QuienInseminaDTO[] = [];
  lista_CatRealizaEmpadre: PRONAT_INST_LECHE_Cat_RealizaEmpadreDTO[] = [];
  lista_CatTipoSuplementacion: PRONAT_INST_LECHE_Cat_TipoSuplementacionDTO[] = [];
  lista_CatEnfermedadTrastorno: PRONAT_INST_LECHE_Cat_EnfermedadTrastornoDTO[] = [];
  lista_CatPracticaOrdena: PRONAT_INST_LECHE_Cat_PracticaOrdenaDTO[] = [];
  lista_CatDiagnosticoMastitis: PRONAT_INST_LECHE_Cat_DiagnosticoMastitisDTO[] = [];
  lista_CatCausaDesecho: PRONAT_INST_LECHE_Cat_CausaDesechoDTO[] = [];
  lista_CatBioinsumos: PRONAT_INST_LECHE_Cat_BioinsumosDTO[] = [];

  dataSource = new MatTableDataSource<InstrumentoLechePracticasDTO>();
  idBase: number = 0;
  datosInstrumentoLeche: InstrumentoLecheDTO;
  maxDecimalValue: number = 9999999999;
  maxIntegerValue: number = 999999999;

  diccionarioCamposErrores: Map<string, string> = new Map<string, string>();
  listaCamposReqrertidosAprobacion: string[] = [
    //'iIdCicloAgricola',
  ];

  displayedColumns: string[] = [
    'cDescPracticaLeche',
    'cDescMes',
    'actions'

  ];

  constructor(private fb: FormBuilder, private _pronatCatalogService: CatalogosService, private _utilidadService: UtilidadService,
    private url: ActivatedRoute, private instrumentoSrvc: InstrumentosService, private dialog: MatDialog) {
    this.url.paramMap.subscribe(param => {
      this.idIntrumentoLeche = Number(param.get("idInstrumento"));
      this.idInstrumentoAsignacion = Number(param.get("iCveInstrumentoAsignacion"));
    });
  }

  private ensureActiveControlsRequired(control: AbstractControl): void {
    // No-op: avoid injecting Validators.required programmatically
    return;
  }

  async completarInstrumento(): Promise<void> {
    // Do not add required validators programmatically; only mark touched
    this.instrumentoForm.markAllAsTouched();

    let camposFaltantes: string[] = [];

    Object.keys(this.instrumentoLeche.controls).forEach(key => {
      const control = this.instrumentoLeche.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });

        camposFaltantes.push(key);
      }

    });

    /*
    Object.keys(this.instrumentoMaizGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoMaizGastosEtapa.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity();

        camposFaltantes.push(key);
      }

    });

    */

    if (this.instrumentoForm.invalid) {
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

    const practicasFaltantes = this.validaPracticasFaltantes();
    const listaCamposErrores = this.getListaCamposErrores(camposFaltantes);

    if (camposFaltantes.length > 0 || practicasFaltantes.length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Por favor completa los campos obligatorios.',
        //text: 'Por favor completa los campos obligatorios: ' + camposFaltantes.join(', '),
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
      this.loading = true;
      try {

        const datosInstrumento = this.instrumentoLeche.value as InstrumentoLecheDTO;
        datosInstrumento.iIdInstrumentoLeche = this.idIntrumentoLeche;
        datosInstrumento.pronaT_InstrumentoLechePracticas = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas;

        datosInstrumento.pronaT_InstrumentoLecheCausaDesecho = this.getCausaDesecho(datosInstrumento.iIdCausaDesecho);
        datosInstrumento.pronaT_InstrumentoLecheDiagnosticoMastitis = this.getDiagnosticoMastitis(datosInstrumento.iIdDiagnosticoMastitis);
        datosInstrumento.pronaT_InstrumentoLecheEnfermedadTrastorno = this.getEnfermedadTrastorno(datosInstrumento.iIdEnfermedadTrastorno);
        datosInstrumento.pronaT_InstrumentoLecheInfraestructura = this.getInfraestructura(datosInstrumento.iIdInfraestructura);
        datosInstrumento.pronaT_InstrumentoLecheProducto = this.getProducto(datosInstrumento.iIdProducto);
        datosInstrumento.pronaT_InstrumentoLecheTipoRegistro = this.getTipoRegistro(datosInstrumento.iIdTipoRegistro);
        datosInstrumento.pronaT_InstrumentoLecheTipoSuplementacion = this.getTipoSuplementacion(datosInstrumento.iIdTipoSuplementacion);
        datosInstrumento.pronaT_InstrumentoLechePracticaOrdena = this.getPracticaOrdena(datosInstrumento.iIdPracticaOrdena);

        await firstValueFrom(this.instrumentoSrvc.CompletarInstrumentoAsignacionLeche(datosInstrumento, this.idInstrumentoAsignacion));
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
      const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoLeche.' + controlName) || this.instrumentoForm.get(controlName);
      if (ctrl && (ctrl.value == null || ctrl.value === '' || (typeof ctrl.value === 'number' && isNaN(ctrl.value)))) {
        esRequerido = true;
      }
    }

    //const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoLeche.' + controlName) || this.instrumentoForm.get(controlName);
    // Hide programmatic required messages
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

  get instrumentoLeche() {
    return this.instrumentoForm.get('instrumentoLeche') as FormArray;
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;
    await this.inicializarFormulario();
    await this.cargarDatosInstrumento();

    this.loading = false;
  }

  async inicializarFormulario(): Promise<void> {
    this.instrumentoForm = this.fb.group({
      datosInstrumento: this.fb.group({
        cTecnico: ['',],
        cCURPTecnico: ['',],
        cProductor: ['',],
        cCURPProductor: ['',],
        cRegion: ['',],
        cEstado: ['',],
        cMunicipio: ['',],
        cLocalidad: ['',],
        cEca: ['',],
        cUbicacion: ['',]
        //cRegimenPropiedad: ['',],
        //fSuperficie: ['',]
      }),
      instrumentoLeche: this.fb.group({
        dFechaCaptura: [null,],
        iIdClima: [null,],
        iIdSistemaProductivo: [null,],
        iIdRegimenPropiedad: [null,],
        iIdRegimenAgrario: [null,],
        iIdSistemaAlimentacion: [null,],
        iIdCampanasZoosanitarias: [null,],
        iTotalCabezas: [null, [this._utilidadService.integerRangeValidator(3, 100)]],
        iVacasOrdena: [null, [this._utilidadService.integerRangeValidator(3, 100)]],
        iVacasSecas: [null, [this._utilidadService.integerRangeValidator(1, 100)]],
        iVaquillas: [null, [this._utilidadService.integerRangeValidator(1, 100)]],
        iBecerrosMenos1Ano: [null, [this._utilidadService.integerRangeValidator(1, 100)]],
        iBecerrasMenos1Ano: [null, [this._utilidadService.integerRangeValidator(1, 100)]],

        iToreres: [null, [this._utilidadService.integerValidator(), Validators.max(this.maxIntegerValue)]],
        iSementales: [null, [this._utilidadService.integerValidator(), Validators.max(this.maxIntegerValue)]],


        iIdMetodoReproduccion: [null,],
        iIdRazasHato: [null,],



        fSuperficieForraje: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fSuperficiePastoreo: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fSuperficieCultivos: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        //iHaForraje: [null, [this._utilidadService.integerValidator()]],
        //iHaPastoreo: [null, [this._utilidadService.integerValidator()]],
        iIdCanalComercializacion: [null,],
        cEspecificarCanalComer: [{ value: null, disabled: true }],
        fPrecioVentaCanalComer: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fLitrosCanalComer: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        iIdOtrosIngresos: [null],

        iIdTipoLeche: [null,],
        iLitrosEntregados: [null, [this._utilidadService.integerValidator(), Validators.max(this.maxIntegerValue)]],
        iIdTipoOrdena: [null,],
        iPl: [null, [this._utilidadService.integerRangeValidator(5, 50)]],
        iProdLecheHato: [null, [this._utilidadService.integerValidator(), Validators.max(this.maxIntegerValue)]],
        bRecibePagoCalidad: [false,],
        iGrasas: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(20, 50)]],
        iProteinas: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(20, 50)]],
        iSolidosTotales: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(10, 18)]],
        iCelulasSomaticas: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(10000, 2000000)]],
        iReductasa: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(30, 180)]],
        bEntregaLecheQuesero: [false,],
        //iAcidez: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(5, 50)]],
        //iDensidad: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(5, 50)]],
        iPorcentajeVacasMastitis: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(5, 50)]],
        bDobleProposito: [false,],
        //iServiciosConcepcion: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(2, 3)]],
        //iPorcentajeGestacion: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(3, 100)]],
        iPorcentajePariciones: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(3, 100)]],
        iDiasAbiertos: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(1, 450)]],
        iInterrvaloPartos: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(1, 450)]],
        iEdadDestete: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(1, 100)]],
        fPesoDestete: [{ value: null, disabled: true }, [this._utilidadService.decimalRangeValidator(1, 100)]],
        bLecheriaFamiliar: [false,],
        iServiciosConcepcionFam: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(2, 3)]],
        iPorcentajeGestacionFam: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(3, 100)]],
        iPorcentajeParicionesFam: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(3, 100)]],
        iDiasAbiertosFam: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(1, 450)]],
        iInterrvaloPartosFam: [{ value: null, disabled: true }, [this._utilidadService.integerRangeValidator(1, 450)]],
        fIngresoTotal: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fCostosTotales: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fIngresoNetoUPP: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fCantidadLecheVendidaUPP: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        //iLecheVendidaAnio: [null, [this._utilidadService.integerValidator()]],
        fCostoLitroLeche: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fIngresoLitroLeche: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        fIngresoNetoLitroLeche: [null, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        //iIndiceCASI: [null, [this._utilidadService.integerValidator()]],

        iIdGenero: [null,],
        iEdad: [null, [this._utilidadService.integerRangeValidator(1, 100)]],
        iEscolaridad: [null, [this._utilidadService.integerRangeValidator(1, 10)]],
        iIdAsociacion: [null,],
        cNombreAsociacion: [{ value: null, disabled: true }],
        iIdActividadExtra: [null,],
        cOtraActividad: [{ value: null, disabled: true }],
        iSuperficieTotalForraje: [null, [this._utilidadService.integerRangeValidator(0, 50)]],
        iSuperficiePastoreo: [null, [this._utilidadService.integerRangeValidator(0, 50)]],
        iSuperficieForrajeCorte: [null, [this._utilidadService.integerRangeValidator(0, 50)]],
        iIdSistemaPastoreo: [null,],
        iIdProducto: [null,],
        iIdTipoOrdenadora: [null,],
        cOtraOrdenadora: [{ value: null, disabled: true }],
        iIdInfraestructura: [null,],
        iIdFuenteAguaAgr: [null,],
        iIdFuenteAguaGan: [null,],
        bTanqueEnfriamiento: [false,],
        fCapacidadTanque: [{ value: null, disabled: true }, [this._utilidadService.decimalValidator(), Validators.max(this.maxDecimalValue)]],
        iIdTenenciaTanque: [null,],
        iIdIdentificacionAnimales: [null,],
        iIdTipoRegistro: [null,],
        iIdQuienInsemina: [null,],
        bRealizaEmpadre: [null,],
        iIdRealizaEmpadre: [{ value: null, disabled: true },],
        bDeteccionEstros: [false,],
        bSincronizacionEstros: [false,],
        bDiagnosticoGestacion: [false,],
        bSuministraSuplementacion: [false,],
        iIdTipoSuplementacion: [{ value: null, disabled: true },],
        bProporcionaAlimentacion: [false,],
        iIdEnfermedadTrastorno: [null,],
        bAplicaCalendario: [false,],
        iIdPracticaOrdena: [null,],
        iIdDiagnosticoMastitis: [null,],
        iIdCausaDesecho: [null,],
        iIdBioinsumos: [null,],


      })
    });



    try {
      const [
        catalogosInstrumentoLeche

      ] = await Promise.all([
        lastValueFrom(this._pronatCatalogService.Leer_Catalogos_Instrumento_Leche()),
      ]);

      this.lista_CatClimas = catalogosInstrumentoLeche.value.climas;
      this.lista_CatSistemaProductivo = catalogosInstrumentoLeche.value.sistemaProductivo;
      this.lista_CatRegimenPropiedad = catalogosInstrumentoLeche.value.regimenPropiedad;
      this.lista_CatRegimenAgrario = catalogosInstrumentoLeche.value.regimenAgrarioLeche;
      this.lista_CatSistemaAlimentacion = catalogosInstrumentoLeche.value.sistemaAlimentacion;
      this.lista_CatCampanasZoosanitarias = catalogosInstrumentoLeche.value.campanasZoosanitarias;
      this.lista_CatMetodoReproduccion = catalogosInstrumentoLeche.value.metodoReproduccion;
      this.lista_CatRazasHato = catalogosInstrumentoLeche.value.razasHato;
      this.lista_CatCanalComercializacion = catalogosInstrumentoLeche.value.canalComercializacion;
      this.lista_CatTipoLeche = catalogosInstrumentoLeche.value.tipoLeche;
      this.lista_CatPracticasLeche = catalogosInstrumentoLeche.value.practicasLeche;
      this.lista_CatMeses = catalogosInstrumentoLeche.value.meses;
      this.lista_CatTipoOrdena = catalogosInstrumentoLeche.value.tipoOrdena;

      this.lista_CatGenero = catalogosInstrumentoLeche.value.genero;
      this.lista_CatAsociacion = catalogosInstrumentoLeche.value.asociacion;
      this.lista_CatActividadExtra = catalogosInstrumentoLeche.value.actividadExtra;
      this.lista_CatSistemaPastoreo = catalogosInstrumentoLeche.value.sistemaPastoreo;
      this.lista_CatProducto = catalogosInstrumentoLeche.value.producto;
      this.lista_CatTipoOrdenadora = catalogosInstrumentoLeche.value.tipoOrdenadora;
      this.lista_CatInfraestructura = catalogosInstrumentoLeche.value.infraestructura;
      this.lista_CatFuenteAguaAgr = catalogosInstrumentoLeche.value.fuenteAguaAgr;
      this.lista_CatFuenteAguaGan = catalogosInstrumentoLeche.value.fuenteAguaGan;
      this.lista_CatTenenciaTanque = catalogosInstrumentoLeche.value.tenenciaTanque;
      this.lista_CatIdentificacionAnimales = catalogosInstrumentoLeche.value.identificacionAnimales;
      this.lista_CatTipoRegistro = catalogosInstrumentoLeche.value.tipoRegistro;
      this.lista_CatQuienInsemina = catalogosInstrumentoLeche.value.quienInsemina;
      this.lista_CatRealizaEmpadre = catalogosInstrumentoLeche.value.realizaEmpadre;
      this.lista_CatTipoSuplementacion = catalogosInstrumentoLeche.value.tipoSuplementacion;
      this.lista_CatEnfermedadTrastorno = catalogosInstrumentoLeche.value.enfermedadTrastorno;
      this.lista_CatPracticaOrdena = catalogosInstrumentoLeche.value.practicaOrdena;
      this.lista_CatDiagnosticoMastitis = catalogosInstrumentoLeche.value.diagnosticoMastitis;
      this.lista_CatCausaDesecho = catalogosInstrumentoLeche.value.causaDesecho;
      this.lista_CatBioinsumos = catalogosInstrumentoLeche.value.bioinsumos;
      this.lista_CatOtrosIngresos = catalogosInstrumentoLeche.value.otrosIngresos;

      this.cargarDicionarioErrores();

      this.instrumentoLeche.get('iIdAsociacion')?.valueChanges.subscribe(val => {
        const ctrl = this.instrumentoLeche.get('cNombreAsociacion');
        // No activar controles si el instrumento está concluido o cancelado
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl?.disable();
          ctrl?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === 1) { ctrl?.enable(); ctrl?.setValidators([/*Validators.required*/, Validators.maxLength(100)]); }
        else { ctrl?.reset(); ctrl?.clearValidators(); ctrl?.disable(); }
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('iIdActividadExtra')?.valueChanges.subscribe(val => {
        const ctrl = this.instrumentoLeche.get('cOtraActividad');
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl?.disable();
          ctrl?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === 4) { ctrl?.enable(); ctrl?.setValidators([/*Validators.required*/, Validators.maxLength(100)]); }
        else { ctrl?.reset(); ctrl?.clearValidators(); ctrl?.disable(); }
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('iIdTipoOrdenadora')?.valueChanges.subscribe(val => {
        const ctrl = this.instrumentoLeche.get('cOtraOrdenadora');
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl?.disable();
          ctrl?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === 4) { ctrl?.enable(); ctrl?.setValidators([/*Validators.required*/, Validators.maxLength(100)]); }
        else { ctrl?.reset(); ctrl?.clearValidators(); ctrl?.disable(); }
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('bTanqueEnfriamiento')?.valueChanges.subscribe(val => {
        const ctrl = this.instrumentoLeche.get('fCapacidadTanque');
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl?.disable();
          ctrl?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === true) { ctrl?.enable(); }
        else { ctrl?.reset(); ctrl?.disable(); }
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('bRealizaEmpadre')?.valueChanges.subscribe(val => {
        const ctrl = this.instrumentoLeche.get('iIdRealizaEmpadre');
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl?.disable();
          ctrl?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === true) { ctrl?.enable(); }
        else { ctrl?.reset(); ctrl?.disable(); }
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('bSuministraSuplementacion')?.valueChanges.subscribe(val => {
        const ctrl = this.instrumentoLeche.get('iIdTipoSuplementacion');
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl?.disable();
          ctrl?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === true) { ctrl?.enable(); }
        else { ctrl?.reset(); ctrl?.disable(); }
        ctrl?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('bRecibePagoCalidad')?.valueChanges.subscribe(val => {
        const ctrl1 = this.instrumentoLeche.get('iGrasas');
        const ctrl2 = this.instrumentoLeche.get('iProteinas');
        const ctrl3 = this.instrumentoLeche.get('iSolidosTotales');
        const ctrl4 = this.instrumentoLeche.get('iCelulasSomaticas');
        const ctrl5 = this.instrumentoLeche.get('iReductasa');
        if (this.estatusInstrumento === 3 || this.estatusInstrumento === 4) {
          ctrl1?.disable(); ctrl2?.disable(); ctrl3?.disable(); ctrl4?.disable(); ctrl5?.disable();
          ctrl1?.updateValueAndValidity({ emitEvent: false });
          ctrl2?.updateValueAndValidity({ emitEvent: false });
          ctrl3?.updateValueAndValidity({ emitEvent: false });
          ctrl4?.updateValueAndValidity({ emitEvent: false });
          ctrl5?.updateValueAndValidity({ emitEvent: false });
          return;
        }
        if (val === true) { ctrl1?.enable(); ctrl2?.enable(); ctrl3?.enable(); ctrl4?.enable(); ctrl5?.enable(); }
        else { ctrl1?.reset(); ctrl1?.disable(); ctrl2?.reset(); ctrl2?.disable(); ctrl3?.reset(); ctrl3?.disable(); ctrl4?.reset(); ctrl4?.disable(); ctrl5?.reset(); ctrl5?.disable(); }
        ctrl1?.updateValueAndValidity({ emitEvent: false });
        ctrl2?.updateValueAndValidity({ emitEvent: false });
        ctrl3?.updateValueAndValidity({ emitEvent: false });
        ctrl4?.updateValueAndValidity({ emitEvent: false });
        ctrl5?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('bEntregaLecheQuesero')?.valueChanges.subscribe(val => {
        const ctrl1 = this.instrumentoLeche.get('iAcidez');
        const ctrl2 = this.instrumentoLeche.get('iDensidad');
        const ctrl3 = this.instrumentoLeche.get('iPorcentajeVacasMastitis');

        if (val === true) { ctrl1?.enable(); ctrl2?.enable(); ctrl3?.enable(); }
        else { ctrl1?.reset(); ctrl1?.disable(); ctrl2?.reset(); ctrl2?.disable(); ctrl3?.reset(); ctrl3?.disable(); }
        ctrl1?.updateValueAndValidity({ emitEvent: false });
        ctrl2?.updateValueAndValidity({ emitEvent: false });
        ctrl3?.updateValueAndValidity({ emitEvent: false });

      });

      this.instrumentoLeche.get('bDobleProposito')?.valueChanges.subscribe(val => {
        const ctrl1 = this.instrumentoLeche.get('iServiciosConcepcion');
        const ctrl2 = this.instrumentoLeche.get('iPorcentajeGestacion');
        const ctrl3 = this.instrumentoLeche.get('iPorcentajePariciones');
        const ctrl4 = this.instrumentoLeche.get('iDiasAbiertos');
        const ctrl5 = this.instrumentoLeche.get('iInterrvaloPartos');
        const ctrl6 = this.instrumentoLeche.get('iEdadDestete');
        const ctrl7 = this.instrumentoLeche.get('fPesoDestete');
        if (val === true) { ctrl1?.enable(); ctrl2?.enable(); ctrl3?.enable(); ctrl4?.enable(); ctrl5?.enable(); ctrl6?.enable(); ctrl7?.enable(); }
        else { ctrl1?.reset(); ctrl1?.disable(); ctrl2?.reset(); ctrl2?.disable(); ctrl3?.reset(); ctrl3?.disable(); ctrl4?.reset(); ctrl4?.disable(); ctrl5?.reset(); ctrl5?.disable(); ctrl6?.reset(); ctrl6?.disable(); ctrl7?.reset(); ctrl7?.disable(); }
        ctrl1?.updateValueAndValidity({ emitEvent: false });
        ctrl2?.updateValueAndValidity({ emitEvent: false });
        ctrl3?.updateValueAndValidity({ emitEvent: false });
        ctrl4?.updateValueAndValidity({ emitEvent: false });
        ctrl5?.updateValueAndValidity({ emitEvent: false });
        ctrl6?.updateValueAndValidity({ emitEvent: false });
        ctrl7?.updateValueAndValidity({ emitEvent: false });
      });

      this.instrumentoLeche.get('bLecheriaFamiliar')?.valueChanges.subscribe(val => {
        const ctrl1 = this.instrumentoLeche.get('iServiciosConcepcionFam');
        const ctrl2 = this.instrumentoLeche.get('iPorcentajeGestacionFam');
        const ctrl3 = this.instrumentoLeche.get('iPorcentajeParicionesFam');
        const ctrl4 = this.instrumentoLeche.get('iDiasAbiertosFam');
        const ctrl5 = this.instrumentoLeche.get('iInterrvaloPartosFam');

        if (val === true) { ctrl1?.enable(); ctrl2?.enable(); ctrl3?.enable(); ctrl4?.enable(); ctrl5?.enable(); }
        else { ctrl1?.reset(); ctrl1?.disable(); ctrl2?.reset(); ctrl2?.disable(); ctrl3?.reset(); ctrl3?.disable(); ctrl4?.reset(); ctrl4?.disable(); ctrl5?.reset(); ctrl5?.disable(); }
        ctrl1?.updateValueAndValidity({ emitEvent: false });
        ctrl2?.updateValueAndValidity({ emitEvent: false });
        ctrl3?.updateValueAndValidity({ emitEvent: false });
        ctrl4?.updateValueAndValidity({ emitEvent: false });
        ctrl5?.updateValueAndValidity({ emitEvent: false });

      });



      this.instrumentoLeche.get('iIdCanalComercializacion')?.valueChanges.subscribe(val => {
        const ctrl1 = this.instrumentoLeche.get('cEspecificarCanalComer');
        if (val === 4 || val === 5) {
          ctrl1?.enable();
        }
        else {
          ctrl1?.reset();
          ctrl1?.disable();
          ctrl1?.updateValueAndValidity({ emitEvent: false });
        }
      });





    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }

  }

  async cargarDatosInstrumento(): Promise<void> {
    try {
      const datosInstrumentos = await firstValueFrom(this.instrumentoSrvc.Leer_InstrumentoLeche(this.idIntrumentoLeche, this.idInstrumentoAsignacion));
      this.datosInstrumentoLeche = datosInstrumentos.value.instrumentoLeche;
      this.datosInstrumento.patchValue(datosInstrumentos.value.datosInstrumento);
      this.instrumentoLeche.patchValue(datosInstrumentos.value.instrumentoLeche);
      this.dataSource.data = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas;

      // Guardar estatus del instrumento y deshabilitar si corresponde
      this.estatusInstrumento = datosInstrumentos.value.datosInstrumento.iCveCatEstatusAsignacion ?? 0;
      if (this.estatusInstrumento === 4 || this.estatusInstrumento === 3) {
        console.warn('⚠️ INSTRUMENTO CANCELADO/COMPLETADO - Deshabilitando formulario');
        this.instrumentoForm.disable();
      }

      var isMinimo: number = Math.max(...this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas.map(p => p.iIdIntrumentoLechePractica)) + 1;
      if (isMinimo == Infinity || isMinimo == -Infinity || isMinimo == undefined || isMinimo == 0)
        isMinimo = Math.floor(Math.random() * 1000);
      this.idBase = Math.floor(Math.random() * (isMinimo + 1)) + (isMinimo + 50);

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

    const datosInstrumento = this.instrumentoLeche.value as InstrumentoLecheDTO;
    datosInstrumento.iIdInstrumentoLeche = this.idIntrumentoLeche;
    datosInstrumento.pronaT_InstrumentoLechePracticas = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas;

    datosInstrumento.pronaT_InstrumentoLecheCausaDesecho = this.getCausaDesecho(datosInstrumento.iIdCausaDesecho);
    datosInstrumento.pronaT_InstrumentoLecheDiagnosticoMastitis = this.getDiagnosticoMastitis(datosInstrumento.iIdDiagnosticoMastitis);
    datosInstrumento.pronaT_InstrumentoLecheEnfermedadTrastorno = this.getEnfermedadTrastorno(datosInstrumento.iIdEnfermedadTrastorno);
    datosInstrumento.pronaT_InstrumentoLecheInfraestructura = this.getInfraestructura(datosInstrumento.iIdInfraestructura);
    datosInstrumento.pronaT_InstrumentoLecheProducto = this.getProducto(datosInstrumento.iIdProducto);
    datosInstrumento.pronaT_InstrumentoLecheTipoRegistro = this.getTipoRegistro(datosInstrumento.iIdTipoRegistro);
    datosInstrumento.pronaT_InstrumentoLecheTipoSuplementacion = this.getTipoSuplementacion(datosInstrumento.iIdTipoSuplementacion);
    datosInstrumento.pronaT_InstrumentoLechePracticaOrdena = this.getPracticaOrdena(datosInstrumento.iIdPracticaOrdena);


    this.loading = true;
    await firstValueFrom(this.instrumentoSrvc.ActualizarInstrumentoLeche(datosInstrumento, this.idInstrumentoAsignacion));
    await this.cargarDatosInstrumento();
    this.loading = false;
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Instrumento actualizado correctamente',
      confirmButtonColor: '#3085d6'
    });


  }

  exportarExcel(): void { }

  agregarPractica(event: MouseEvent) {
    let datosAgregarPractica = {
      practicas: this.lista_CatPracticasLeche,
      meses: this.lista_CatMeses,
      nextId: this.idBase,
      iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche
    }
    this.idBase++;



    this.dialog.open(ModalAgregarPracticaLecheComponent, {
      disableClose: false,
      width: '95%',
      data: { datosPractica: datosAgregarPractica }
    }).afterClosed().subscribe(result => {
      if (result != undefined) {
        this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas.push(result);
        this.dataSource.data = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas;
      }
    });
  }

  editarPractica(practica: InstrumentoLechePracticasDTO) {


    let datosAgregarPractica = {
      practicas: this.lista_CatPracticasLeche,
      meses: this.lista_CatMeses,
      nextId: this.idBase,
      iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
      practicaEdit: practica
    }

    this.dialog.open(ModalAgregarPracticaLecheComponent, {
      disableClose: false,
      width: '95%',
      data: { datosPractica: datosAgregarPractica }
    }).afterClosed().subscribe(result => {
      var editaPractivca = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas.findIndex(p => p.iIdIntrumentoLechePractica == result.iIdIntrumentoLechePractica);
      if (editaPractivca != -1) {
        this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas[editaPractivca] = result;
        this.dataSource.data = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas;
      }

    });

  }


  eliminarPractica(practica: InstrumentoLechePracticasDTO) {

    var eliminarPractica = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas.findIndex(p => p.iIdIntrumentoLechePractica == practica.iIdIntrumentoLechePractica);
    if (eliminarPractica != -1) {


      Swal.fire({
        title: 'Confirmar eliminación',
        html: `¿Está seguro que deseas eliminar la practica: ${practica.iIdPracticaNavigation.cDescPracticaLeche}?`,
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
          this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas.splice(eliminarPractica, 1);
          this.dataSource.data = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticas;
        }
      });



    }

  }

  getCausaDesecho(iIdsCausaDesecho: number[]) {
    let causasDesecho: InstrumentoLecheCausaDesechoDTO[] = [];
    if (iIdsCausaDesecho != undefined) {
      iIdsCausaDesecho.forEach((causaDesecho) => {
        const existeCausaDesecho = this.datosInstrumentoLeche.pronaT_InstrumentoLecheCausaDesecho.find(t => t.iIdCausaDesecho == causaDesecho);
        const nuevoCausaDesecho: InstrumentoLecheCausaDesechoDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheCausaDesecho: 0,
          iIdCausaDesecho: causaDesecho
        }
        if (existeCausaDesecho != undefined) {
          nuevoCausaDesecho.iIdInstrumentoLecheCausaDesecho = existeCausaDesecho.iIdInstrumentoLecheCausaDesecho;
        }
        causasDesecho.push(nuevoCausaDesecho);
      })
    }
    return causasDesecho;
  }

  getDiagnosticoMastitis(iIdsDiagnosticoMastitis: number[]) {
    let diagnosticosMastitis: InstrumentoLecheDiagnosticoMastitisDTO[] = [];
    if (iIdsDiagnosticoMastitis != undefined) {
      iIdsDiagnosticoMastitis.forEach((diagnosticoMastitis) => {
        const existeDiagnosticoMastitis = this.datosInstrumentoLeche.pronaT_InstrumentoLecheDiagnosticoMastitis.find(t => t.iIdDiagnosticoMastitis == diagnosticoMastitis);
        const nuevoDiagnosticoMastitis: InstrumentoLecheDiagnosticoMastitisDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheDiagnosticoMastitis: 0,
          iIdDiagnosticoMastitis: diagnosticoMastitis
        }
        if (existeDiagnosticoMastitis != undefined) {
          nuevoDiagnosticoMastitis.iIdInstrumentoLecheDiagnosticoMastitis = existeDiagnosticoMastitis.iIdInstrumentoLecheDiagnosticoMastitis;
        }
        diagnosticosMastitis.push(nuevoDiagnosticoMastitis);
      })
    }
    return diagnosticosMastitis;
  }

  getEnfermedadTrastorno(iIdsEnfermedadTrastorno: number[]) {
    let enfermedadesTrastorno: InstrumentoLecheEnfermedadTrastornoDTO[] = [];
    if (iIdsEnfermedadTrastorno != undefined) {
      iIdsEnfermedadTrastorno.forEach((enfermedadTrastorno) => {
        const existeEnfermedadTrastorno = this.datosInstrumentoLeche.pronaT_InstrumentoLecheEnfermedadTrastorno.find(t => t.iIdEnfermedadTrastorno == enfermedadTrastorno);
        const nuevoEnfermedadTrastorno: InstrumentoLecheEnfermedadTrastornoDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheEnfermedadTrastorno: 0,
          iIdEnfermedadTrastorno: enfermedadTrastorno
        }
        if (existeEnfermedadTrastorno != undefined) {
          nuevoEnfermedadTrastorno.iIdInstrumentoLecheEnfermedadTrastorno = existeEnfermedadTrastorno.iIdInstrumentoLecheEnfermedadTrastorno;
        }
        enfermedadesTrastorno.push(nuevoEnfermedadTrastorno);
      })
    }
    return enfermedadesTrastorno;
  }

  getInfraestructura(iIdsInfraestructura: number[]) {
    let infraestructuras: InstrumentoLecheInfraestructuraDTO[] = [];
    if (iIdsInfraestructura != undefined) {
      iIdsInfraestructura.forEach((infra) => {
        const existeInfraestructura = this.datosInstrumentoLeche.pronaT_InstrumentoLecheInfraestructura.find(t => t.iIdInfraestructura == infra);
        const nuevoInfraestructura: InstrumentoLecheInfraestructuraDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheInfraestructura: 0,
          iIdInfraestructura: infra
        }
        if (existeInfraestructura != undefined) {
          nuevoInfraestructura.iIdInstrumentoLecheInfraestructura = existeInfraestructura.iIdInstrumentoLecheInfraestructura;
        }

        infraestructuras.push(nuevoInfraestructura);
      })
    }
    return infraestructuras;
  }

  getPracticaOrdena(iIdsPracticaOrdena: number[]) {
    let practicasOrdena: InstrumentoLechePracticaOrdenaDTO[] = [];
    if (iIdsPracticaOrdena != undefined) {
      iIdsPracticaOrdena.forEach((practicaOrdena) => {
        const existePracticaOrdena = this.datosInstrumentoLeche.pronaT_InstrumentoLechePracticaOrdena.find(t => t.iIdPracticaOrdena == practicaOrdena);
        const nuevoPracticaOrdena: InstrumentoLechePracticaOrdenaDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLechePracticaOrdena: 0,
          iIdPracticaOrdena: practicaOrdena
        }
        if (existePracticaOrdena != undefined) {
          nuevoPracticaOrdena.iIdInstrumentoLechePracticaOrdena = existePracticaOrdena.iIdInstrumentoLechePracticaOrdena;
        }

        practicasOrdena.push(nuevoPracticaOrdena);
      })
    }
    return practicasOrdena;
  }

  getProducto(iIdsProducto: number[]) {
    let productos: InstrumentoLecheProductoDTO[] = [];
    if (iIdsProducto != undefined) {
      iIdsProducto.forEach((producto) => {
        const existeProducto = this.datosInstrumentoLeche.pronaT_InstrumentoLecheProducto.find(t => t.iIdProducto == producto);
        const nuevoProducto: InstrumentoLecheProductoDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheProducto: 0,
          iIdProducto: producto
        }
        if (existeProducto != undefined) {
          nuevoProducto.iIdInstrumentoLecheProducto = existeProducto.iIdInstrumentoLecheProducto;
        }

        productos.push(nuevoProducto);
      })
    }
    return productos;
  }

  getTipoRegistro(iIdsTipoRegistro: number[]) {
    let tiposRegistro: InstrumentoLecheTipoRegistroDTO[] = [];
    if (iIdsTipoRegistro != undefined) {
      iIdsTipoRegistro.forEach((tipoRegistro) => {
        const existeTipoRegistro = this.datosInstrumentoLeche.pronaT_InstrumentoLecheTipoRegistro.find(t => t.iIdTipoRegistro == tipoRegistro);
        const nuevoTipoRegistro: InstrumentoLecheTipoRegistroDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheTipoRegistro: 0,
          iIdTipoRegistro: tipoRegistro
        }
        if (existeTipoRegistro != undefined) {
          nuevoTipoRegistro.iIdInstrumentoLecheTipoRegistro = existeTipoRegistro.iIdInstrumentoLecheTipoRegistro;
        }

        tiposRegistro.push(nuevoTipoRegistro);
      })
    }
    return tiposRegistro;
  }

  getTipoSuplementacion(iIdsTipoSuplementacion: number[]) {
    let tiposSuplementacion: InstrumentoLecheTipoSuplementacionDTO[] = [];
    if (iIdsTipoSuplementacion != undefined) {
      iIdsTipoSuplementacion.forEach((tipoSuplementacion) => {
        const existeTipoSuplementacion = this.datosInstrumentoLeche.pronaT_InstrumentoLecheTipoSuplementacion.find(t => t.iIdTipoSuplementacion == tipoSuplementacion);
        const nuevoTipoSuplementacion: InstrumentoLecheTipoSuplementacionDTO = {
          iIdInstrumentoLeche: this.datosInstrumentoLeche.iIdInstrumentoLeche,
          iIdInstrumentoLecheTipoSuplementacion: 0,
          iIdTipoSuplementacion: tipoSuplementacion
        }
        if (existeTipoSuplementacion != undefined) {
          nuevoTipoSuplementacion.iIdInstrumentoLecheTipoSuplementacion = existeTipoSuplementacion.iIdInstrumentoLecheTipoSuplementacion;
        }

        tiposSuplementacion.push(nuevoTipoSuplementacion);
      })
    }
    return tiposSuplementacion;
  }

  editarDatos() {

    Object.keys(this.instrumentoLeche.controls).forEach(key => {
      const control = this.instrumentoLeche.get(key);
      if (this.hasRequired(key)) {
        control?.removeValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        control?.markAsTouched();
      }
    });


  }

  getAllErrors(): string[] {
    const errores: string[] = [];
    Object.keys(this.instrumentoLeche.controls).forEach(key => {
      const control = this.instrumentoLeche.get(key);
      if (control && control.invalid && control.errors) {
        errores.push(this.getCampoError(key));
      }
    });

    if (this.instrumentoLeche.errors != undefined)
      Object.keys(this.instrumentoLeche.errors).forEach(key => {
        errores.push(this.getCampoError(key));
      });

    return errores;
  }

  getCampoError(campo: string): string {
    return this.diccionarioCamposErrores.get(campo) || campo;
  }

  cargarDicionarioErrores(): void {
    this.diccionarioCamposErrores.set('dFechaCaptura', 'Fecha captura');
    this.diccionarioCamposErrores.set('iIdClima', 'Clima');
    this.diccionarioCamposErrores.set('iIdSistemaProductivo','Sistema productivo');
    this.diccionarioCamposErrores.set('iIdRegimenPropiedad','Régimen de propiedad');
    this.diccionarioCamposErrores.set('iIdRegimenAgrario','Régimen agrario');
    this.diccionarioCamposErrores.set('iIdSistemaAlimentacion','Sistema de alimentación');
    this.diccionarioCamposErrores.set('iIdCampanasZoosanitarias','Campañas zoosanitarias');
    this.diccionarioCamposErrores.set('iTotalCabezas','Total de cabezas');
    this.diccionarioCamposErrores.set('iVacasOrdena','Vacas de ordeña');
    this.diccionarioCamposErrores.set('iVacasSecas','Vacas secas');
    this.diccionarioCamposErrores.set('iVaquillas','Vaquillas');
    this.diccionarioCamposErrores.set('iBecerrosMenos1Ano','Becerros menores a 1 año');
    this.diccionarioCamposErrores.set('iBecerrasMenos1Ano','Becerras menores a 1 año');
    this.diccionarioCamposErrores.set('iToreres','Toros');
    this.diccionarioCamposErrores.set('iSementales','Sementales');
    this.diccionarioCamposErrores.set('iIdMetodoReproduccion','Método de reproducción');
    this.diccionarioCamposErrores.set('iIdRazasHato','Razas del hato');
    this.diccionarioCamposErrores.set('fSuperficieForraje','Superficie de forraje (ha)');
    this.diccionarioCamposErrores.set('fSuperficiePastoreo','Superficie de pastoreo (ha)');
    this.diccionarioCamposErrores.set('fSuperficieCultivos','Superficie de cultivos (ha)');
    this.diccionarioCamposErrores.set('iIdCanalComercializacion','Canal de comercialización');
    this.diccionarioCamposErrores.set('cEspecificarCanalComer','Especificar canal de comercialización');
    this.diccionarioCamposErrores.set('fPrecioVentaCanalComer','Precio de venta canal de comercialización');
    this.diccionarioCamposErrores.set('fLitrosCanalComer','Litros vendidos canal de comercialización');
    this.diccionarioCamposErrores.set('iIdOtrosIngresos','Otros ingresos');
    this.diccionarioCamposErrores.set('iIdTipoLeche','Tipo de leche');
    this.diccionarioCamposErrores.set('iLitrosEntregados','Litros entregados');
    this.diccionarioCamposErrores.set('iIdTipoOrdena','Tipo de ordena');
    this.diccionarioCamposErrores.set('iPl','Pl');
    this.diccionarioCamposErrores.set('iProdLecheHato','Producción de leche (hato)');
    this.diccionarioCamposErrores.set('bRecibePagoCalidad','Recibe pago por calidad');
    this.diccionarioCamposErrores.set('iGrasas','% Grasas');
    this.diccionarioCamposErrores.set('iProteinas','% Proteínas');
    this.diccionarioCamposErrores.set('iSolidosTotales','% Sólidos totales');
    this.diccionarioCamposErrores.set('iCelulasSomaticas','Células somáticas');
    this.diccionarioCamposErrores.set('iReductasa','Reductasa');
    this.diccionarioCamposErrores.set('bEntregaLecheQuesero','Entrega leche a quesero');
    this.diccionarioCamposErrores.set('iAcidez','Acidez');
    this.diccionarioCamposErrores.set('iDensidad','Densidad');
    this.diccionarioCamposErrores.set('iPorcentajeVacasMastitis','% Vacas con mastitis');
    this.diccionarioCamposErrores.set('bDobleProposito','Doble propósito');
    this.diccionarioCamposErrores.set('iServiciosConcepcion','Servicios de concepción');
    this.diccionarioCamposErrores.set('iPorcentajeGestacion','% Gestación');
    this.diccionarioCamposErrores.set('iPorcentajePariciones','% Pariciones');
    this.diccionarioCamposErrores.set('iDiasAbiertos','Días abiertos');
    this.diccionarioCamposErrores.set('iInterrvaloPartos','Intervalo entre partos (días)');
    this.diccionarioCamposErrores.set('iEdadDestete','Edad de destete (meses)');
    this.diccionarioCamposErrores.set('fPesoDestete','Peso al destete (kg)');
    this.diccionarioCamposErrores.set('bLecheriaFamiliar','Lechería familiar');
    this.diccionarioCamposErrores.set('iServiciosConcepcionFam','Servicios de concepción (familiar)');
    this.diccionarioCamposErrores.set('iPorcentajeGestacionFam','% Gestación (familiar)');
    this.diccionarioCamposErrores.set('iPorcentajeParicionesFam','% Pariciones (familiar)');
    this.diccionarioCamposErrores.set('iDiasAbiertosFam','Días abiertos (familiar)');
    this.diccionarioCamposErrores.set('iInterrvaloPartosFam','Intervalo entre partos (familiar)');
    this.diccionarioCamposErrores.set('fIngresoTotal','Ingreso total');
    this.diccionarioCamposErrores.set('fCostosTotales','Costos totales');
    this.diccionarioCamposErrores.set('fIngresoNetoUPP','Cantidad de leche producida UPP (l)');
    this.diccionarioCamposErrores.set('fCantidadLecheVendidaUPP','Cantidad de leche vendida UPP');
    this.diccionarioCamposErrores.set('fCostoLitroLeche','Costo por litro de leche');
    this.diccionarioCamposErrores.set('fIngresoLitroLeche','Ingreso por litro de leche');
    this.diccionarioCamposErrores.set('fIngresoNetoLitroLeche','Ingreso neto por litro de leche');
    this.diccionarioCamposErrores.set('iIdGenero','Género');
    this.diccionarioCamposErrores.set('iEdad','Edad');
    this.diccionarioCamposErrores.set('iEscolaridad','Escolaridad');
    this.diccionarioCamposErrores.set('iIdAsociacion','Asociación');
    this.diccionarioCamposErrores.set('cNombreAsociacion','Nombre de la asociación');
    this.diccionarioCamposErrores.set('iIdActividadExtra','Actividad extra');
    this.diccionarioCamposErrores.set('cOtraActividad','Otra actividad');
    this.diccionarioCamposErrores.set('iSuperficieTotalForraje','Superficie total de forraje (ha)');
    this.diccionarioCamposErrores.set('iSuperficiePastoreo','Superficie de pastoreo (ha)');
    this.diccionarioCamposErrores.set('iSuperficieForrajeCorte','Superficie forraje de corte (ha)');
    this.diccionarioCamposErrores.set('iIdSistemaPastoreo','Sistema de pastoreo');
    this.diccionarioCamposErrores.set('iIdProducto','Producto');
    this.diccionarioCamposErrores.set('iIdTipoOrdenadora','Tipo de ordenadora');
    this.diccionarioCamposErrores.set('cOtraOrdenadora','Otra ordenadora');
    this.diccionarioCamposErrores.set('iIdInfraestructura','Infraestructura');
    this.diccionarioCamposErrores.set('iIdFuenteAguaAgr','Fuente de agua agrícola');
    this.diccionarioCamposErrores.set('iIdFuenteAguaGan','Fuente de agua ganadera');
    this.diccionarioCamposErrores.set('bTanqueEnfriamiento','Tanque de enfriamiento');
    this.diccionarioCamposErrores.set('fCapacidadTanque','Capacidad del tanque (L)');
    this.diccionarioCamposErrores.set('iIdTenenciaTanque','Tenencia del tanque');
    this.diccionarioCamposErrores.set('iIdIdentificacionAnimales','Identificación de animales');
    this.diccionarioCamposErrores.set('iIdTipoRegistro','Tipo de registro');
    this.diccionarioCamposErrores.set('iIdQuienInsemina','Quién insemina');
    this.diccionarioCamposErrores.set('bRealizaEmpadre','Realiza empadre');
    this.diccionarioCamposErrores.set('iIdRealizaEmpadre','Quién realiza empadre');
    this.diccionarioCamposErrores.set('bDeteccionEstros','Detección de estros');
    this.diccionarioCamposErrores.set('bSincronizacionEstros','Sincronización de estros');
    this.diccionarioCamposErrores.set('bDiagnosticoGestacion','Diagnóstico de gestación');
    this.diccionarioCamposErrores.set('bSuministraSuplementacion','Suministra suplementación');
    this.diccionarioCamposErrores.set('iIdTipoSuplementacion','Tipo de suplementación');
    this.diccionarioCamposErrores.set('bProporcionaAlimentacion','Proporciona alimentación');
    this.diccionarioCamposErrores.set('iIdEnfermedadTrastorno','Enfermedad o trastorno');
    this.diccionarioCamposErrores.set('bAplicaCalendario','Aplica calendario');
    this.diccionarioCamposErrores.set('iIdPracticaOrdena','Práctica de ordena');
    this.diccionarioCamposErrores.set('iIdDiagnosticoMastitis','Diagnóstico mastitis');
    this.diccionarioCamposErrores.set('iIdCausaDesecho','Causa de desecho');
    this.diccionarioCamposErrores.set('iIdBioinsumos','Bioinsumos');

    }

  getListaCamposErrores(camposFaltantes: string[]): string[] {
    return camposFaltantes.map(campo => this.getCampoError(campo));
  }

  validaPracticasFaltantes(): string[] {
    return [];
  }

}
