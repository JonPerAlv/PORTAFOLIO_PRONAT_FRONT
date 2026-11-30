import { Component } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { firstValueFrom, lastValueFrom, max } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatCeDTO } from 'src/app/Interfaces/pronat-cat-ce-dto';
import { CatCicloAgricolaDTO } from 'src/app/Interfaces/pronat-cat-ciclo-agricola-dto';
import { CatClimaDTO } from 'src/app/Interfaces/pronat-cat-clima-dto';
import { CatColorSemillaDTO } from 'src/app/Interfaces/pronat-cat-color-semilla-dto';
import { CatDestinoProduccionDTO } from 'src/app/Interfaces/pronat-cat-destino-produccion-dto';
import { CatEtapaDTO } from 'src/app/Interfaces/pronat-cat-etapa-dto';
import { CatInsumoDTO } from 'src/app/Interfaces/pronat-cat-insumo-dto';
import { CatMateriaOrganicaDTO } from 'src/app/Interfaces/pronat-cat-materia-organica-dto';
import { CatOrpDTO } from 'src/app/Interfaces/pronat-cat-orp-dto';
import { CatPendienteDTO } from 'src/app/Interfaces/pronat-cat-pendiente-dto';
import { CatPhDTO } from 'src/app/Interfaces/pronat-cat-ph-dto';
import { CatPorcentajeSiniestroDTO } from 'src/app/Interfaces/pronat-cat-porcentaje-siniestro-dto';
import { CatPracticaDTO } from 'src/app/Interfaces/pronat-cat-practica-dto';
import { CatRazaCultivoDTO } from 'src/app/Interfaces/pronat-cat-raza-cultivo-dto';
import { CatRegimenHidricoInstDTO } from 'src/app/Interfaces/pronat-cat-regimen-hidrico-inst-dto';
import { CatSemillaDTO } from 'src/app/Interfaces/pronat-cat-semilla-dto';
import { CatSistemaProductivoDTO } from 'src/app/Interfaces/pronat-cat-sistema-productivo-dto';
import { CatTexturaDTO } from 'src/app/Interfaces/pronat-cat-textura-dto';
import { CatTipoManejoDTO } from 'src/app/Interfaces/pronat-cat-tipo-manejo-dto';
import { CatTipoSiniestroDTO } from 'src/app/Interfaces/pronat-cat-tipo-siniestro-dto';
import { PRONATLeerInstrumentoXEtapaDTO } from 'src/app/Interfaces/pronat-leer-instrumento-x-etapa-dto';
import { PRONATLeerProductoresXTecnicoXAsignacionDTO } from 'src/app/Interfaces/pronat-leer-productores-xtecnico-xasignacion-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { ModalAgregarPracticaComponent } from '../modal-agregar-practica/modal-agregar-practica.component';
import { CatMesesDTO } from 'src/app/Interfaces/pronat-cat-meses-dto';
import { CatUnidadDTO } from 'src/app/Interfaces/pronat-cat-unidad-dto';
import { InstrumentosService } from 'src/app/Services/instrumentos.service';
import { IInstrumentoMaizDTO } from 'src/app/Interfaces/instrumento-maiz-dto';
import { IEtapaPreacticaDTO } from 'src/app/Interfaces/etapa-practica-dto';
import Swal from "sweetalert2";
import { number } from 'echarts';
import { IInstrumentoMaizTiposSiniestroDTO } from 'src/app/Interfaces/instrumento-maiz-tipos-siniestro-dto';
import { CatLimiteRendimientoEntidadDTO } from 'src/app/Interfaces/cat-limite-rendimiento-entidad-dto';
import { ActivatedRoute } from '@angular/router';
import { IInstrumentoMaizDatosGeneralesDTO } from 'src/app/Interfaces/instrumento-maiz-datos-generales-dto';
import { DatePipe } from '@angular/common';
import * as XLSX from 'xlsx';
import { EtapasMaiz } from 'src/app/Components/layout/Utilidades/constants/catalogos.constants';
import { LaboresMaizDTO } from 'src/app/Interfaces/pronat-labores-maiz-dto';
import { isNumber } from '@turf/helpers';
import { GastosEtapaMaizDTO } from 'src/app/Interfaces/pronat-gastos-etapa-dto';

@Component({
  selector: 'app-carga-instrumento-maiz',
  templateUrl: './carga-instrumento-maiz.component.html',
  styleUrl: './carga-instrumento-maiz.component.css',
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  standalone: false
})
export class CargaInstrumentoMaizComponent {

  instrumentoForm: FormGroup;
  loading: boolean = false;
  esRegimenTemporal: boolean = false;
  rangoMjnimoRedimiento: number = .1;
  lista_CatClimas: CatClimaDTO[] = [];
  lista_CatSemillas: CatSemillaDTO[] = [];
  lista_CatTexturas: CatTexturaDTO[] = [];
  lista_CatSistemaProductivo: CatSistemaProductivoDTO[] = [];
  lista_CatPendiente: CatPendienteDTO[] = [];
  lista_CatPhs: CatPhDTO[] = [];
  lista_CatCes: CatCeDTO[] = [];
  lista_CatOrp: CatOrpDTO[] = [];
  lista_CatMateriaOrganica: CatMateriaOrganicaDTO[] = [];

  lista_CatEtapa: CatEtapaDTO[] = [];
  lista_CatPracticas: CatPracticaDTO[] = [];
  lista_CatTipoManejo: CatTipoManejoDTO[] = [];
  lista_CatInsumo: CatInsumoDTO[] = [];
  lista_CatCicloAgricola: CatCicloAgricolaDTO[] = [];
  lista_CatRegimenHidricoInst: CatRegimenHidricoInstDTO[] = [];
  lista_CatColorSemilla: CatColorSemillaDTO[] = [];
  lista_CatRazaCultivo: CatRazaCultivoDTO[] = [];
  lista_CatPorcentajeSiniestro: CatPorcentajeSiniestroDTO[] = [];
  lista_CatTipoSiniestro: CatTipoSiniestroDTO[] = [];
  lista_CatDestinoProduccion: CatDestinoProduccionDTO[] = [];
  lista_CatMeses: CatMesesDTO[] = [];
  lista_CatUnidad: CatUnidadDTO[] = [];
  lista_CatLimites: CatLimiteRendimientoEntidadDTO[] = [];
  lista_LaboresMaizDTO: LaboresMaizDTO[] = [];
  idBase: number = 0;

  instrumentoCompleto: IInstrumentoMaizDatosGeneralesDTO;
  datosInstrumentoMaiz: IInstrumentoMaizDTO;
  idIntrumentoMaiz: number = 0;
  idInstrumentoAsignacion: number = 0;
  estatusInstrumento: number = 0;
  limiteRendimientoTransicion: number = 0;
  limiteRendimientoConvencional: number = 0;
  limiteProduccionConvencional: number = 0;
  iIdEntidadFederativa: number = 0;
  catEtapasMaiz = EtapasMaiz;
  minDate = new Date(1753, 0, 1);

  diccionarioCamposErrores: Map<string, string> = new Map<string, string>();


  dataSource = new MatTableDataSource<PRONATLeerInstrumentoXEtapaDTO>();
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
    'iIdTextura',
    'fPendiente',
    'fPh',
    'fCe',
    'iOrp',
    'fMateriaOrganica',
    'dFechaSiembra',
    'dFechaCosecha',
    'iIdSemilla',
    'cNombreComercial',
    'cVariedad',
    'iIdColorSemilla',
    'iIdRazaCultivo',
    'iIdRegimenHidricoInst',
    'iIntegrantes',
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
    private url: ActivatedRoute, private datePipe: DatePipe
  ) {

    this.url.paramMap.subscribe(param => {
      this.idIntrumentoMaiz = Number(param.get("idInstrumento"));
      this.idInstrumentoAsignacion = Number(param.get("iCveInstrumentoAsignacion"));
    });

  }

  async ngOnInit(): Promise<void> {
    this.loading = true;

    await this.inicializarFormulario();
    //await this.cargarDatosTecnico();
    await this.cargarDatosInstrumento();

    this.instrumentoMaiz.get('iIdDestinoProduccion1').valueChanges.subscribe(destinoProduccion => {
      this.habilitarPorcentajeProduccion(destinoProduccion, 1);
    });

    this.instrumentoMaiz.get('iIdDestinoProduccion2').valueChanges.subscribe(destinoProduccion => {
      this.habilitarPorcentajeProduccion(destinoProduccion, 2);
    });

    this.instrumentoMaiz.get('iIdDestinoProduccion3').valueChanges.subscribe(destinoProduccion => {
      this.habilitarPorcentajeProduccion(destinoProduccion, 3);
    });

    this.instrumentoMaiz.get('iIdPorcentajeSiniestro').valueChanges.subscribe(porcentajeSeleccionado => {
      this.habilitarTipoSinientro(porcentajeSeleccionado);
    });

    this.instrumentoMaiz.get('fSuperficieTransicion').valueChanges.subscribe(superficieTransicion => {
      this.calcularSuperficies(Number(superficieTransicion));
    });

    this.instrumentoMaiz.get('fSuperficieConvencional').valueChanges.subscribe(superficieConvencional => {
      this.calcularSuperficiesConvencional(Number(superficieConvencional));
    });


    this.instrumentoMaiz.get('iIdSemilla').valueChanges.subscribe(idSemilla => {
      this.habilitarVariedad(idSemilla);
    });
    /*
        this.instrumentoMaiz.get('fSuperficieTransicion').valueChanges.subscribe(() => {
          this.instrumentoMaiz.updateValueAndValidity({ emitEvent: true });
          //this.cdr.markForCheck();
        });
    
        this.instrumentoMaiz.get('fSuperficieTransicion').valueChanges.subscribe(() => {
          this.instrumentoMaiz.updateValueAndValidity({ emitEvent: true });
          //this.cdr.markForCheck();
        });
    
        this.instrumentoMaiz.get('fRendimientoTransicion').valueChanges.subscribe(() => {
          this.instrumentoMaiz.updateValueAndValidity({ emitEvent: true });
          //this.cdr.markForCheck();
        });
    
        this.instrumentoMaiz.get('fRendimientoConvencional').valueChanges.subscribe(() => {
          this.instrumentoMaiz.updateValueAndValidity({ emitEvent: true });
          //this.cdr.markForCheck();
        });
    */
    this.instrumentoMaiz.get('iIdRegimenHidricoInst').valueChanges.subscribe(idRegimenHidricoInst => {
      this.deshabilitarRiego(idRegimenHidricoInst);
    });





    this.loading = false;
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
    this.diccionarioCamposErrores.set('iIdRegimenHidricoInst', 'Régimen Hídrico');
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

  getCampoError(campo: string): string {
    return this.diccionarioCamposErrores.get(campo) || campo;
  }

  habilitarVariedad(idSemilla: number): void {
    const ctrl = this.instrumentoMaiz.get('cVariedad');
    const razaCtrl = this.instrumentoMaiz.get('iIdRazaCultivo');

    if (idSemilla != 3) {
      ctrl?.removeValidators(Validators.required);
      ctrl?.disable();
      ctrl?.reset();

      razaCtrl?.enable();
      this.listaCamposReqrertidosAprobacion.push('iIdRazaCultivo');


      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'cVariedad');
    } else {
      // preserve behavior but do not add required validator
      ctrl?.enable();
      this.listaCamposReqrertidosAprobacion.push('cVariedad');
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'iIdRazaCultivo');


      razaCtrl?.removeValidators(Validators.required);
      razaCtrl?.disable();
      razaCtrl?.reset();

    }


  }

  calcularSuperficiesConvencional(superficieConvencional: number): void {

    const superficieTotal = this.datosInstrumento.get('fSuperficie');
    const supTotal: number = Number(superficieTotal.value);
    const ctrlRendimientoConvencional = this.instrumentoMaiz.get('fRendimientoConvencional');
    const ctrlPorcentajeSuperficieAgroecologico = this.instrumentoMaiz.get('fPorcentajeSuperficieAgroecologico');
    const ctrlSuperficieTransicion = this.instrumentoMaiz.get('fSuperficieTransicion');
    const idPorcentajeSiniestro = parseFloat(this.instrumentoMaiz.get('iIdPorcentajeSiniestro').value || 0);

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

  }

  calcularSuperficies(superficieTransicion: number): void {

    const superficieTotal = this.datosInstrumento.get('fSuperficie');
    const supTotal: number = Number(superficieTotal.value);

    const ctrlPorcentajeSuperficieAgroecologico = this.instrumentoMaiz.get('fPorcentajeSuperficieAgroecologico');
    const ctrlSuperficieConvencional = this.instrumentoMaiz.get('fSuperficieConvencional');
    const ctrlRendimientoTransicion = this.instrumentoMaiz.get('fRendimientoTransicion');
    const idPorcentajeSiniestro = parseFloat(this.instrumentoMaiz.get('iIdPorcentajeSiniestro').value || 0);


    if (ctrlSuperficieConvencional != undefined) {
      if (supTotal == superficieTransicion) {
        ctrlSuperficieConvencional.patchValue(0);
        ctrlPorcentajeSuperficieAgroecologico.patchValue((100).toFixed(2));
      }
      else {
        if (ctrlPorcentajeSuperficieAgroecologico != undefined) {
          //const supCon = parseFloat(ctrlSuperficieConvencional.value || 0)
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

  }

  deshabilitarRiego(idRegimenHidricoInst: number): void {
    if (idRegimenHidricoInst === 1) {
      this.esRegimenTemporal = true;
      //Deshabilitar y limpiar el gasto de riegos
      const gastoRiegoControl = this.instrumentoMaizGastosEtapa.get('fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());

      //gastoRiegoControl?.removeValidators(Validators.required);
      //gastoRiegoControl?.markAsTouched();
      //gastoRiegoControl?.updateValueAndValidity();

      gastoRiegoControl?.reset();
      gastoRiegoControl?.disable();
      //Eliminar practicas de riego asociadas      
      this.datosInstrumentoMaiz.pronaT_EtapaPractica = this.datosInstrumentoMaiz.pronaT_EtapaPractica.filter(ep => ep.iIdEtapa != EtapasMaiz.RIEGOS);
      //Elimninar gasto de riego de la lista de campos requeridos para aprobacion
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo !== 'fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());

    }
    else {
      this.esRegimenTemporal = false;
      //Habilitar el gasto de riegos
      const gastoRiegoControl = this.instrumentoMaizGastosEtapa.get('fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());
      gastoRiegoControl?.enable();

      gastoRiegoControl?.markAsTouched();
      gastoRiegoControl?.updateValueAndValidity();

      this.listaCamposReqrertidosAprobacion.push('fGastoEtapa_' + EtapasMaiz.RIEGOS.toString());

    }

  }

  deshabilitarEtapaRiego(iIdEtapa: number): boolean {

    const tipoSiniestro = this.instrumentoMaiz.get('iIdPorcentajeSiniestro')?.value;
    if ((this.esRegimenTemporal && iIdEtapa == EtapasMaiz.RIEGOS) || (tipoSiniestro == 5 && iIdEtapa == EtapasMaiz.COSECHA)) {
      return true;
    }
    return false;

    //return !this.listaCamposReqrertidosAprobacion.includes('fGastoEtapa_' + iIdEtapa.toString());
    return false;
  }

  get datosInstrumento() {
    return this.instrumentoForm.get('datosInstrumento') as FormArray;
  }

  get instrumentoMaiz() {
    return this.instrumentoForm.get('instrumentoMaiz') as FormArray;
  }

  get instrumentoMaizGastosEtapa() {
    return this.instrumentoMaiz.get('gastosEtapa') as FormArray;
  }

  habilitarPorcentajeProduccion(destinoProduccion: string, idDestinoProduccion): void {
    const porcentajeProduccion = this.instrumentoMaiz.get('fPorcentajeDestinoProduccion' + idDestinoProduccion.toString());
    const precioVentaProduccion = this.instrumentoMaiz.get('fPrecioVentaDestino' + idDestinoProduccion.toString());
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

  habilitarTipoSinientro(porcentajeSeleccionado: number): void {
    const tipoSiniestro = this.instrumentoMaiz.get('iIdTipoSiniestro');
    const gastoCosecha = this.instrumentoMaizGastosEtapa.get('fGastoEtapa_' + EtapasMaiz.COSECHA);
    // No activar controles si el instrumento está concluido o cancelado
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
      listaGastosEtapa = this.lista_LaboresMaizDTO.filter(l => l.iIdEtapa == EtapasMaiz.ACONDICIONAMIENTO_DEL_PREDIO || l.iIdEtapa == EtapasMaiz.SIEMBRA).map(l => "fGastoEtapa_" + l.iIdEtapa);

      gastoCosecha?.reset();
      gastoCosecha?.disable();

      this.datosInstrumentoMaiz.pronaT_EtapaPractica = this.datosInstrumentoMaiz.pronaT_EtapaPractica.filter(g => g.iIdEtapa != EtapasMaiz.COSECHA);
      //const dataSource = new MatTableDataSource<IEtapaPreacticaDTO>([]);
      //this.dataSourcesCache.set(EtapasMaiz.COSECHA, dataSource);

      if (this.listaCamposReqrertidosAprobacion.some(campo => listaDestino.includes(campo))) {
        this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => !listaDestino.includes(campo));
      }
    }
    else {
      gastoCosecha?.enable();
      listaGastosEtapa = this.lista_LaboresMaizDTO.filter(l => l.iIdEtapa != EtapasMaiz.OTROS_GASTOS).map(l => "fGastoEtapa_" + l.iIdEtapa);
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.concat(listaDestino);
    }
    //Agregar la lista de gastos de etapa a deshabilitar a la lista general
    //Validar que la lista de gastos de etapa no se haya agregado previamente
    listaTodosGastosEtapa = this.lista_LaboresMaizDTO.map(l => "fGastoEtapa_" + l.iIdEtapa);
    if (this.listaCamposReqrertidosAprobacion.some(campo => listaTodosGastosEtapa.includes(campo))) {
      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => !listaTodosGastosEtapa.includes(campo));
    }
    this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.concat(listaGastosEtapa);

    //Actulizar los controles de gastos de etapa
    this.actualizarGastosEtapa(listaGastosEtapa);

    this.actualizarDestinoProduccion(porcentajeSeleccionado);
    //this.actualizarRangoRendimiento(porcentajeSeleccionado);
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

      instrumentoMaiz: this.fb.group({
        iIdCicloAgricola: ['',],
        iAvanceTranAgro: [null,],
        iIdTextura: [null,],
        fPendiente: [null, [this._utilidadService.decimalRangeValidator(0, 45)]],
        fPh: [null, [this._utilidadService.decimalRangeValidator(4, 9)]],
        fCe: [null, [this._utilidadService.decimalRangeValidator(0.05, 7)]],
        iOrp: [null, [this._utilidadService.integerRangeValidator(-300, 350)]],
        fMateriaOrganica: [null, [this._utilidadService.decimalRangeValidator(0.5, 7)]],


        dFechaSiembra: [null,],
        dFechaCosecha: [null,],
        iIdSemilla: [null,],
        iIdColorSemilla: [null,],
        cNombreComercial: ['', Validators.pattern('^[A-Z0-9\\- ]*$')],
        cVariedad: ['', Validators.pattern('^[A-Z0-9]*$')],
        iIdRazaCultivo: [null,],
        iIdRegimenHidricoInst: [null,],
        iIntegrantes: [null,],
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
        fPrecioVenta: [null, [this._utilidadService.decimalRangeValidator(0, 10000)]],
        fIngresosCultivo: [null, [this._utilidadService.decimalRangeValidator(0, 25000)]],
        fPrecioVentaDestino1: [null, [this._utilidadService.decimalRangeValidator(1000, 35000)]],
        fPrecioVentaDestino2: [null, [this._utilidadService.decimalRangeValidator(1000, 35000)]],
        fPrecioVentaDestino3: [null, [this._utilidadService.decimalRangeValidator(1000, 35000)]],
        gastosEtapa: this.fb.group({}, { validators: [this.gastosEtapaValidator()] })
      }, { validators: [this.porcentajeSumaValidator()] })
    }, { validators: [this.superficieSumaValidator()] });

    try {
      const [
        climas,
        sistemaProductivos,
        texturas,
        pendientes,
        phs,
        ces,
        orps,
        materiasOrganicas,
        semillas,
        etapas,
        practicas,
        tiposManejo,
        insumos,
        cicloAgricola,
        colorSemilla,
        regimenHidricoInst,
        razaCultivo,
        tipoSiniestro,
        porcentajeSiniestro,
        destinoProduccion,
        meses,
        unidad,
        limites,
        laboresMaiz

      ] = await Promise.all([

        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatClima()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatSistemaProductivo()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatTextura()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatPendientes()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatPhs()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatCes()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatOrps()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatMateriasOrganicas()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatSemillas()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatEtapa()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatPractica()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatTipoManejo()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatInsumo()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatCicloAgricola()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatColorSemilla()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatRegimenHidricoInst()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatRazaCultivo()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatTipoSiniestro()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatPorcentajeSiniestro()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatDestinoProduccion()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatMeses()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatUnidad()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_CatLimiteRendimientoEntidad()),
        lastValueFrom(this._pronatCatalogService.Leer_Lista_PRONAT_LaboresMaiz()),

      ]);

      this.lista_CatClimas = climas.value;
      this.lista_CatSistemaProductivo = sistemaProductivos.value;
      this.lista_CatTexturas = texturas.value;
      this.lista_CatPendiente = pendientes.value;
      this.lista_CatPhs = phs.value;
      this.lista_CatCes = ces.value;
      this.lista_CatOrp = orps.value;
      this.lista_CatMateriaOrganica = materiasOrganicas.value;
      this.lista_CatSemillas = semillas.value;
      this.lista_CatEtapa = etapas.value;
      this.lista_CatPracticas = practicas.value;
      this.lista_CatTipoManejo = tiposManejo.value;
      this.lista_CatInsumo = insumos.value;
      this.lista_CatCicloAgricola = cicloAgricola.value;
      this.lista_CatColorSemilla = colorSemilla.value;
      this.lista_CatRegimenHidricoInst = regimenHidricoInst.value;
      this.lista_CatRazaCultivo = razaCultivo.value;
      this.lista_CatTipoSiniestro = tipoSiniestro.value;
      this.lista_CatPorcentajeSiniestro = porcentajeSiniestro.value;
      this.lista_CatDestinoProduccion = destinoProduccion.value;
      this.lista_CatLimites = limites.value;

      this.lista_CatUnidad = unidad.value;
      this.lista_CatMeses = meses.value;
      this.lista_LaboresMaizDTO = laboresMaiz.value;

      //Crear formulario dinamicos para los gastos por etapa        
      this.lista_CatEtapa.forEach(etapa => {
        var laborEtapa = this.lista_LaboresMaizDTO.find(l => l.iIdEtapa == etapa.iIdEtapa);
        if (laborEtapa != undefined) {
          var validatorLaborEtapa: ValidatorFn = this._utilidadService.decimalRangeValidator(laborEtapa.fMinimo, laborEtapa.fMaximo);

          //controlEtapa.addControl('fGastoEtapa' + etapa.iIdEtapa.toString(), this.fb.control(null));          
          (this.instrumentoMaiz.get('gastosEtapa') as FormGroup).addControl('fGastoEtapa_' + etapa.iIdEtapa.toString(), this.fb.control(null, [validatorLaborEtapa]));
        }

      });

      this.cargarDicionarioErrores();

      console.log(this.instrumentoMaiz);

    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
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

    // Marcar controles activos como requeridos y recolectar errores si existen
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

    const datosInstrumento = this.instrumentoMaiz.value as IInstrumentoMaizDTO;
    //const datosInstrumentoRaw = this.instrumentoMaiz.getRawValue();
    datosInstrumento.fCostoTransicion = 0;
    //datosInstrumento.fRendimientoConvencional = 1;
    datosInstrumento.iAvanceTranAgro = 0;
    datosInstrumento.fPrecioVenta = 0;
    datosInstrumento.iIdIntrumentoMaiz = this.idIntrumentoMaiz;
    datosInstrumento.pronaT_EtapaPractica = this.datosInstrumentoMaiz.pronaT_EtapaPractica;
    datosInstrumento.pronaT_InstrumentoMaizTiposSiniestro = this.getTipoSiniestros(datosInstrumento.iIdTipoSiniestro);
    datosInstrumento.pronaT_GastosEtapaMaiz = this.getGastosEtapaMaiz();
    console.log(datosInstrumento);
    this.loading = true;
    await firstValueFrom(this.instrumentoSrvc.ActualizarInstrumentoMaiz(datosInstrumento, this.idInstrumentoAsignacion));
    await this.cargarDatosInstrumento();

    // Actualizar el estatus a 2 (En Proceso) si no lo está ya
    if (this.estatusInstrumento !== 2 && this.estatusInstrumento !== 3) {
      this.estatusInstrumento = 2;
    }

    this.loading = false;
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Instrumento actualizado correctamente',
      confirmButtonColor: '#3085d6'
    });




  }

  private ensureActiveControlsRequired(control: AbstractControl): void {
    // No-op: previously used to inject Validators.required into active controls.
    // Keep as no-op to avoid adding required validators programmatically.
    //return;

    if (!control) return;
    if ((control as FormGroup).controls !== undefined) {
      const fg = control as FormGroup;
      Object.keys(fg.controls).forEach(key => this.ensureActiveControlsRequired(fg.controls[key]));
      return;
    }
    if ((control as any).controls !== undefined) {
      const fa = control as FormArray;
      fa.controls.forEach(c => this.ensureActiveControlsRequired(c));
      return;
    }
    if (control.enabled) {
      (control as any).addValidators(Validators.required);
      control.updateValueAndValidity({ onlySelf: true });
    }
  }

  hasRequired(controlName: string): boolean {
    let esRequerido: boolean = false;
    if (this.listaCamposReqrertidosAprobacion.includes(controlName)) {
      const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoMaiz.' + controlName) || this.instrumentoForm.get(controlName);
      if (ctrl && (ctrl.value == null || ctrl.value === '' || (typeof ctrl.value === 'number' && isNaN(ctrl.value)))) {
        esRequerido = true;
      }
    }

    if (this.listaCamposReqrertidosAprobacion.includes(controlName)) {
      const ctrl = this.instrumentoForm.get('datosInstrumento.' + controlName) || this.instrumentoForm.get('instrumentoMaiz.gastosEtapa.' + controlName) || this.instrumentoForm.get(controlName);
      if (ctrl && (ctrl.value == null || ctrl.value === '' || (typeof ctrl.value === 'number' && isNaN(ctrl.value)))) {
        esRequerido = true;
      }
    }
    //console.log(`Control: ${controlName}, esRequerido: ${esRequerido}`);
    return esRequerido;
    //return !!(ctrl && ctrl.hasError && ctrl.hasError('required') && (ctrl.touched || ctrl.dirty));
  }

  validaPracticasFaltantes(): string[] {

    let practicasFaltantes: string[] = [];
    this.lista_CatEtapa.filter(etapa => etapa.iIdEtapa !== EtapasMaiz.OTROS_GASTOS).forEach(etapa => {
      if (this.listaCamposReqrertidosAprobacion.includes('fGastoEtapa_' + etapa.iIdEtapa.toString())) {
        const etapaPractica = this.datosInstrumentoMaiz.pronaT_EtapaPractica.filter(ep => ep.iIdEtapa === etapa.iIdEtapa);
        if (!etapaPractica || etapaPractica.length === 0) {
          practicasFaltantes.push(etapa.cDescEtapa);
        }
      }
    });

    return practicasFaltantes;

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

  getListaCamposErrores(camposFaltantes: string[]): string[] {
    return camposFaltantes.map(campo => this.getCampoError(campo));
  }

  getAllErrors(): string[] {
    const errores: string[] = [];
    Object.keys(this.instrumentoMaiz.controls).forEach(key => {

      const control = this.instrumentoMaiz.get(key);
      if (control && control.invalid && control.errors) {
        errores.push(this.getCampoError(key));
      }
    });

    Object.keys(this.instrumentoMaizGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoMaizGastosEtapa.get(key);
      if (control && control.invalid && control.errors) {
        errores.push(this.getCampoError(key));
      }
    });

    if (this.instrumentoMaiz.errors != undefined)
      Object.keys(this.instrumentoMaiz.errors).forEach(key => {
        errores.push(this.getCampoError(key));
      });

    /*
  if (this.instrumentoMaizGastosEtapa.errors != undefined)
    Object.keys(this.instrumentoMaizGastosEtapa.errors).forEach(key => {
      errores.push(this.getCampoError(key));
    });
*/

    return errores;
  }

  async completarInstrumento(): Promise<void> {
    // Ensure active controls are required
    //this.ensureActiveControlsRequired(this.instrumentoForm);
    //this.instrumentoForm.markAllAsTouched();

    this.instrumentoMaiz.markAllAsTouched();
    this.instrumentoMaizGastosEtapa.markAllAsTouched();


    let camposFaltantes: string[] = [];

    Object.keys(this.instrumentoMaiz.controls).forEach(key => {
      const control = this.instrumentoMaiz.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });

        camposFaltantes.push(key);
      }

    });

    Object.keys(this.instrumentoMaizGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoMaizGastosEtapa.get(key);
      if (this.hasRequired(key)) {
        control?.addValidators(Validators.required);
        control?.updateValueAndValidity();

        camposFaltantes.push(key);
      }

    });

    const control = this.instrumentoMaiz.get('gastosEtapa');
    control?.addValidators(this.gastosEtapaValidator())
    control?.markAsTouched();
    control?.updateValueAndValidity({ onlySelf: true });

    //Validar superficie total
    const superficieTransicion = this.instrumentoMaiz.get('fSuperficieTransicion')?.value || 0;
    const superficieConvencional = this.instrumentoMaiz.get('fSuperficieConvencional')?.value || 0;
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



    if (this.instrumentoForm.invalid || this.instrumentoMaizGastosEtapa.invalid) {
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

        const datosInstrumento = this.instrumentoMaiz.value as IInstrumentoMaizDTO;
        //const datosInstrumentoRaw = this.instrumentoMaiz.getRawValue();
        datosInstrumento.fCostoTransicion = 0;
        //datosInstrumento.fRendimientoConvencional = 1;
        datosInstrumento.iAvanceTranAgro = 0;
        datosInstrumento.fPrecioVenta = 0;
        datosInstrumento.iIdIntrumentoMaiz = this.idIntrumentoMaiz;
        datosInstrumento.pronaT_EtapaPractica = this.datosInstrumentoMaiz.pronaT_EtapaPractica;
        datosInstrumento.pronaT_InstrumentoMaizTiposSiniestro = this.getTipoSiniestros(datosInstrumento.iIdTipoSiniestro);
        datosInstrumento.pronaT_GastosEtapaMaiz = this.getGastosEtapaMaiz();

        await firstValueFrom(this.instrumentoSrvc.CompletarInstrumentoAsignacionMaiz(datosInstrumento, this.idInstrumentoAsignacion));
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

  get rendimientoSumaError() {
    return this.instrumentoForm.get('instrumentoMaiz')?.getError('rendimientoSumaExceeded');
  }

  get porcentajeSumaError() {
    return this.instrumentoForm.get('instrumentoMaiz')?.getError('porcentajeSumaExceeded');
  }

  get superficieSumaError() {
    return this.instrumentoForm.getError('superficieSumaExceeded');
  }

  get gastoSumaError() {
    return this.instrumentoForm.get('instrumentoMaiz.gastosEtapa')?.getError('gastoSumaExceeded');
    //return this.instrumentoForm.getError('gastoSumaExceeded');    
  }

  gastosEtapaValidator(): ValidatorFn {


    return (control: AbstractControl): { [key: string]: any } | null => {

      const formGroup = control as FormGroup;
      let suma: number = 0;
      const gastoMaximo: number = 65000; // Definir un gasto máximo razonable

      let listaTodosGastosEtapa = this.lista_LaboresMaizDTO.map(l => "fGastoEtapa_" + l.iIdEtapa);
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

  private superficieSumaValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const formGroup = control as FormGroup;
      if (!formGroup.get('instrumentoMaiz.fSuperficieTransicion') || !formGroup.get('instrumentoMaiz.fSuperficieConvencional')) {
        return null;
      }

      const superficieTransicion = Number(formGroup.get('instrumentoMaiz.fSuperficieTransicion')?.value) || 0;
      const superficieConvencional = Number(formGroup.get('instrumentoMaiz.fSuperficieConvencional')?.value) || 0;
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

  getGastosEtapaMaiz(): GastosEtapaMaizDTO[] {
    let gastosEtapaMaiz: GastosEtapaMaizDTO[] = [];
    this.lista_CatEtapa.forEach(etapa => {
      let gastoPractica = this.instrumentoMaizGastosEtapa.get('fGastoEtapa_' + etapa.iIdEtapa.toString())?.value;
      if (gastoPractica != undefined && gastoPractica != null && !isNaN(Number(gastoPractica))) {
        const gasto: GastosEtapaMaizDTO = {
          iIdInstrumento: this.datosInstrumentoMaiz.iIdIntrumentoMaiz,
          iIdEtapa: etapa.iIdEtapa,
          fGastoEtapa: Number(gastoPractica),
          iIdGastoEtapa: 0
        };

        gastosEtapaMaiz.push(gasto);

      }
    });

    return gastosEtapaMaiz;
  }

  getTipoSiniestros(iIdsTipoSiniestro: number[]) {
    let tiposSiniestro: IInstrumentoMaizTiposSiniestroDTO[] = [];
    if (iIdsTipoSiniestro != undefined) {
      iIdsTipoSiniestro.forEach((siniestro) => {
        const existeSiniestro = this.datosInstrumentoMaiz.pronaT_InstrumentoMaizTiposSiniestro.find(t => t.iIdTipoSiniestro == siniestro);
        const nuevoSiniestro: IInstrumentoMaizTiposSiniestroDTO = {
          iIdIntrumentoMaiz: this.datosInstrumentoMaiz.iIdIntrumentoMaiz,
          iIdIntrumentoMaizTipoSiniestro: 0,
          iIdTipoSiniestro: siniestro
        }
        if (existeSiniestro != undefined) {
          nuevoSiniestro.iIdIntrumentoMaizTipoSiniestro = existeSiniestro.iIdIntrumentoMaizTipoSiniestro;
        }

        tiposSiniestro.push(nuevoSiniestro);
      })
    }
    return tiposSiniestro;
  }

  async cargarDatosTecnico(): Promise<void> {
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const datosInstrumento = this.datosInstrumento.value;

      if (!datosInstrumento.iCvePredio) {
        console.warn('No se pudo obtener iCvePredio de los datos del instrumento');
        return;
      }

      const datosTecnico = await firstValueFrom(
        this.instrumentoSrvc.PRONAT_DatosGeneralesInstrumento(
          usuario.iCveTecnico,
          datosInstrumento.iCveProductor,
          datosInstrumento.iCveEca,
          datosInstrumento.iCvePredio
        )
      );
      this.instrumentoForm.patchValue(datosTecnico.value);
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar datos del técnico', 'error');
      console.error('Error loading technician data:', error);
    }
  }

  actualizarGastosEtapa(listaGastosEtapa: string[]): void {
    let listaTodosGastosEtapa = this.lista_LaboresMaizDTO.map(l => "fGastoEtapa_" + l.iIdEtapa);
    listaTodosGastosEtapa.forEach(gastoEtapa => {
      if (!listaGastosEtapa.includes(gastoEtapa)) {
        const control = this.instrumentoMaizGastosEtapa.get(gastoEtapa);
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
      const control = this.instrumentoMaiz.get(destino);
      if (control != undefined) {
        if (idPorcentaje == 5) {
          control?.reset();
          control?.removeValidators(Validators.required);
          control?.markAsTouched();
          control?.updateValueAndValidity();
          //control?.reset();
          //control?.disable();
        } else {

          control?.markAsTouched();
          control?.updateValueAndValidity();
        }

      }
    });

    listaDestinoPerdidaTotal.forEach(destino => {
      const control = this.instrumentoMaiz.get(destino);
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

    const rendimientoTransicion = this.instrumentoMaiz.get('fRendimientoTransicion');
    const rendimientoConvencional = this.instrumentoMaiz.get('fRendimientoConvencional');
    const superficieTransicion = parseFloat(this.instrumentoMaiz.get('fSuperficieTransicion').value || 0);
    const superficieConvencional = parseFloat(this.instrumentoMaiz.get('fSuperficieConvencional').value || 0);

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
      rendimientoTransicion?.disable();

      rendimientoConvencional?.reset();
      rendimientoConvencional?.disable();

      this.listaCamposReqrertidosAprobacion = this.listaCamposReqrertidosAprobacion.filter(campo => campo != 'fRendimientoTransicion' && campo != 'fRendimientoConvencional');
    }
    else {
      this.rangoMjnimoRedimiento = .1;

      var validatorLimiteRendimientoTransicion: ValidatorFn = this._utilidadService.decimalRangeValidator(this.rangoMjnimoRedimiento, this.limiteRendimientoTransicion);
      var validatorLimiteRendimientoConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(this.rangoMjnimoRedimiento, this.limiteRendimientoConvencional);

      if (superficieTransicion != 0 || rendimientoTransicion?.enabled) {
        rendimientoTransicion?.enable();
        rendimientoTransicion?.clearValidators();
        rendimientoTransicion?.addValidators(validatorLimiteRendimientoTransicion);
        rendimientoTransicion?.updateValueAndValidity();
        this.listaCamposReqrertidosAprobacion.push('fRendimientoTransicion');
      }

      if (superficieConvencional != 0 || rendimientoConvencional?.enabled) {
        rendimientoConvencional?.enable();
        rendimientoConvencional?.clearValidators();
        rendimientoConvencional?.addValidators(validatorLimiteRendimientoConvencional);
        rendimientoConvencional?.updateValueAndValidity();
        this.listaCamposReqrertidosAprobacion.push('fRendimientoConvencional');
      }




    }
      */



    /*
    if (rendimientoTransicion != undefined) {      
    }

    if (rendimientoConvencional != undefined) {      
    }
    */

  }

  async cargarDatosInstrumento(): Promise<void> {
    try {
      const datosInstrumentos = await firstValueFrom(this.instrumentoSrvc.Leer_InstrumentoMaiz(this.idIntrumentoMaiz, this.idInstrumentoAsignacion));
      this.instrumentoCompleto = datosInstrumentos.value;
      this.datosInstrumentoMaiz = datosInstrumentos.value.instrumentoMaiz;
      this.datosInstrumento.patchValue(datosInstrumentos.value.datosInstrumento);
      this.instrumentoMaiz.patchValue(datosInstrumentos.value.instrumentoMaiz);

      // Guardar el estatus del instrumento
      this.estatusInstrumento = datosInstrumentos.value.datosInstrumento.iCveCatEstatusAsignacion ?? 0;
      console.log('========================================');
      console.log('ESTATUS DEL INSTRUMENTO MAÍZ:', this.estatusInstrumento);
      console.log('Objeto completo datosInstrumento:', datosInstrumentos.value.datosInstrumento);
      console.log('iCveCatEstatusAsignacion:', datosInstrumentos.value.datosInstrumento.iCveCatEstatusAsignacion);
      console.log('========================================');

      // Si el estatus es 4 (Cancelado) o 3 (Completado), deshabilitar todo el formulario
      if (this.estatusInstrumento === 4 || this.estatusInstrumento === 3) {
        console.warn('⚠️ INSTRUMENTO CANCELADO/COMPLETADO - Deshabilitando formulario');
        this.instrumentoForm.disable();
      }

      this.cargarGastosEtapaMaiz();
      this.habilitarTipoSinientro(this.datosInstrumentoMaiz.iIdPorcentajeSiniestro != undefined ? this.datosInstrumentoMaiz.iIdPorcentajeSiniestro : undefined);
      this.habilitarPorcentajeProduccion(this.datosInstrumentoMaiz.iIdDestinoProduccion1 != undefined ? this.datosInstrumentoMaiz.iIdDestinoProduccion1.toString() : undefined, 1);
      this.habilitarPorcentajeProduccion(this.datosInstrumentoMaiz.iIdDestinoProduccion2 != undefined ? this.datosInstrumentoMaiz.iIdDestinoProduccion2.toString() : undefined, 2);
      this.habilitarPorcentajeProduccion(this.datosInstrumentoMaiz.iIdDestinoProduccion3 != undefined ? this.datosInstrumentoMaiz.iIdDestinoProduccion3.toString() : undefined, 3);
      this.deshabilitarRiego(this.datosInstrumentoMaiz.iIdRegimenHidricoInst != undefined ? this.datosInstrumentoMaiz.iIdRegimenHidricoInst : 0);
      this.iIdEntidadFederativa = datosInstrumentos.value.datosInstrumento.iCveEntidadFederativa;
      this.habilitarVariedad(this.datosInstrumentoMaiz.iIdSemilla != undefined ? this.datosInstrumentoMaiz.iIdSemilla : 0);
      this.calcularSuperficies(this.datosInstrumentoMaiz.fSuperficieTransicion != undefined ? this.datosInstrumentoMaiz.fSuperficieTransicion : 0);
      this.calcularSuperficiesConvencional(this.datosInstrumentoMaiz.fSuperficieConvencional != undefined ? this.datosInstrumentoMaiz.fSuperficieConvencional : 0);

      var isMinimo: number = Math.max(...this.datosInstrumentoMaiz.pronaT_EtapaPractica.map(p => p.iIdEtapaPractica)) + 1;
      if (isMinimo == Infinity || isMinimo == -Infinity || isMinimo == undefined || isMinimo == 0)
        isMinimo = Math.floor(Math.random() * 1000);
      this.idBase = Math.floor(Math.random() * (isMinimo + 1)) + (isMinimo + 50);



      const limiteEntidad = this.lista_CatLimites.find(l => l.iIdCveEntidad == this.iIdEntidadFederativa);
      if (limiteEntidad != undefined) {
        this.limiteRendimientoTransicion = limiteEntidad.fRendimientoTransicion;
        this.limiteRendimientoConvencional = limiteEntidad.fRendimientoConvencional;
        this.limiteProduccionConvencional = limiteEntidad.fCostoProduccionConvencional;
        this.limiteRendimientoTransicion = 20;
        this.limiteRendimientoConvencional = 20;
        //var validatorLimiteRendimientoTransicion: ValidatorFn = this._utilidadService.decimalRangeValidator(.1, this.limiteRendimientoTransicion);
        //var validatorLimiteRendimientoConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(1, this.limiteRendimientoConvencional);
        //var validatorLimiteProduccionConvencional: ValidatorFn = this._utilidadService.decimalRangeValidator(1, this.limiteProduccionConvencional);

        //const rendimientoTransicion = this.instrumentoMaiz.get('fRendimientoTransicion');
        //const rendimientoConvencional = this.instrumentoMaiz.get('fRendimientoConvencional');
        //const costoConvencional = this.instrumentoMaiz.get('fCostoConvencional');
        /*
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
        this.actualizarDestinoProduccion(this.datosInstrumentoMaiz.iIdPorcentajeSiniestro != undefined ? this.datosInstrumentoMaiz.iIdPorcentajeSiniestro : 0);
        this.actualizarRangoRendimiento(this.datosInstrumentoMaiz.iIdPorcentajeSiniestro != undefined ? this.datosInstrumentoMaiz.iIdPorcentajeSiniestro : 0);

      }



    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos del instrumento', 'error');
      console.error('Error loading technician data:', error);
    }
  }

  cargarGastosEtapaMaiz() {
    this.datosInstrumentoMaiz.pronaT_GastosEtapaMaiz.forEach(gastoEtapa => {
      const gastoControl = this.instrumentoMaizGastosEtapa.get('fGastoEtapa_' + gastoEtapa.iIdEtapa.toString());
      if (gastoControl != undefined) {
        gastoControl.setValue(gastoEtapa.fGastoEtapa);
      }
    });
  }

  agregarPractica(event: MouseEvent, etapa: CatEtapaDTO) {
    event.stopPropagation();

    let datosAgregarPractica = {
      etapa: etapa,
      practicas: this.lista_CatPracticas.filter(p => p.iIdEtapa == etapa.iIdEtapa),
      tiposManejo: this.lista_CatTipoManejo,
      insumos: this.lista_CatInsumo,
      unidades: this.lista_CatUnidad,
      meses: this.lista_CatMeses,
      //nextId: Math.max(...this.datosInstrumentoMaiz.pronaT_EtapaPractica.map(p => p.iIdEtapaPractica)) + 1,
      nextId: this.idBase,
      idInstrumentoMaiz: this.datosInstrumentoMaiz.iIdIntrumentoMaiz

    }
    this.idBase++;



    this.dialog.open(ModalAgregarPracticaComponent, {
      disableClose: false,
      width: '95%',
      data: { datosPractica: datosAgregarPractica }
    }).afterClosed().subscribe(result => {
      if (result != undefined)
        this.datosInstrumentoMaiz.pronaT_EtapaPractica.push(result);
    });
  }

  getDataSource(etapa: CatEtapaDTO) {
    var datosEtapa: any;
    if (this.datosInstrumentoMaiz != undefined) {
      var practicasEtapa = this.datosInstrumentoMaiz.pronaT_EtapaPractica.filter(m => m.iIdEtapa == etapa.iIdEtapa);
      datosEtapa = new MatTableDataSource<IEtapaPreacticaDTO>(practicasEtapa);
    }
    return datosEtapa;

  }

  getStyleHeader(etapa: CatEtapaDTO) {
    let styleHeader: string = "header-practica-style";
    styleHeader = styleHeader + etapa.iIdEtapa.toString();
    return styleHeader;

  }

  editarPractica(etapa: CatEtapaDTO, practica: IEtapaPreacticaDTO) {
    let datosAgregarPractica = {
      etapa: etapa,
      practicas: this.lista_CatPracticas.filter(p => p.iIdEtapa == etapa.iIdEtapa),
      tiposManejo: this.lista_CatTipoManejo,
      insumos: this.lista_CatInsumo,
      unidades: this.lista_CatUnidad,
      meses: this.lista_CatMeses,
      idInstrumentoMaiz: this.datosInstrumentoMaiz.iIdIntrumentoMaiz,
      practicaEdit: practica
    }

    this.dialog.open(ModalAgregarPracticaComponent, {
      disableClose: false,
      width: '95%',
      data: { datosPractica: datosAgregarPractica }
    }).afterClosed().subscribe(result => {
      var editaPractivca = this.datosInstrumentoMaiz.pronaT_EtapaPractica.findIndex(p => p.iIdEtapaPractica == result.iIdEtapaPractica);
      if (editaPractivca != -1) {
        this.datosInstrumentoMaiz.pronaT_EtapaPractica[editaPractivca] = result;
      }
      //this.datosInstrumentoMaiz.pronaT_EtapaPractica.push(result);
    });
  }

  eliminarPractica(practica: IEtapaPreacticaDTO) {
    var eliminarPractica = this.datosInstrumentoMaiz.pronaT_EtapaPractica.findIndex(p => p.iIdEtapaPractica == practica.iIdEtapaPractica);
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
          this.datosInstrumentoMaiz.pronaT_EtapaPractica.splice(eliminarPractica, 1);
        }
      });



    }
  }

  exportarCSV_Reporte() {
    this.loading = true;
    try {

      const encabezados = [
        'Técnico',
        'Productor',
        'Entidad',
        'Municipio',
        'Localidad/Comunidad',
        'ECA',
        'Ubicacion del predio',
        'Régimen de propiedad',
        //'Cultivo',
        'Superficie total predio (Ha)',
        'Ciclo productivo  ',
        'Avance en Transición Agroecologica ',
        'Textura',
        'Pendiente',
        'PH',
        'CE (Conductividad Electrica)',
        'ORP',
        'Materia Organica',
        'Fecha de siembra'
      ];

      let datosInst: IInstrumentoMaizDatosGeneralesDTO[] = [this.instrumentoCompleto];
      // Ajuste: value es un array, no un objeto con filteredData
      if (datosInst == undefined) {
        alert('No hay datos para exportar.');
        this.loading = false;
        return;
      }

      const filas = datosInst.map((ints) => [
        ints.datosInstrumento.cTecnico,
        ints.datosInstrumento.cProductor,
        ints.datosInstrumento.cEstado,
        ints.datosInstrumento.cMunicipio,
        ints.datosInstrumento.cLocalidad,
        ints.datosInstrumento.cEca,
        ints.datosInstrumento.cUbicacion,
        ints.datosInstrumento.cRegimenPropiedad,
        ints.datosInstrumento.fSuperficie,
        ints.instrumentoMaiz.iIdCicloAgricolaNavigation != undefined ? ints.instrumentoMaiz.iIdCicloAgricolaNavigation.cDescCicloAgricola : "",
        ints.instrumentoMaiz.iAvanceTranAgro != undefined ? ints.instrumentoMaiz.iAvanceTranAgro.toString() : "",
        ints.instrumentoMaiz.iIdTexturaNavigation != undefined ? ints.instrumentoMaiz.iIdTexturaNavigation.cDescTextura : "",
        ints.instrumentoMaiz.fPendiente != undefined ? ints.instrumentoMaiz.fPendiente : "",
        ints.instrumentoMaiz.fPh != undefined ? ints.instrumentoMaiz.fPh : "",
        ints.instrumentoMaiz.fCe != undefined ? ints.instrumentoMaiz.fCe : "",
        ints.instrumentoMaiz.iOrp != undefined ? ints.instrumentoMaiz.iOrp : "",
        ints.instrumentoMaiz.fMateriaOrganica != undefined ? ints.instrumentoMaiz.fMateriaOrganica : "",
        ints.instrumentoMaiz.dFechaSiembra != undefined ? this.datePipe.transform(ints.instrumentoMaiz.dFechaSiembra, 'dd/MM/yyyy') : ""
      ]);

      /*
            const rowDatosInstrumento = {
              cTecnico: datosInst.datosInstrumento.cTecnico,
              cProductor: datosInst.datosInstrumento.cProductor,
              cEstado: datosInst.datosInstrumento.cEstado,
              cMunicipio: datosInst.datosInstrumento.cMunicipio,
              cLocalidad: datosInst.datosInstrumento.cLocalidad,
              cEca: datosInst.datosInstrumento.cEca,
              cUbicacion: datosInst.datosInstrumento.cUbicacion,
              cRegimenPropiedad: datosInst.datosInstrumento.cRegimenPropiedad,
              fSuperficie: datosInst.datosInstrumento.fSuperficie,
              cDescCicloAgricola: datosInst.instrumentoMaiz.iIdCicloAgricolaNavigation != undefined ? datosInst.instrumentoMaiz.iIdCicloAgricolaNavigation.cDescCicloAgricola : "",
              iAvanceTranAgro: datosInst.instrumentoMaiz.iAvanceTranAgro != undefined ? datosInst.instrumentoMaiz.iAvanceTranAgro.toString() : "",
              iIdTexturaNavigation: datosInst.instrumentoMaiz.iIdTexturaNavigation != undefined ? datosInst.instrumentoMaiz.iIdTexturaNavigation.cDescTextura : "",
              fPendiente: datosInst.instrumentoMaiz.fPendiente != undefined ? datosInst.instrumentoMaiz.fPendiente : "",
              fPh: datosInst.instrumentoMaiz.fPh != undefined ? datosInst.instrumentoMaiz.fPh : "",
              fCe: datosInst.instrumentoMaiz.fCe != undefined ? datosInst.instrumentoMaiz.fCe : "",
              iOrp: datosInst.instrumentoMaiz.iOrp != undefined ? datosInst.instrumentoMaiz.iOrp : "",
              fMateriaOrganica: datosInst.instrumentoMaiz.fMateriaOrganica != undefined ? datosInst.instrumentoMaiz.fMateriaOrganica : "",
              dFechaSiembra: datosInst.instrumentoMaiz.dFechaSiembra != undefined ? this.datePipe.transform(datosInst.instrumentoMaiz.dFechaSiembra, 'dd/MM/yyyy') : ""
      
            }
      */

      //const filas: any[] = [rowDatosInstrumento];

      const contenido = [encabezados, ...filas]
        .map((fila) =>
          fila.map((valor) => `"${(valor ?? '').toString().replace(/"/g, '""')}"`).join(',')
        )
        .join('\r\n');

      // Agrega BOM para que Excel lo interprete bien
      const blob = new Blob(['\ufeff' + contenido], { type: 'text/csv;charset=utf-8;' });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Generar nombre de archivo con fecha y hora
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const fileName = `ReporteProductoresComercializacion_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.csv`;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);

    } catch (e) {
      console.log(e);
    } finally {
      this.loading = false;
    }

  }


  exportarExcel(): void {
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');

    let datosInst: IInstrumentoMaizDatosGeneralesDTO[] = [this.instrumentoCompleto];
    const dataToExport = datosInst.map(ints => ({
      'Tecnico': ints.datosInstrumento.cTecnico,
      'Productor': ints.datosInstrumento.cProductor,
      'Entidad': ints.datosInstrumento.cEstado,
      'Municipio': ints.datosInstrumento.cMunicipio,
      'Localidad/Comunidad': ints.datosInstrumento.cLocalidad,
      'ECA': ints.datosInstrumento.cEca,
      'Ubicacion del predio': ints.datosInstrumento.cUbicacion,
      'Régimen de propiedad': ints.datosInstrumento.cRegimenPropiedad,
      'Superficie total predio (Ha)': ints.datosInstrumento.fSuperficie,
      'Ciclo productivo': ints.instrumentoMaiz.iIdCicloAgricolaNavigation != undefined ? ints.instrumentoMaiz.iIdCicloAgricolaNavigation.cDescCicloAgricola : "",
      'Avance en Transición Agroecologica': ints.instrumentoMaiz.iAvanceTranAgro != undefined ? ints.instrumentoMaiz.iAvanceTranAgro.toString() : "",
      'Textura': ints.instrumentoMaiz.iIdTexturaNavigation != undefined ? ints.instrumentoMaiz.iIdTexturaNavigation.cDescTextura : "",
      'Pendiente': ints.instrumentoMaiz.fPendiente != undefined ? ints.instrumentoMaiz.fPendiente : "",
      'PH': ints.instrumentoMaiz.fPh != undefined ? ints.instrumentoMaiz.fPh : "",
      'CE (Conductividad Electrica)': ints.instrumentoMaiz.fCe != undefined ? ints.instrumentoMaiz.fCe : "",
      // Do not add required validators programmatically
      'Fecha de siembra': ints.instrumentoMaiz.dFechaSiembra != undefined ? this.datePipe.transform(ints.instrumentoMaiz.dFechaSiembra, 'dd/MM/yyyy') : "",
      'Fecha de cosecha': ints.instrumentoMaiz.dFechaCosecha != undefined ? this.datePipe.transform(ints.instrumentoMaiz.dFechaCosecha, 'dd/MM/yyyy') : "",
      'Semilla': ints.instrumentoMaiz.iIdSemillaNavigation != undefined ? ints.instrumentoMaiz.iIdSemillaNavigation.cDescSemilla : "",
      'Color semilla': ints.instrumentoMaiz.iIdColorSemillaNavigation != undefined ? ints.instrumentoMaiz.iIdColorSemillaNavigation.cDescColorSemilla : "",
      'Nombre comercial': ints.instrumentoMaiz.cNombreComercial != undefined ? ints.instrumentoMaiz.cNombreComercial : "",
      'Variedad': ints.instrumentoMaiz.cVariedad != undefined ? ints.instrumentoMaiz.cVariedad : "",
      'Raza cultivo': ints.instrumentoMaiz.iIdRazaCultivoNavigation != undefined ? ints.instrumentoMaiz.iIdRazaCultivoNavigation.cDescRazaCultivo : "",
      'Régimen hídrico': ints.instrumentoMaiz.iIdRegimenHidricoInstNavigation != undefined ? ints.instrumentoMaiz.iIdRegimenHidricoInstNavigation.cDescRegimenHidricoInst : "",
      'Integrantes de la Unidad Familiar': ints.instrumentoMaiz.iIntegrantes != undefined ? ints.instrumentoMaiz.iIntegrantes.toString() : "",
      'Superficie con manejo en transición (Ha) no es editable': ints.instrumentoMaiz.fSuperficieTransicion != undefined ? ints.instrumentoMaiz.fSuperficieTransicion.toString() : "",
      'Rendimiento en Transición (ton/ha)': ints.instrumentoMaiz.fRendimientoTransicion != undefined ? ints.instrumentoMaiz.fRendimientoTransicion.toString() : "",
      'Costo de Producción en Transición ($/ha)': ints.instrumentoMaiz.fCostoTransicion != undefined ? ints.instrumentoMaiz.fCostoTransicion.toString() : "",
      'Superficie con manejo Convencional (Ha)': ints.instrumentoMaiz.fSuperficieConvencional != undefined ? ints.instrumentoMaiz.fSuperficieConvencional.toString() : "",
      'Rendimiento en convencional (ton/ha)': ints.instrumentoMaiz.fRendimientoConvencional != undefined ? ints.instrumentoMaiz.fRendimientoConvencional.toString() : "",
      'Inversion en Bioninsumos por ($/ha)': ints.instrumentoMaiz.fInversionBioninsumos != undefined ? ints.instrumentoMaiz.fInversionBioninsumos.toString() : "",
      'Inversion en Agroquimicos ($/ha)': ints.instrumentoMaiz.fInversionAgroquimicos != undefined ? ints.instrumentoMaiz.fInversionAgroquimicos.toString() : "",
      'Destino de la Producción 1': ints.instrumentoMaiz.iIdDestinoProduccion1Navigation != undefined ? ints.instrumentoMaiz.iIdDestinoProduccion1Navigation.cDescDestinoProduccion : "",
      'Porcentaje de la Producción 1': ints.instrumentoMaiz.fPorcentajeDestinoProduccion1 != undefined ? ints.instrumentoMaiz.fPorcentajeDestinoProduccion1.toString() : "",
      'Destino de la Producción 2': ints.instrumentoMaiz.iIdDestinoProduccion2Navigation != undefined ? ints.instrumentoMaiz.iIdDestinoProduccion2Navigation.cDescDestinoProduccion : "",
      'Porcentaje de la Producción 2': ints.instrumentoMaiz.fPorcentajeDestinoProduccion2 != undefined ? ints.instrumentoMaiz.fPorcentajeDestinoProduccion2.toString() : "",
      'Destino de la Producción 3': ints.instrumentoMaiz.iIdDestinoProduccion3Navigation != undefined ? ints.instrumentoMaiz.iIdDestinoProduccion3Navigation.cDescDestinoProduccion : "",
      'Porcentaje de la Producción 3': ints.instrumentoMaiz.fPorcentajeDestinoProduccion3 != undefined ? ints.instrumentoMaiz.fPorcentajeDestinoProduccion3.toString() : "",
      'Precio de venta por tonelada ($/ton)': ints.instrumentoMaiz.fPrecioVenta != undefined ? ints.instrumentoMaiz.fPrecioVenta.toString() : "",
      'Ingresos por otros cultivos y o productos $ por ha': ints.instrumentoMaiz.fIngresosCultivo != undefined ? ints.instrumentoMaiz.fIngresosCultivo.toString() : "",
    }));

    let datosPracticas = this.instrumentoCompleto.instrumentoMaiz.pronaT_EtapaPractica.sort((a, b) => {
      const nombreA = a.etapa.cDescEtapa.toLowerCase();
      const nombreB = b.etapa.cDescEtapa.toLowerCase();
      if (nombreA < nombreB) {
        return -1; // a viene antes que b
      }
      if (nombreA > nombreB) {
        return 1; // a viene después que b
      }
      return 0; // a y b son iguales
    });
    const dataToExportPracticas = datosPracticas.map(practica => ({
      'Etapa': practica.etapa.cDescEtapa,
      'Mes': practica.mes.cDescMes,
      'Practica': practica.practica.cDescPractica,
      'Tipo de manejo': practica.tipoManejo.cDescTipoManejo,
      'Insumno aplicado': practica.insumo.cDescInsumo,
      'Otros insumos': practica.cOtrosInsumos,
      'Cantidad': practica.iCantidadAplicada,
      'Jornal/Servicio': practica.iJornalServicio
    }));

    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.json_to_sheet(dataToExport);
    XLSX.utils.book_append_sheet(wb, ws1, "Instrumento Maiz");

    const ws2 = XLSX.utils.json_to_sheet(dataToExportPracticas);
    XLSX.utils.book_append_sheet(wb, ws2, "Practicas");

    //const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
    //const workbook: XLSX.WorkBook = { Sheets: { 'Instrumento': worksheet }, SheetNames: ['InstrumentoMaiz'] };
    XLSX.writeFile(wb, `InstrumentoMaiz${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.xlsx`);
  }

  getLaborPorEtapa(etapa: CatEtapaDTO): string | undefined {
    let laborEtapa = this.lista_LaboresMaizDTO.find(l => l.iIdEtapa == etapa.iIdEtapa);

    return this.formatCurrency(laborEtapa?.fMinimo) + ' y ' + this.formatCurrency(laborEtapa?.fMaximo);
  }

  formatCurrency(amount: number, locale: string = 'es-MX', currencyCode: string = 'MXN'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  }

  calcularInversionTotal(): string {
    let totalInversion: number = 0;
    this.lista_CatEtapa.forEach(etapa => {
      let gastoPractica = this.instrumentoMaizGastosEtapa.get('fGastoEtapa_' + etapa.iIdEtapa.toString())?.value;
      if (gastoPractica != undefined && gastoPractica != null && !isNaN(Number(gastoPractica))) {
        totalInversion += Number(gastoPractica);

      }
    });

    const totalFormatedInversion = this.formatCurrency(totalInversion);
    this.instrumentoMaiz.get('fCostoTransicion').patchValue(totalFormatedInversion.replace("$", ""));
    //return this.formatCurrency(totalInversion);
    return totalFormatedInversion;
  }

  getRequeridTetxt(controlName: string): string {

    const controlMaiz = this.instrumentoMaiz.get(controlName);
    const controlGasto = this.instrumentoMaizGastosEtapa.get(controlName);
    var tieneErrorMaiz = controlMaiz?.hasError('required') && (controlMaiz.touched || controlMaiz.dirty);
    var tieneErrorGasto = controlGasto?.hasError('required') && (controlGasto.touched || controlGasto.dirty);
    const tieneError = tieneErrorMaiz || tieneErrorGasto;

    return (this.listaCamposReqrertidosAprobacion.includes(controlName) && !tieneError) ? '*' : '';
  }

  editarDatos() {

    Object.keys(this.instrumentoMaiz.controls).forEach(key => {
      const control = this.instrumentoMaiz.get(key);
      if (this.hasRequired(key)) {
        control?.removeValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        control?.markAsTouched();
      }
    });

    Object.keys(this.instrumentoMaizGastosEtapa.controls).forEach(key => {
      const control = this.instrumentoMaizGastosEtapa.get(key);
      if (this.hasRequired(key)) {
        control?.removeValidators(Validators.required);
        control?.updateValueAndValidity({ onlySelf: true });
        control?.markAsTouched();
      }

    });

    const control = this.instrumentoMaiz.get('gastosEtapa');
    control?.clearValidators();
    control?.markAsTouched();
    control?.updateValueAndValidity({ onlySelf: true });


  }

}
