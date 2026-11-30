// modal-eca.component.ts
import { Component, Inject, OnInit, AfterViewInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import * as L from 'leaflet';
import { firstValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { DatosECADTO } from 'src/app/Interfaces/datos-ecadto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { ModalSeleccionarUbicacionComponent } from '../modal-seleccionar-ubicacion/modal-seleccionar-ubicacion.component';
import { VDatosECADTO } from 'src/app/Interfaces/v-datos-eca-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { PRONATCatCicloProductivoDTO } from 'src/app/Interfaces/pronat-cat-ciclo-productivo-dto';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { PRONATCatEstatusOperacionDTO } from 'src/app/Interfaces/pronat-cat-estatus-operacion-dto';
import { PRONATCatRegimenHidricoDTO } from 'src/app/Interfaces/pronat-cat-regimen-hidrico-dto';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-modal-eca',
    templateUrl: './modal-eca.component.html',
    styleUrls: ['./modal-eca.component.css'],
    encapsulation: ViewEncapsulation.None,
    providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class ModalECAComponent implements OnInit, AfterViewInit {
  ecaForm: FormGroup;
  loading: boolean = false;
  tituloModal: string = "Nueva ECA";
  botonAccion: string = "Guardar";
  esRolAdmin: boolean = false; // roles 0/6 pueden modificar EF
  soloLectura: boolean = false; // Modo de solo lectura para visualización

  // Listas de catálogos
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
  listaMunicipios: CatMunicipioDTO[] = [];
  listaMunicipiosFiltrados: CatMunicipioDTO[] = [];
  lista_CatCultivoSistemaFiltrados: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatCategoriaCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  lista_CatCultivoSistema: PRONATCatCultivoSistemaDTO[] = [];
  listaCiclosProductivos: PRONATCatCicloProductivoDTO[] = [];
  listaRegimenesHidricos: PRONATCatRegimenHidricoDTO[] = [];
  listaEstatusOperacion: PRONATCatEstatusOperacionDTO[] = [];

  // Mapa
  private map!: L.Map;
  private marker!: L.Marker;
  private defaultLat: number = 23.6345;
  private defaultLng: number = -102.5528;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ModalECAComponent>,
    @Inject(MAT_DIALOG_DATA) public datos: any,
    private _utilidadService: UtilidadService,
    private _unidadesService: UnidadesService,
    private _catalogoService: CatalogosService,
    private _ecasService: ECASService,
    private dialog: MatDialog
  ) {
    this.ecaForm = this.fb.group({
      // Datos básicos
      cCveECA_SADER: ['', Validators.required],
      cCveECA_PRONAT: [''],
      cNombreECA: ['', Validators.required],

      // Ubicación
      iCveEntidadFederativa: [null, Validators.required],
      iCveMunicipio: [null, Validators.required],
      cLocalidad: [''],

      // Características productivas
      iCveCategoriaCultivo: [null],
      iCveCultivoSistema: [null],
      iCveCicloProductivo: [null],
      iCveRegimenHidrico: [null],
      fSuperficie: [null, [Validators.min(0)]],
      fTerritorioFuncional: [null, [Validators.min(0)]],
      bProductorInovador: [false],

      // Ubicación geográfica
      fLatitud: [null, [Validators.required, Validators.min(-90), Validators.max(90)]],
      fLongitud: [null, [Validators.required, Validators.min(-180), Validators.max(180)]],

      // Detalles adicionales
      cDetalleBioInsumos: [''],
      cDetalleGermoplasma: [''],

      // Estatus y bajas
      dFechaCreacion: [null],
      iCveEstatusOperacion: [null],
      dFechaBaja: [null],
      cMotivoBaja: [''],

      // Auditoría
      iCveUsuarioUltimaActualizacion: [null],
      dFechaUltimaActualizacion: [null]
    });

    if (this.datos?.eca) {
      this.tituloModal = "Editar ECA";
      this.botonAccion = "Actualizar";
    }
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;
    
    // Check if modal is in read-only mode
    if (this.datos?.soloLectura) {
      this.soloLectura = true;
      this.tituloModal = "Detalle de ECA";
      this.botonAccion = "";
    }
    
    try {
      // Cargar todos los catálogos en paralelo
      await Promise.all([
        this.cargarEntidadesFederativas(),
        this.cargarCategoriasCultivo(),
        this.cargarCiclosProductivos(),
        this.cargarRegimenesHidricos(),
        this.cargarEstatusOperacion()
      ]);

      this.setupFormListeners();

      if (this.datos?.eca) {
        await this.cargarDatosECA(this.datos.eca);
      }
      
      // Disable entire form if in read-only mode
      if (this.soloLectura) {
        this.ecaForm.disable();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error(error);
    } finally {
      this.loading = false;
    }

    this.ecaForm.get('iCveRegimenHidrico').valueChanges.subscribe(() => {
      this.updateSuperficieValidators();
    }); let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    this.esRolAdmin = !!usuario && (usuario.iCveRol === 0 || usuario.iCveRol === 6);
    if (usuario && !this.esRolAdmin && usuario.iCveRol === 1 && !this.datos?.eca) {
      // Solo preseleccionar en alta, no en edición
      this.ecaForm.get('iCveEntidadFederativa')?.setValue(usuario.iCveEntidadFederativa);
      this.lista_CatEntidadFederativa = this.lista_CatEntidadFederativa.filter(e => e.iCveEntidadFederativa === usuario.iCveEntidadFederativa);
      await this.cargarMunicipiosPorEstado();
    }
    if (!this.esRolAdmin) {
      // Bloquear edición de EF para no-admin
      if (!this.ecaForm.get('iCveEntidadFederativa')?.value && usuario?.iCveEntidadFederativa) {
        this.ecaForm.get('iCveEntidadFederativa')?.setValue(usuario.iCveEntidadFederativa);
      }
      this.ecaForm.get('iCveEntidadFederativa')?.disable();
    }
  }

  ngAfterViewInit(): void {
    const lat = this.datos?.eca?.fLatitud ?? this.defaultLat;
    const lng = this.datos?.eca?.fLongitud ?? this.defaultLng;
    this.initMap(lat, lng);
  }

  // Métodos para cargar catálogos
  private async cargarEntidadesFederativas(): Promise<void> {
    const entidades = await firstValueFrom(this._unidadesService.Leer_CatEntidadFederativa());
    this.lista_CatEntidadFederativa = entidades?.value || [];
  }

  private async cargarCategoriasCultivo(): Promise<void> {
    const categorias = await firstValueFrom(this._catalogoService.Leer_Lista_PRONAT_CatCategoriaCultivo());
    this.lista_CatCategoriaCultivo = categorias?.value || [];
  }

  async cargarCultivosPorCategoria(): Promise<void> {
    const categoriaId = this.ecaForm.get('iCveCategoriaCultivo')?.value;

    if (!categoriaId) {
      this.lista_CatCultivoSistemaFiltrados = [];
      this.ecaForm.get('iCveCultivoSistema')?.reset();
      return;
    }

    this.loading = true;

    try {


      const cultivos = await firstValueFrom(this._catalogoService.Leer_Lista_PRONAT_CatCultivoSistema(categoriaId));


      this.lista_CatCultivoSistema = cultivos.value;
      this.lista_CatCultivoSistemaFiltrados = this.lista_CatCultivoSistema
        ;

      // Check if current municipality belongs to the new state
      const cultivoActual = this.ecaForm.get('iCveCultivoSistema')?.value;
      if (cultivoActual && !this.lista_CatCultivoSistemaFiltrados.some(m => m.iCveCultivoSistema === cultivoActual)) {
        this.ecaForm.get('iCveCultivoSistema')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos', 'error');
      console.error('Error loading cultivos:', error);
    } finally {
      this.loading = false;
    }
  }


  private async cargarCiclosProductivos(): Promise<void> {
    const ciclos = await firstValueFrom(this._catalogoService.Leer_Lista_PRONAT_CatCicloProductivo());
    this.listaCiclosProductivos = ciclos?.value || [];
  }

  private async cargarRegimenesHidricos(): Promise<void> {
    const regimenes = await firstValueFrom(this._catalogoService.Leer_Lista_PRONAT_CatRegimenHidrico());
    this.listaRegimenesHidricos = regimenes?.value || [];
  }

  private async cargarEstatusOperacion(): Promise<void> {
    const estatus = await firstValueFrom(this._catalogoService.Leer_Lista_PRONAT_CatEstatusOperacion('ECA'));
    this.listaEstatusOperacion = estatus?.value || [];
  }

  async cargarMunicipiosPorEstado(): Promise<void> {
    const estadoId = this.ecaForm.get('iCveEntidadFederativa')?.value;
    if (!estadoId) {
      this.listaMunicipiosFiltrados = [];
      this.ecaForm.get('iCveMunicipio')?.reset();
      return;
    }

    this.loading = true;
    try {
      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
      this.listaMunicipios = municipios.value;
      this.listaMunicipiosFiltrados = this.listaMunicipios;

      const municipioActual = this.ecaForm.get('iCveMunicipio')?.value;
      if (municipioActual && !this.listaMunicipiosFiltrados.some(m => m.iCveMunicipio === municipioActual)) {
        this.ecaForm.get('iCveMunicipio')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error(error);
    } finally {
      this.loading = false;
    }
  }


  private initMap(lat: number, lng: number): void {
    setTimeout(() => {
      this.map = L.map('map-container').setView([lat, lng], 10);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(this.map);

      const iconDefault = L.icon({
        iconUrl: 'assets/marker-icon.png',
        shadowUrl: 'assets/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        tooltipAnchor: [16, -28],
        shadowSize: [41, 41]
      });

      this.marker = L.marker([lat, lng], {
        draggable: true,
        icon: iconDefault
      }).addTo(this.map);

      this.marker.on('dragend', () => {
        const position = this.marker.getLatLng();
        this.ecaForm.patchValue({
          fLatitud: position.lat,
          fLongitud: position.lng
        });
      });

      this.map.setMaxBounds([[14.55, -118.4], [32.72, -86.7]]);
    });
  }

  async cargarDatosECA(eca: VDatosECADTO): Promise<void> {
    this.ecaForm.patchValue({ ...eca });

    if (eca.iCveEntidadFederativa) {
      await this.cargarMunicipiosPorEstado();
    }

    if (eca.iCveCategoriaCultivo) {
      await this.setupFormListeners();
    }

    //console.log(eca);

    if (eca.dFechaCreacion) {
      this.ecaForm.patchValue({
        dFechaCreacion: new Date(eca.dFechaCreacion)
      });
    }

    // Actualizar mapa con las coordenadas
    if (eca.fLatitud && eca.fLongitud) {
      this.actualizarMapa(eca.fLatitud, eca.fLongitud);
    }
  }

  abrirModalSeleccionarUbicacion(): void {
    const dialogRef = this.dialog.open(ModalSeleccionarUbicacionComponent, {
      width: '90vw',
      height: '90vh',
      data: {
        latitud: this.ecaForm.get('fLatitud')?.value || this.defaultLat,
        longitud: this.ecaForm.get('fLongitud')?.value || this.defaultLng
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.ecaForm.patchValue({
          fLatitud: result.latitud,
          fLongitud: result.longitud
        });
        this.actualizarMapa(result.latitud, result.longitud);
      }
    });
  }

  private actualizarMapa(lat: number, lng: number): void {
    if (this.map && this.marker) {
      this.map.setView([lat, lng], 15);
      this.marker.setLatLng([lat, lng]);
    }
  }

  async guardarECA(): Promise<void> {
    // Forzar visualización de errores y UX de diagnóstico
    this.marcarCamposComoTouched();
    if (this.ecaForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      this.focusFirstInvalidControl();
      return;
    }



    this.loading = true;
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const ecaData: VDatosECADTO = this.ecaForm.getRawValue();
      ecaData.iCveECA = this.datos?.eca?.iCveECA || null;
      ecaData.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;


      // Validación de ubicación
      let entidadXUbicacion = await firstValueFrom(
        this._unidadesService.PRONAT_ObtenerEntidadXUbicacion(
          ecaData
        )
      );
      if (!entidadXUbicacion.value) {
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'La ubicación ingresada no corresponde al territorio mexicano'
        });
        return;
      }


      if (entidadXUbicacion.value.iCveEntidadFederativa !== ecaData.iCveEntidadFederativa) {
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'La ubicación ingresada no corresponde a la entidad seleccionada'
        });
        return;
      }

      let resultado: any;
      if (this.datos?.eca) {
        resultado = await this._ecasService.PRONAT_EditarECA(ecaData).toPromise();
      } else {
        ecaData.iCveUsuarioRegistro = usuario.iCveUsuario;

        resultado = await this._ecasService.PRONAT_CrearECA(ecaData).toPromise();
      }

      if (resultado && resultado.value) {
        this._utilidadService.mostrarAlerta('ECA guardada correctamente', 'success');
        this.dialogRef.close('guardado');
      } else {
        this._utilidadService.mostrarAlerta(resultado?.msg || 'No se pudo guardar la ECA', 'error');
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al guardar la ECA', 'error');
      console.error(error);
    } finally {
      this.loading = false;
    }
  }

  private marcarCamposComoTouched(): void {
    Object.values(this.ecaForm.controls).forEach(control => {
      control.markAsTouched();
      control.updateValueAndValidity();
    });
  }

  private focusFirstInvalidControl(): void {
    const firstInvalid = Object.keys(this.ecaForm.controls)
      .find(key => this.ecaForm.get(key)?.invalid);
    if (firstInvalid) {
      const el = document.querySelector(`[formControlName="${firstInvalid}"]`) as HTMLElement | null;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = el.querySelector('input, textarea, select') as HTMLElement | null;
        (input || el).focus?.();
      }
    }
  }

  cancelar(): void {
    if (this.ecaForm.dirty) {
      this._utilidadService.mostrarConfirmacion(
        '¿Desea cancelar? Los cambios no guardados se perderán',
        () => this.dialogRef.close()
      );
    } else {
      this.dialogRef.close();
    }
  }

  private setupFormListeners(): void {
    // Listener para cambio de estado (carga municipios)
    this.ecaForm.get('iCveEntidadFederativa')?.valueChanges.subscribe(async () => {
      await this.cargarMunicipiosPorEstado();
    });

    this.ecaForm.get('iCveCategoriaCultivo')?.valueChanges.subscribe(async () => {
      await this.cargarCultivosPorCategoria();
    });

    this.ecaForm.get('iCveEstatusOperacion')?.valueChanges.subscribe(valor => {
      if (valor === 2) {
        this.ecaForm.get('dFechaBaja')?.enable();
        this.ecaForm.get('cMotivoBaja')?.enable();
      } else {
        this.ecaForm.get('dFechaBaja')?.disable();
        this.ecaForm.get('cMotivoBaja')?.disable();
      }
    });
  }

  get maxSuperficie(): number {
    return this.ecaForm.get('iCveRegimenHidrico').value === 2 ? 5 : 20;
  }

  private updateSuperficieValidators(): void {
    const regimenControl = this.ecaForm.get('iCveRegimenHidrico');
    const superficieControl = this.ecaForm.get('fSuperficie');
    const max = regimenControl.value === 2 ? 5 : 20;

    superficieControl.setValidators([
      Validators.required,
      Validators.min(0.01),
      Validators.max(max)
    ]);
    superficieControl.updateValueAndValidity();
  }

}