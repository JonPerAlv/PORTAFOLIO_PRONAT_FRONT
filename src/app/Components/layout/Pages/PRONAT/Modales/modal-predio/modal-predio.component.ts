import { Component, Inject, OnInit, AfterViewInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import * as L from 'leaflet';
import { icon, Marker } from 'leaflet';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { PRONATService } from 'src/app/Services/pronat.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { PRONATLeerPredioActivoXProductorDTO } from 'src/app/Interfaces/pronat-leer-predio-activo-xproductor-dto';
import { ModalSeleccionarUbicacionComponent } from '../modal-seleccionar-ubicacion/modal-seleccionar-ubicacion.component';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { PRONATCatRegimenHidricoDTO } from 'src/app/Interfaces/pronat-cat-regimen-hidrico-dto';
import { firstValueFrom } from 'rxjs';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { VDatosProductorDTO } from 'src/app/Interfaces/v-datos-productor-dto';
import { PrediosService } from 'src/app/Services/predios.service';

@Component({
    selector: 'app-modal-predio',
    templateUrl: './modal-predio.component.html',
    styleUrls: ['./modal-predio.component.css'],
    encapsulation: ViewEncapsulation.None // Añade esta línea
    ,
    standalone: false
})
export class ModalPredioComponent implements OnInit, AfterViewInit {

  predioForm: FormGroup;
  tituloAccion: string = "Agregar";
  botonAccion: string = "Guardar";
  loading: boolean = false;

  // Catalogos
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio: CatMunicipioDTO[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];
  lista_CatCultivoSistemaFiltrados: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatCategoriaCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  lista_CatCultivoSistema: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatRegimenHidrico: PRONATCatRegimenHidricoDTO[] = [];
  // Mapa
  private map!: L.Map;
  private marker!: L.Marker;
  private defaultLat: number = 23.6345; // Latitud por defecto (México)
  private defaultLng: number = -102.5528; // Longitud por defecto (México)
  PermisosEdicion: boolean = false;
  datosProductor:  VDatosProductorDTO ;

  constructor(
    private fb: FormBuilder,
    private dialogActual: MatDialogRef<ModalPredioComponent>,
    @Inject(MAT_DIALOG_DATA) public datos: any,
    private _utilidadService: UtilidadService,
    private _predioService: PrediosService,
    private _unidadesService: UnidadesService,
    private _catalogosService: CatalogosService,
    private dialog: MatDialog,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.predioForm = this.fb.group({
      iCvePredio: [null],
      iCveProductor: [null, Validators.required],
      iCveEntidadFederativa: [null, Validators.required],
      cDescEntidadFederativa: [{ value: '', disabled: false }],
      iCveMunicipio: [null, Validators.required],
      cDescMunicipio: [{ value: '', disabled: false }],
      cLocalidad_Comunidad: ['', Validators.required],
      fSuperficie: [null, [Validators.required, Validators.min(0.01)]],
  fLatitud: [null, [Validators.required, Validators.pattern(/^[-]?[0-9]*\.?[0-9]+$/)]],
  fLongitud: [null, [Validators.required, Validators.pattern(/^[-]?[0-9]*\.?[0-9]+$/)]],
      cTelefono: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      iNumeroCabezasGanado: [null, [Validators.min(1)]],
      iNumColmenas: [null, [Validators.min(1)]],
      iCveCategoriaCultivo: [null, Validators.required],
      cDescCategoriaCultivo: [{ value: '', disabled: false }],
      iCveCultivoSistema: [null, Validators.required],
      cDescCultivoSistema: [{ value: '', disabled: false }],
      iCveRegimenHidrico: [null, Validators.required],
      cDescRegimenHidrico: [{ value: '', disabled: false }],
      iCveUsuarioUltimaActualizacion: [null],
      dFechaUltimaActualizacion: [null],
      iCveEstatusOperacion: [null],
    });

    if (this.datos.predio) {
        
      this.tituloAccion = "Editar";
      this.botonAccion = "Actualizar";
    }
  }

  async ngOnInit(): Promise<void> {
    this.datosProductor = this.datos.datosProductor;
    this.PermisosEdicion = this._utilidadService.obtenerPermisoDePagina('PRONAT_DatosProductor').bActualizacion;
    this.loading = true;
    try {
      const entidades = await this._unidadesService.Leer_CatEntidadFederativa().toPromise();
      this.lista_CatEntidadFederativa = entidades?.value || [];

      // Seleccionar y (condicionalmente) limitar opciones según datosProductor
      if (this.datosProductor) {
        const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
        // Entidad federativa: preseleccionar
        this.predioForm.get('iCveEntidadFederativa')?.setValue(this.datosProductor.iCveEntidadFederativa);
        // Solo filtrar lista para roles distintos a 0 y 6
        if (!(usuario && (usuario.iCveRol === 0 || usuario.iCveRol === 6))) {
          this.lista_CatEntidadFederativa = this.lista_CatEntidadFederativa.filter(
            e => e.iCveEntidadFederativa === this.datosProductor.iCveEntidadFederativa
          );
        }

        this.cargarMunicipiosPorEstado();

        // Categoría cultivo
        await this.cargarCatalogosBase();
        this.predioForm.get('iCveCategoriaCultivo')?.setValue(this.datosProductor.iCveCategoriaCultivo);
        this.lista_CatCategoriaCultivo = this.lista_CatCategoriaCultivo.filter(
          c => c.iCveCategoriaCultivo === this.datosProductor.iCveCategoriaCultivo
        );

        // Cultivo sistema (requiere cargar los cultivos de la categoría)
        await this.cargarCultivosPorCategoria();
        this.predioForm.get('iCveCultivoSistema')?.setValue(this.datosProductor.iCveCultivoSistema);
        this.lista_CatCultivoSistemaFiltrados = this.lista_CatCultivoSistemaFiltrados.filter(
          c => c.iCveCultivoSistema === this.datosProductor.iCveCultivoSistema
        );
      } else {
        await this.cargarCatalogosBase();
      }

      this.setupFormListeners();
      if (this.datos.predio) {
        await this.cargarDatosPredio(this.datos.predio);
      } else {
        this.predioForm.get('iCveProductor')?.setValue(this.datos.iCveProductor);
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error(error);
    } finally {
      this.loading = false;
    }

    this.predioForm.get('iCveRegimenHidrico').valueChanges.subscribe(() => {
      this.updateSuperficieValidators();
    });

    this.cdr.detectChanges();
        // Bloquear EF para roles distintos a 0 y 6
        const usuarioEf = this._utilidadService.obtenerSesionUsuarioStorage();
        const esAdmin = !!usuarioEf && (usuarioEf.iCveRol === 0 || usuarioEf.iCveRol === 6);
        if (!esAdmin) {
          this.predioForm.get('iCveEntidadFederativa')?.disable();
        }
  }

  private updateSuperficieValidators(): void {
    const regimenControl = this.predioForm.get('iCveRegimenHidrico');
    const superficieControl = this.predioForm.get('fSuperficie');
    const max = regimenControl.value === 2 ? 5 : 20;

    superficieControl.setValidators([
      Validators.required,
      Validators.min(0.01),
      Validators.max(max)
    ]);
    superficieControl.updateValueAndValidity();
  }

  private async cargarCatalogosBase(): Promise<void> {
    try {
      const [categorias, regimenes] = await Promise.all([
        this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo().toPromise(),
        this._catalogosService.Leer_Lista_PRONAT_CatRegimenHidrico().toPromise()
      ]);

      this.lista_CatCategoriaCultivo = categorias?.value || [];
      this.lista_CatRegimenHidrico = regimenes?.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos base', 'error');
      console.error(error);
    }
  }

  async cargarCultivosPorCategoria(): Promise<void> {
    const categoriaId = this.predioForm.get('iCveCategoriaCultivo')?.value;

    if (!categoriaId) {
      this.lista_CatCultivoSistemaFiltrados = [];
      this.predioForm.get('iCveCultivoSistema')?.reset();
      return;
    }

    this.loading = true;

    try {


      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistema(categoriaId));


      this.lista_CatCultivoSistema = cultivos.value;
      this.lista_CatCultivoSistemaFiltrados = this.lista_CatCultivoSistema
        ;

      // Check if current municipality belongs to the new state
      const cultivoActual = this.predioForm.get('iCveCultivoSistema')?.value;
      if (cultivoActual && !this.lista_CatCultivoSistemaFiltrados.some(m => m.iCveCultivoSistema === cultivoActual)) {
        this.predioForm.get('iCveCultivoSistema')?.reset();
      }
      
      this.actualizarCamposCondicionales();
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos', 'error');
      console.error('Error loading cultivos:', error);
    } finally {
      this.loading = false;
    }
  }

  onCultivoChange(): void {
    this.actualizarCamposCondicionales();
  }

  actualizarCamposCondicionales(): void {
    const cultivoId = this.predioForm.get('iCveCultivoSistema')?.value;

    // Campo de Cabezas de Ganado (solo para LECHE - iCveCultivoSistema = 11)
    const cabezasGanadoControl = this.predioForm.get('iNumeroCabezasGanado');
    if (cultivoId === 11) {
      cabezasGanadoControl?.enable();
      cabezasGanadoControl?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      cabezasGanadoControl?.disable();
      cabezasGanadoControl?.clearValidators();
      cabezasGanadoControl?.setValue(null);
    }
    cabezasGanadoControl?.updateValueAndValidity();

    // Campo de Colmenas (solo para MIEL - iCveCultivoSistema = 12)
    const colmenasControl = this.predioForm.get('iNumColmenas');
    if (cultivoId === 12) {
      colmenasControl?.enable();
      colmenasControl?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      colmenasControl?.disable();
      colmenasControl?.clearValidators();
      colmenasControl?.setValue(null);
    }
    colmenasControl?.updateValueAndValidity();
  }


  ngAfterViewInit(): void {
    if (this.datos.predio) {
      this.initMap(this.datos.predio.fLatitud, this.datos.predio.fLongitud);
    } else {
      this.initMap(this.defaultLat, this.defaultLng);
    }

  }

  private initMap(lat: number, lng: number): void {
    setTimeout(() => {
      this.map = L.map('map-container').setView([lat, lng], 10);

      // Definir las diferentes capas base
      const openStreetMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18
      });

      const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
        maxZoom: 18
      });

      const satellite2 = L.tileLayer('https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        attribution: 'Google Satellite',
        maxZoom: 18,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
      });




      // Crear objeto con las capas base
      const baseLayers = {
        "Mapa": openStreetMap,
        "Satélite": satellite,
        "Satélite2": satellite2,

      };

      // Añadir capa por defecto y control de capas
      openStreetMap.addTo(this.map);
      L.control.layers(baseLayers).addTo(this.map);

      // Configurar ícono del marcador
      const iconDefault = L.icon({
        iconUrl: 'assets/marker-icon.png',
        shadowUrl: 'assets/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        tooltipAnchor: [16, -28],
        shadowSize: [41, 41]
      });

      // Agregar marcador inicial
      this.marker = L.marker([lat, lng], {
        draggable: true,
        icon: iconDefault
      }).addTo(this.map);

      // Actualizar coordenadas al mover el marcador
      this.marker.on('dragend', (event) => {
        const position = this.marker.getLatLng();
        this.predioForm.patchValue({
          fLatitud: position.lat,
          fLongitud: position.lng
        });
      });

      // Centrar el mapa en México y limitar el área
      this.map.setMaxBounds([[14.55, -118.4], [32.72, -86.7]]); // Límites aproximados de México
    });
  }

  async cargarDatosPredio(predio: PRONATLeerPredioActivoXProductorDTO): Promise<void> {
    this.predioForm.patchValue({
      ...predio
    });

    // Cargar municipios del estado seleccionado
    if (predio.iCveEntidadFederativa) {
      await this.cargarMunicipiosPorEstado();
    }
    
    // Cargar cultivos de la categoría seleccionada
    if (predio.iCveCategoriaCultivo) {
      await this.cargarCultivosPorCategoria();
    }
    
    this.updateSuperficieValidators();
    this.actualizarCamposCondicionales();
  }

  get maxSuperficie(): number {
    return this.predioForm.get('iCveRegimenHidrico').value === 2 ? 5 : 20;
  }

  async cargarMunicipiosPorEstado(): Promise<void> {
    const estadoId = this.predioForm.get('iCveEntidadFederativa')?.value;

    if (!estadoId) {
      this.lista_CatMunicipioFiltrados = [];
      this.predioForm.get('iCveMunicipio')?.reset();
      return;
    }

    this.loading = true;

    try {


      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));


      this.lista_CatMunicipio = municipios.value;
      this.lista_CatMunicipioFiltrados = this.lista_CatMunicipio
        ;

      // Check if current municipality belongs to the new state
      const municipioActual = this.predioForm.get('iCveMunicipio')?.value;
      if (municipioActual && !this.lista_CatMunicipioFiltrados.some(m => m.iCveMunicipio === municipioActual)) {
        this.predioForm.get('iCveMunicipio')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.loading = false;
    }
  }

  abrirModalSeleccionarUbicacion(): void {
    const dialogRef = this.dialog.open(ModalSeleccionarUbicacionComponent, {
      width: '95vw',
      height: '95vh',
      data: {
        latitud: this.predioForm.get('fLatitud')?.value || this.defaultLat,
        longitud: this.predioForm.get('fLongitud')?.value || this.defaultLng
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.predioForm.patchValue({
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

  async guardarPredio(): Promise<void> {
    // Forzar visualización de errores y UX de diagnóstico
    this.marcarCamposComoTouched();
    if (this.predioForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      this.focusFirstInvalidControl();
      return;
    }

    this.loading = true;

    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const predioData: PRONATLeerPredioActivoXProductorDTO = this.predioForm.getRawValue();

      // Formato validado por patrón; se permite cualquier rango.

      // Validación de ubicación
      let entidadXUbicacion = await firstValueFrom(
        this._unidadesService.PRONAT_ObtenerEntidadXUbicacion(
          predioData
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

      if (entidadXUbicacion.value.iCveEntidadFederativa !== predioData.iCveEntidadFederativa) {
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'La ubicación ingresada no corresponde a la entidad seleccionada'
        });
        return;
      }

      // Asignación de usuario
      predioData.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;

      // Operación de guardado
      let resultado: any;
      if (this.datos.predio) {
        resultado = await this._predioService.PRONAT_EditarPredioXProductor(predioData).toPromise();
      } else {
        resultado = await this._predioService.PRONAT_CrearPredioXProductor(predioData).toPromise();
      }

      // Manejo de respuesta
      if (resultado?.value) {
        this._utilidadService.mostrarAlerta('Predio guardado correctamente', 'success');
        this.dialogActual.close('guardado');
      } else {
        const mensajeError = resultado?.msg || 'No se pudo guardar el predio';
        this._utilidadService.mostrarAlerta(mensajeError, 'error');
      }

    } catch (error) {
      console.error('Error al guardar predio:', error);
      this._utilidadService.mostrarAlerta('Error al guardar el predio', 'error');
    } finally {
      this.loading = false;
    }
  }

  private marcarCamposComoTouched(): void {
    Object.values(this.predioForm.controls).forEach(control => {
      control.markAsTouched();
      control.updateValueAndValidity();
    });
  }

  private focusFirstInvalidControl(): void {
    const firstInvalid = Object.keys(this.predioForm.controls)
      .find(key => this.predioForm.get(key)?.invalid);
    if (firstInvalid) {
      const el = document.querySelector(`[formControlName="${firstInvalid}"]`) as HTMLElement | null;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = el.querySelector('input, textarea, select') as HTMLElement | null;
        (input || el).focus?.();
      }
    }
  }

  private setupFormListeners(): void {

    this.predioForm.get('iCveCategoriaCultivo')?.valueChanges.subscribe(async () => {
      await this.cargarCultivosPorCategoria();
    });
    // State change
    this.predioForm.get('iCveEntidadFederativa')?.valueChanges.subscribe(async () => {
      await this.cargarMunicipiosPorEstado();
    });

    // Sanitizar entradas numéricas de coordenadas: solo dígitos, punto y guión
    const sanitizeDecimal = (valor: any) => (valor ?? '').toString().replace(/[^0-9.\-]/g, '');
    this.predioForm.get('fLatitud')?.valueChanges.subscribe(v => {
      const limpio = sanitizeDecimal(v);
      if (v !== limpio) {
        this.predioForm.get('fLatitud')?.setValue(limpio, { emitEvent: false });
      }
    });
    this.predioForm.get('fLongitud')?.valueChanges.subscribe(v => {
      const limpio = sanitizeDecimal(v);
      if (v !== limpio) {
        this.predioForm.get('fLongitud')?.setValue(limpio, { emitEvent: false });
      }
    });
  }

  cancelar(): void {
    if (this.predioForm.dirty) {
      this._utilidadService.mostrarConfirmacion(
        '¿Desea cancelar? Los cambios no guardados se perderán',
        () => this.dialogActual.close()
      );
    } else {
      this.dialogActual.close();
    }
  }

  cambiarEstatus(checked: boolean): void {
    this.predioForm.get('iCveEstatusOperacion')?.setValue(checked ? 3 : 2);
  }
}