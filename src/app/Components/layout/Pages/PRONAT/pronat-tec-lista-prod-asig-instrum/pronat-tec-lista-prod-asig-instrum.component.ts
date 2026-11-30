import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { PRONATLeerProductoresXTecnicoXAsignacionDTO } from 'src/app/Interfaces/pronat-leer-productores-xtecnico-xasignacion-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { InstrumentosService, InstrumentoProgramacionListaDTO } from 'src/app/Services/instrumentos.service';
import { Router } from '@angular/router';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-pronat-tec-lista-prod-asig-instrum',
  templateUrl: './pronat-tec-lista-prod-asig-instrum.component.html',
  styleUrls: ['./pronat-tec-lista-prod-asig-instrum.component.css'],
  standalone: false
})
export class PRONATTECListaProdAsigInstrumComponent implements OnInit, AfterViewInit {
  formularioBusqueda: FormGroup;
  dataSource: MatTableDataSource<PRONATLeerProductoresXTecnicoXAsignacionDTO>;

  displayedColumns: string[] = [
    'iCveProductor',
    'cCURP',
    'cPrimerApellido',
    'cSegundoApellido',
    'cNombre',
    'ubicacion',
    'cultivo',
    'cAsignadoEnCiclo',
    'actions'
  ];

  listaProductores: PRONATLeerProductoresXTecnicoXAsignacionDTO[] = [];
  lista_CatEntidadFederativa: any[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];
  fechaActual: Date = new Date();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  loading = false;

  lista_CatCategoriaCultivo: any[] = [];
  lista_CatCultivoSistemaFiltrados: any[] = [];
  lista_CatProductoSubTipo: any[] = [];
  lista_CultivosCompleto: any[] = [];
  // Periodos (programaciones)
  periodosProgramacion: InstrumentoProgramacionListaDTO[] = [];
  selectedPeriodoProgramacionId: number | null = null; // store id instead of object to avoid binding mismatch
  selectedPeriodoProgramacion: InstrumentoProgramacionListaDTO | null = null; // cached object when needed
  activePeriodoProgramacionId: number | null = null;
  // Cache para acelerar cargas
  private cultivosCache: Record<number, any[]> = {};
  asignacionForm: FormGroup;
  PermisosEdicion: boolean = false;

  // KPI de instrumentos asignados
  totalInstrumentosNoCancelados: number = 0;
  instrumentosAsignadosPorFecha: Array<{fecha: Date, cantidad: number, productores: string[]}> = [];
  LIMITE_ASIGNACIONES_TECNICO: number = 30;
  // KPIs por estatus
  contadorInicial: number = 0;
  contadorEnProceso: number = 0;
  contadorConcluido: number = 0;
  contadorCancelado: number = 0;
  // filtros locales (se ligan al formulario)
  filtroCultivoSistema: number | null = null;
  filtroEstatusAsignacion: number | null = null;


  constructor(
    private fb: FormBuilder,
    private _unidadesService: UnidadesService,
    private _utilidadService: UtilidadService,
    private _tecnicosService: TecnicosService,
    private _catalogosService: CatalogosService,
    private _productoresService: ProductoresService,
    private _instrumentosService: InstrumentosService,
    private router: Router,
    private analytics: AnalyticsService
  ) {
    this.formularioBusqueda = this.fb.group({
      iCveEntidadFederativa: [''],
      iCveMunicipio: [''],
      cPrimerApellido: [''],
      cSegundoApellido: [''],
      cNombre: [''],
      cCURP: ['', [Validators.maxLength(18)]],
      // filtros adicionales (cultivo y estatus de asignación)
      iCveCultivoFiltro: [null],
      iCveEstatusAsignacionFiltro: [null]
    });

    this.dataSource = new MatTableDataSource();
    this.fechaActual = new Date();
    this.loading = true;

  }

  async ngOnInit() {
    const rutaActual = this.router.url;



    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    this.PermisosEdicion = this._utilidadService.obtenerPermisoDePagina(rutaActual).bActualizacion;
    await this.loadData().then(() => {
      this.loading = false;
    });
    await this.cargarPeriodos();
    // Cargar catálogo completo de cultivos para el filtro
    await this.cargarCultivosCompletos();
    this.setupFormListeners();
  }

  async cargarCultivosCompletos() {
    try {
      const resp = await lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistemaCompleto());
      this.lista_CultivosCompleto = resp?.value || [];
    } catch (error) {
      console.error('Error al cargar cultivos completos:', error);
      this.lista_CultivosCompleto = [];
    }
  }

  async cargarPeriodos() {
    try {
      // Pedimos también inactivos para permitir ver periodos anteriores en solo consulta
      const resp = await lastValueFrom(this._instrumentosService.ListarInstrumentosProgramacion(undefined, undefined, false));
      const lista: InstrumentoProgramacionListaDTO[] = resp?.value || [];
      this.periodosProgramacion = lista.sort((a,b) => (b.iCveInstrumentoProgramacion - a.iCveInstrumentoProgramacion));
      // Determinar periodo activo global (primer bActivo true)
      const activo = lista.find(x => x.bActivo);
      if (activo) {
        this.activePeriodoProgramacionId = activo.iCveInstrumentoProgramacion;
        // NO auto-seleccionar el periodo: dejar que el usuario elija explícitamente
      }
    } catch (error) {
      console.error('Error al cargar periodos:', error);
    }
  }

  get selectedPeriodoObject(): InstrumentoProgramacionListaDTO | null {
    if (!this.selectedPeriodoProgramacionId) return null;
    const p = this.periodosProgramacion.find(x => x.iCveInstrumentoProgramacion === this.selectedPeriodoProgramacionId) || null;
    // keep cached copy
    this.selectedPeriodoProgramacion = p;
    return p;
  }

  async cargarCategoriasCultivo() {
    try {
      // Si ya tenemos categorías cargadas, evitar nueva llamada
      if (this.lista_CatCategoriaCultivo && this.lista_CatCategoriaCultivo.length > 0) {
        return;
      }
      const categorias = await lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo());
      this.lista_CatCategoriaCultivo = categorias.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar categorías de cultivo', 'error');
      console.error('Error loading crop categories:', error);
    }
  }

  async cargarCultivosPorCategoria(categoriaId?: number) {
    const categoria = categoriaId ?? this.asignacionForm.get('iCveCategoriaCultivo')?.value;
    if (!categoria) {
      this.lista_CatCultivoSistemaFiltrados = [];
      return;
    }

    try {
      // Usar cache si existe
      if (this.cultivosCache[categoria]) {
        this.lista_CatCultivoSistemaFiltrados = this.cultivosCache[categoria];
        this.asignacionForm.get('iCveCultivoSistema')?.reset();
        return;
      }
      const cultivos = await lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistema(categoria));
      const lista = cultivos.value || [];
      this.cultivosCache[categoria] = lista;
      this.lista_CatCultivoSistemaFiltrados = lista;
      this.asignacionForm.get('iCveCultivoSistema')?.reset();
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos', 'error');
      console.error('Error loading crops:', error);
    }
  }

  async loadData() {
    this.loading = true;
    try {
      // Cargar catálogos obligatorios primero. No cargamos la lista de productores
      // automáticamente: el usuario debe seleccionar periodo y cultivo para filtrar.
      await this.cargarEntidadesFederativas();
      if (this.selectedPeriodoProgramacionId) {
        await this.cargarListaProductores();
      } else {
        // Inicializar tabla vacía hasta que el usuario seleccione un periodo
        this.dataSource.data = [];
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar la información', 'error');
      console.error('Error loading data:', error);
    } finally {
      this.loading = false;
    }
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }


  private setupFormListeners(): void {
    this.formularioBusqueda.get('iCveEntidadFederativa')?.valueChanges.subscribe(() => {
      this.cargarMunicipiosPorEstado();
    });
  }

  async cargarEntidadesFederativas() {
    try {
      const entidades = await lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa());
      this.lista_CatEntidadFederativa = entidades.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar entidades federativas', 'error');
      console.error('Error loading states:', error);
    }
  }

  async cargarMunicipiosPorEstado() {
    const estadoId = this.formularioBusqueda.get('iCveEntidadFederativa')?.value;
    if (!estadoId) {
      this.lista_CatMunicipioFiltrados = [];
      return;
    }

    this.loading = true;
    this.formularioBusqueda.get('iCveMunicipio')?.reset();

    try {
      const municipios = await lastValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
      this.lista_CatMunicipioFiltrados = municipios.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.loading = false;
    }
  }

  async cargarListaProductores() {
    this.loading = true;
    // Si no hay periodo seleccionado, no mostrar ningún productor
    if (!this.selectedPeriodoProgramacionId) {
      this.dataSource.data = [];
      this.loading = false;
      return;
    }
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      if (!usuario) {
        throw new Error('No se pudo obtener la información del usuario');
      }

      const filtro: PRONATLeerProductoresXTecnicoXAsignacionDTO = {
        iCveTecnico: usuario.iCveTecnico,
        iCveCicloAsignacion: this.selectedPeriodoProgramacionId ?? undefined,
        iCveEntidadFederativa: this.formularioBusqueda.value.iCveEntidadFederativa ?
          Number(this.formularioBusqueda.value.iCveEntidadFederativa) : undefined,
        iCveMunicipio: this.formularioBusqueda.value.iCveMunicipio ?
          Number(this.formularioBusqueda.value.iCveMunicipio) : undefined,
        cPrimerApellido: this.formularioBusqueda.value.cPrimerApellido,
        cSegundoApellido: this.formularioBusqueda.value.cSegundoApellido,
        cNombre: this.formularioBusqueda.value.cNombre,
        cCURP: this.formularioBusqueda.value.cCURP
      };

      console.log('PRONAT_LeerProductoresXTecnicoXAsignacion payload:', filtro);
      const data = await lastValueFrom(this._tecnicosService.PRONAT_LeerProductoresXTecnicoXAsignacion(filtro));

      // Resultado base
      let lista = (data.status && data.value) ? data.value : [];

      // Aplicar filtros cliente: cultivo del predio del productor y estatus de asignación
      const cultivoFiltro = this.formularioBusqueda.value.iCveCultivoFiltro ?? null;
      const estatusFiltro = this.formularioBusqueda.value.iCveEstatusAsignacionFiltro ?? null;

      if (cultivoFiltro) {
        lista = lista.filter((p: any) => p.iCveCultivoSistemaPredio === Number(cultivoFiltro));
      }
      if (estatusFiltro !== null && estatusFiltro !== undefined) {
        lista = lista.filter((p: any) => Number(p.iCveCatEstatusAsignacion || 0) === Number(estatusFiltro));
      }

      this.dataSource.data = lista;
      // Cachear objeto de periodo seleccionado para leer límites/fechas
      this.selectedPeriodoProgramacion = this.selectedPeriodoObject;
      this.calcularKPIInstrumentos(lista);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar la lista de productores', 'error');
      this.dataSource.data = [];
    } finally {
      this.loading = false;
    }
  }

  async obtenerListado() {
    this.loading = true;
    try {
      await this.cargarListaProductores();
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al obtener el listado', 'error');
      console.error('Error getting list:', error);
    } finally {
      this.loading = false;
    }
  }


  async limpiarFormulario() {
    // Reset search form and municipio list
    this.formularioBusqueda.reset();
    this.lista_CatMunicipioFiltrados = [];
    // Clear selected periodo (both id and cached object)
    this.selectedPeriodoProgramacionId = null;
    this.selectedPeriodoProgramacion = null;
    // Ensure table is cleared when no periodo selected
    await this.cargarListaProductores();
  }

  /**
   * Calcula el KPI de instrumentos no cancelados y genera la lista ordenada por fecha
   */
  calcularKPIInstrumentos(productores: PRONATLeerProductoresXTecnicoXAsignacionDTO[]) {
    // Filtrar productores con asignaciones no canceladas (estatus != 4)
    const asignados = productores.filter(p => 
      p.iCveCatEstatusAsignacion && 
      p.iCveCatEstatusAsignacion !== 0 && 
      p.iCveCatEstatusAsignacion !== 4
    );

    this.totalInstrumentosNoCancelados = asignados.length;

    // Contadores por estatus
    this.contadorInicial = productores.filter(p => p.iCveCatEstatusAsignacion === 1).length;
    this.contadorEnProceso = productores.filter(p => p.iCveCatEstatusAsignacion === 2).length;
    this.contadorConcluido = productores.filter(p => p.iCveCatEstatusAsignacion === 3).length;
    this.contadorCancelado = productores.filter(p => p.iCveCatEstatusAsignacion === 4).length;

    // Agrupar por fecha de asignación
    const agrupadoPorFecha = new Map<string, {fecha: Date, productores: string[]}>();

    asignados.forEach(p => {
      if (p.dtFechaAsignacion) {
        const fecha = new Date(p.dtFechaAsignacion);
        const fechaKey = fecha.toISOString().split('T')[0]; // YYYY-MM-DD
        
        if (!agrupadoPorFecha.has(fechaKey)) {
          agrupadoPorFecha.set(fechaKey, {
            fecha: fecha,
            productores: []
          });
        }
        
        agrupadoPorFecha.get(fechaKey)!.productores.push(
          `${p.cNombreCompleto} (${p.cCURP})`
        );
      }
    });

    // Convertir a array y ordenar por fecha descendente (más reciente primero)
    this.instrumentosAsignadosPorFecha = Array.from(agrupadoPorFecha.values())
      .map(grupo => ({
        fecha: grupo.fecha,
        cantidad: grupo.productores.length,
        productores: grupo.productores
      }))
      .sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
  }

  /**
   * Verifica si el técnico puede asignar más instrumentos (límite de 30 no cancelados)
   */
  puedeSeguirAsignando(): boolean {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = usuario?.iCveRol;
    
    // Administradores y roles especiales (0 y 6) no tienen límite
    if (rolUsuario === 0 || rolUsuario === 6) {
      return true;
    }
    
    // Obtener límite desde la programación seleccionada si existe, sino usar valor por defecto
    const limiteProgramacion = this.selectedPeriodoProgramacion?.iLimiteAsignaciones;
    // Si la programación no define límite (NULL), entonces NO hay límite
    if (limiteProgramacion == null) return true;
    return this.totalInstrumentosNoCancelados < limiteProgramacion;
  }

  /**
   * Obtiene el espacio restante para asignaciones (solo para técnicos)
   */
  getEspacioRestante(): number {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = usuario?.iCveRol;
    
    // Administradores no tienen límite
    if (rolUsuario === 0 || rolUsuario === 6) {
      return 999; // Número alto para indicar "sin límite"
    }
    const limiteProgramacion = this.selectedPeriodoProgramacion?.iLimiteAsignaciones;
    // Si no hay límite definido en la programación, reportar 'sin límite' mediante un valor alto
    if (limiteProgramacion == null) return 999;
    return Math.max(0, limiteProgramacion - this.totalInstrumentosNoCancelados);
  }

  /**
   * Rol del usuario logueado (útil para el template)
   */
  get usuarioRol(): number | null {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    return usuario?.iCveRol ?? null;
  }

  async openAssignmentDialog(row: PRONATLeerProductoresXTecnicoXAsignacionDTO) {
    // Verificar usuario en sesión para poder registrar quién realiza la asignación
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    if (!usuario?.iCveUsuario) {
      await Swal.fire({
        title: 'Sesión inválida',
        text: 'No se encontró el usuario en sesión. Vuelva a iniciar sesión.',
        icon: 'error',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Aceptar'
      });
      return;
    }

    // Si el usuario seleccionó un periodo inactivo, no permitir asignar (solo consulta)
    if (this.selectedPeriodoProgramacionId && this.selectedPeriodoObject && !this.selectedPeriodoObject.bActivo) {
      await Swal.fire({
        title: 'Periodo inactivo',
        text: 'El periodo seleccionado está inactivo; solo puede consultarlo, no asignar.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    // Validar fecha límite de captura (si aplica en la programación seleccionada)
    const fechaLimite = this.selectedPeriodoProgramacion?.dFechaLimiteCaptura ? new Date(this.selectedPeriodoProgramacion.dFechaLimiteCaptura) : null;
    if (fechaLimite && new Date() > fechaLimite) {
      await Swal.fire({
        title: 'Periodo cerrado',
        text: 'La fecha límite de captura para este periodo ya venció. No se pueden realizar nuevas asignaciones.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    // Validar límite de asignaciones para técnicos (usa límite definido en la programación si existe)
    if (!this.puedeSeguirAsignando()) {
      await Swal.fire({
        title: 'Límite de asignaciones alcanzado',
        html: `
          <p>Ha alcanzado el límite de instrumentos no cancelados para este periodo.</p>
          <p>Actualmente tiene: <strong>${this.totalInstrumentosNoCancelados}</strong> instrumentos activos.</p>
          <p class="text-info">Para liberar espacio, puede cancelar instrumentos que ya no requiera.</p>
        `,
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    // Validar que el cultivo del productor sea compatible con el cultivo del periodo.
    // Reglas de compatibilidad Milpa (17 = intercalado Maíz+Frijol):
    //   Periodo MAÍZ  (3)  → acepta productores de Maíz (3) o Milpa (17)
    //   Periodo FRIJOL (4) → acepta productores de Frijol (4) o Milpa (17)
    //   Periodo MILPA (17) → acepta productores de Maíz (3), Frijol (4) o Milpa (17)
    const MAIZ = 3, FRIJOL = 4, MILPA = 17;
    const periodoCultivo = this.selectedPeriodoObject?.iCveCultivoSistema;
    if (periodoCultivo && row.iCveCultivoSistemaPredio) {
      const cultivosAceptadosPorPeriodo: Record<number, number[]> = {
        [MAIZ]:   [MAIZ, MILPA],
        [FRIJOL]: [FRIJOL, MILPA],
        [MILPA]:  [MAIZ, FRIJOL, MILPA],
      };
      const aceptados = cultivosAceptadosPorPeriodo[periodoCultivo] ?? [periodoCultivo];
      const esCompatible = aceptados.includes(row.iCveCultivoSistemaPredio);

      if (!esCompatible) {
        const descPeriodo   = this.selectedPeriodoObject?.cDescCultivoSistema || `Cultivo ${periodoCultivo}`;
        const descProductor = row.cDescCultivoSistemaPredio || row.cCultivoSistemaPredio || `Cultivo ${row.iCveCultivoSistemaPredio}`;
        const cultivosPermitidosDesc = aceptados
          .map(id => this.lista_CultivosCompleto.find(c => c.iCveCultivoSistema === id)?.cDescCultivoSistema || `Cultivo ${id}`)
          .join(', ');
        await Swal.fire({
          title: 'Cultivo no compatible con el periodo',
          html: `
            <p>El productor <strong>${row.cNombreCompleto}</strong> tiene asignado el cultivo:</p>
            <p style="font-size:1.1em; color:#d33;"><strong>${descProductor}</strong></p>
            <p>El periodo seleccionado corresponde al cultivo:</p>
            <p style="font-size:1.1em; color:#3085d6;"><strong>${descPeriodo}</strong></p>
            <p style="margin-top:12px; color:#666;">
              Este periodo acepta productores con cultivo: <strong>${cultivosPermitidosDesc}</strong>.
            </p>
          `,
          icon: 'warning',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Entendido'
        });
        return;
      }
    }

    // Verificar si ya está asignado (estatus 1, 2 o 3)
    if (row.iCveCatEstatusAsignacion && row.iCveCatEstatusAsignacion !== 0 && row.iCveCatEstatusAsignacion !== 4) {
      await Swal.fire({
        title: 'Productor ya asignado',
        text: 'Este productor ya está asignado a captura de instrumento.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    try {
      const respuesta = await firstValueFrom(
        this._productoresService.PRONAT_Leer_VerificarProductor(row.iCveProductor)
      );


      // Verifica respuesta.value si es un objeto, o respuesta si es booleano directo
      const estaVerificado = respuesta.value !== undefined ? respuesta.value : respuesta;

      if (!estaVerificado) {
        await Swal.fire({
          title: 'Productor sin verificar',
          text: 'Se debe verificar los datos del productor primero...',
          icon: 'warning',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Entendido'
        });
        return; // Esto debería detener la ejecución
      }
    } catch (error) {
      await Swal.fire({
        title: 'Error',
        text: 'No se pudo verificar el estado del productor: ' + (error as Error).message,
        icon: 'error',
        confirmButtonColor: '#d33',
        confirmButtonText: 'Entendido'
      });
      return; // Asegúrate de salir también en caso de error
    }

    // Crear formulario para la asignación
    this.asignacionForm = this.fb.group({
      iCveCategoriaCultivo: ['', Validators.required],
      iCveCultivoSistema: ['', Validators.required],
      iIdProductoSubTipo: [null] // ID del subtipo (para miel)
    });

    // Mostrar overlay de carga mientras se obtienen datos necesarios (no await para no bloquear)
    Swal.fire({
      title: 'Preparando asignación',
      html: 'Cargando datos de categoría y cultivo...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Cargar categorías, datos del productor y subtipos si es miel
    let datosproductor: any;
    try {
      // Cargar categorías y datos del productor primero
      await this.cargarCategoriasCultivo();
      datosproductor = await firstValueFrom(this._productoresService.Leer_V_DatosProductor(row.iCveProductor));

      // Hardcodear subtipos para MIEL
      if (datosproductor?.value?.iCveCultivoSistema === 12) {
        this.lista_CatProductoSubTipo = [
          { iIdProductoSubTipo: 1, cDescSubTipo: 'APIS' },
          { iIdProductoSubTipo: 2, cDescSubTipo: 'MELIPONINAS' }
        ];
      } else {
        this.lista_CatProductoSubTipo = [];
      }
    } catch (err) {
      await Swal.close();
      await Swal.fire({
        title: 'Error',
        text: 'No se pudo cargar la información necesaria para asignar: ' + (err as Error).message,
        icon: 'error',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    if (datosproductor.value.iCveCategoriaCultivo && datosproductor.value.iCveCultivoSistema) {
      const categoriaIdPreseleccion = datosproductor.value.iCveCategoriaCultivo;
      const cultivoIdPreseleccion = datosproductor.value.iCveCultivoSistema;

      // Seteamos en el form (aunque el SweetAlert no está enlazado al form, nos sirve para tener contexto)
      this.asignacionForm.get('iCveCategoriaCultivo')?.setValue(categoriaIdPreseleccion);
      // Cargar cultivos usando cache cuando sea posible
      await this.cargarCultivosPorCategoria(categoriaIdPreseleccion);
      this.asignacionForm.get('iCveCultivoSistema')?.setValue(cultivoIdPreseleccion);
      this.asignacionForm.get('iCveCategoriaCultivo')?.disable();
    } else {
      await Swal.close();
      await Swal.fire({
        title: 'Categoría y Cultivo no asignados',
        text: 'No se puede asignar el productor porque no tiene categoría y cultivo asignados.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    // Cerrar el overlay de carga antes de abrir el diálogo de confirmación
    await Swal.close();

    // Tomar las llaves preseleccionadas y las listas ya cargadas para construir el HTML con selección y bloqueo
    const cultivosPermitidos: any[] = []
    const categoriaIdPreseleccion = this.asignacionForm.get('iCveCategoriaCultivo')?.value;
    const cultivoIdPreseleccion = this.asignacionForm.get('iCveCultivoSistema')?.value;
    let cultivoSeleccionado = cultivoIdPreseleccion;

    cultivosPermitidos.push(cultivoIdPreseleccion);

    if (cultivoIdPreseleccion === 17) { // Si es milpa habilitar Maiz y Frijol
      cultivosPermitidos.splice(0, cultivosPermitidos.length);
      cultivosPermitidos.push(3); // Maiz
      cultivosPermitidos.push(4); // Frijol
      cultivoSeleccionado = 3; // Preseleccionar Maiz
    }

    const listaFiltradaCultivos = this.lista_CatCultivoSistemaFiltrados.filter(c => cultivosPermitidos.includes(c.iCveCultivoSistema));

    // Detectar si es MIEL para mostrar campo de subtipo
    const esMiel = cultivoIdPreseleccion === 12;
    const { value: formValues } = await Swal.fire({
      title: 'Asignar Productor',
      width: '600px',
      html:
        `<div style="text-align: left; padding: 0 20px;">
          <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px;">
            <p style="margin: 5px 0;"><strong>Productor:</strong> ${row.cNombreCompleto}</p>
            <p style="margin: 5px 0;"><strong>CURP:</strong> ${row.cCURP}</p>
          </div>
          <form id="asignacionForm" style="text-align: left;">
            <div class="form-group" style="margin-bottom: 20px;">
              <label for="iCveCategoriaCultivo" style="display: block; font-weight: 600; margin-bottom: 8px; color: #495057;">Categoría Cultivo</label>
              <select id="iCveCategoriaCultivo" class="swal2-input" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;" required disabled>
                ${this.lista_CatCategoriaCultivo.map(c => `<option value="${c.iCveCategoriaCultivo}" ${c.iCveCategoriaCultivo === categoriaIdPreseleccion ? 'selected' : ''}>${c.cDescCategoriaCultivo}</option>`).join('')}
              </select>
            </div>

            
            <div class="form-group" style="margin-bottom: 20px;">
              <label for="iCveCultivoSistema" style="display: block; font-weight: 600; margin-bottom: 8px; color: #495057;">Cultivo Sistema</label>
              <select id="iCveCultivoSistema" class="swal2-input" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;" required >
                ${listaFiltradaCultivos && listaFiltradaCultivos.length > 0
          ? listaFiltradaCultivos.map(c => `<option value="${c.iCveCultivoSistema}" ${c.iCveCultivoSistema === cultivoSeleccionado ? 'selected' : ''}>${c.cDescCultivoSistema}</option>`).join('')
          : '<option value="">Sin cultivos disponibles</option>'}
              </select>
            </div>
            ${esMiel ? `
            <div class="form-group" style="margin-bottom: 20px;">
              <label for="iIdProductoSubTipo" style="display: block; font-weight: 600; margin-bottom: 8px; color: #495057;">
                Subtipo de Miel <span style="color: #dc3545;">*</span>
              </label>
              <select id="iIdProductoSubTipo" class="swal2-input" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;" required>
                <option value="">-- Seleccione subtipo --</option>
                ${this.lista_CatProductoSubTipo.map(st => `<option value="${st.iIdProductoSubTipo}">${st.cDescSubTipo}</option>`).join('')}
              </select>
              <small style="color: #6c757d; font-size: 0.875rem; display: block; margin-top: 5px;">Debe especificar el tipo de abeja</small>
            </div>
            ` : ''}
          </form>
        </div>`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Asignar',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'swal-wide-popup',
        htmlContainer: 'swal-html-left'
      },
      preConfirm: () => {
        const categoria = (document.getElementById('iCveCategoriaCultivo') as HTMLSelectElement)?.value;
        const cultivo = (document.getElementById('iCveCultivoSistema') as HTMLSelectElement)?.value;
        const subtipoId = esMiel ? (document.getElementById('iIdProductoSubTipo') as HTMLSelectElement)?.value : null;

        if (!categoria || !cultivo) {
          Swal.showValidationMessage('Por favor seleccione categoría y cultivo');
          return false;
        }

        if (esMiel && !subtipoId) {
          Swal.showValidationMessage('Debe seleccionar el subtipo de miel (APIS o MELIPONINOS)');
          return false;
        }

        return {
          iCveCategoriaCultivo: categoria,
          iCveCultivoSistema: cultivo,
          iIdProductoSubTipo: subtipoId ? +subtipoId : null
        };
      },
      didOpen: () => {
        // Asegurar que ambos selects queden deshabilitados y con la selección correcta
        const categoriaSelect = document.getElementById('iCveCategoriaCultivo') as HTMLSelectElement | null;
        const cultivoSelect = document.getElementById('iCveCultivoSistema') as HTMLSelectElement | null;

        if (categoriaSelect) {
          categoriaSelect.value = String(categoriaIdPreseleccion ?? '');
          categoriaSelect.disabled = true;
        }
        if (cultivoSelect) {
          cultivoSelect.value = String(cultivoSeleccionado ?? '');
          if (cultivoIdPreseleccion === 17)
            cultivoSelect.disabled = false;
          else
            cultivoSelect.disabled = true;
        }
        // El subtipo queda habilitado para selección manual
      }
    });

    if (formValues) {
      try {
        // Crear objeto de asignación con los datos del productor y los cultivos seleccionados
        const asignacionData = {
          iCveProductor: row.iCveProductor,
          iCveTecnico: this._utilidadService.obtenerSesionUsuarioStorage()?.iCveTecnico,
          iCveCategoriaCultivo: +formValues.iCveCategoriaCultivo,
          iCveCultivoSistema: +formValues.iCveCultivoSistema,
          iCveCicloAsignacion: this.selectedPeriodoProgramacionId ?? undefined,
          // Registrar el usuario que realiza la asignación (requerido por el backend)
          iCveUsuarioRegistro: usuario.iCveUsuario,
          // Agregar ID de subtipo si es miel
          iIdProductoSubTipo: formValues.iIdProductoSubTipo || null
        };
        // Payload preparado para asignación (no se loguea en consola en producción)
        const response = await firstValueFrom(this._productoresService.PRONAT_AsignarProductorInstrumento(asignacionData));

        if (!response.value) {
          throw new Error(response.msg || 'Error en la asignación');
        }

        // Actualizar UI
        row.iCveCatEstatusAsignacion = 1; // Inicial
        row.cAsignadoEnCiclo = 'Inicial';

        await Swal.fire({
          title: '¡Asignación exitosa!',
          text: `El productor ${row.cNombreCompleto} ha sido asignado correctamente.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Aceptar'
        });

        this.cargarListaProductores();
      } catch (error) {
        await Swal.fire({
          title: 'Error',
          text: error.message || 'No se pudo completar la asignación',
          icon: 'error',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Aceptar'
        });
      }
    }
  }

  /**
   * Muestra SweetAlert cuando el técnico no puede asignar por límite alcanzado
   */
  async mostrarAlertaLimite() {
    await Swal.fire({
      title: 'Límite de asignaciones alcanzado',
      html: `
        <p>Has alcanzado el número máximo de instrumentos activos para este periodo.</p>
        <p>Activos: <strong>${this.totalInstrumentosNoCancelados}</strong>
        ${this.selectedPeriodoProgramacion?.iLimiteAsignaciones != null ? ` / Límite: <strong>${this.selectedPeriodoProgramacion.iLimiteAsignaciones}</strong>` : ''}</p>
        <p class="text-info">Para liberar espacio, puedes cancelar instrumentos que ya no requieras.</p>
      `,
      icon: 'warning',
      confirmButtonColor: '#3085d6',
      confirmButtonText: 'Entendido'
    });
  }

  /**
   * ✅ Cancela una asignación (cambia estatus a 4 - Cancelado)
   * NO valida si tiene datos, solo cambia el estatus
   */
  async cancelAssignment(row: PRONATLeerProductoresXTecnicoXAsignacionDTO): Promise<void> {
    const datosUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = datosUsuario?.iCveRol;
    
    // Verificar si ya está cancelado (estatus 4)
    if (row.iCveCatEstatusAsignacion === 4) {
      await Swal.fire({
        title: 'Asignación cancelada',
        text: 'Esta asignación ya está cancelada. No se puede cancelar nuevamente.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido',
      });
      return;
    }
    
    // Verificar si no está asignado
    if (!row.iCveCatEstatusAsignacion || row.iCveCatEstatusAsignacion === 0) {
      await Swal.fire({
        title: 'Productor NO asignado',
        text: 'Este productor debe estar asignado para poder realizar esta acción.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido',
      });
      return;
    }

    // Mostrar diálogo de confirmación
    const result = await Swal.fire({
      title: 'Confirmar cancelación',
      html: `
        <p>¿Está seguro que desea <strong>CANCELAR</strong> la asignación al productor:</p>
        <p><b>${row.cNombreCompleto} : ${row.cCURP}</b>?</p>
        <p class="text-warning"><small>El estatus cambiará a "Cancelado" pero los datos se mantendrán.</small></p>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar asignación',
      cancelButtonText: 'No cancelar',
      reverseButtons: true,
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        try {
          const requestData = {
            ...row,
            iCveRolUsuario: rolUsuario,
            iCveUsuarioUltimaActualizacion: datosUsuario.iCveUsuario
          };
          
          const response = await firstValueFrom(
            this._productoresService.PRONAT_QuitarAsignacionProductorInstrumento(requestData)
          );

          if (!response.status) {
            throw new Error(response.msg || 'Error al cancelar la asignación');
          }

          return response;
        } catch (error: any) {
          Swal.showValidationMessage(
            `Error: ${error.error?.mensaje || error.mensaje || 'No se pudo completar la cancelación'}`
          );
          return false;
        }
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });

    if (result.isConfirmed) {
      row.iCveCatEstatusAsignacion = 4;
      row.cAsignadoEnCiclo = 'Cancelado';

      await Swal.fire({
        title: '¡Cancelación exitosa!',
        text: `La asignación del productor ${row.cNombre} ha sido cancelada correctamente.`,
        icon: 'success',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Aceptar',
      });

      this.refreshData();
    }
  }

  /**
   * ✅ Elimina físicamente una asignación (solo si NO tiene datos)
   * Hace validación de datos antes de permitir la eliminación
   */
  async deleteAssignment(row: PRONATLeerProductoresXTecnicoXAsignacionDTO): Promise<void> {
    const datosUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = datosUsuario?.iCveRol;
    
    // Validar que tenga el ID de asignación
    if (!row.iCveInstrumentoAsignacion) {
      this._utilidadService.mostrarAlerta('No se encontró el ID de la asignación.', 'error');
      return;
    }

    // Mostrar diálogo de confirmación
    const result = await Swal.fire({
      title: '⚠️ Confirmar ELIMINACIÓN FÍSICA',
      html: `
        <p>¿Está seguro que desea <strong style="color: red;">ELIMINAR FÍSICAMENTE</strong> la asignación al productor:</p>
        <p><b>${row.cNombreCompleto} : ${row.cCURP}</b>?</p>
        <p class="text-danger"><strong>ADVERTENCIA:</strong> Esta acción es IRREVERSIBLE.</p>
        <p class="text-info"><small>Solo se puede eliminar si NO tiene datos registrados en instrumentos.</small></p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, ELIMINAR físicamente',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        try {
          const deleteDTO = {
            iCveInstrumentoAsignacion: row.iCveInstrumentoAsignacion,
            iCveUsuarioEjecuta: datosUsuario.iCveUsuario,
            iCveRolUsuario: rolUsuario
          };

          const response = await firstValueFrom(
            this._productoresService.PRONAT_EliminarFisicoAsignacionInstrumento(deleteDTO)
          );

          if (!response.status) {
            throw new Error(response.msg || 'Error al eliminar la asignación');
          }

          return response;
        } catch (error: any) {
          Swal.showValidationMessage(
            `Error: ${error.error?.mensaje || error.mensaje || 'No se pudo completar la eliminación'}`
          );
          return false;
        }
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });

    if (result.isConfirmed) {
      await Swal.fire({
        title: '¡Eliminación exitosa!',
        text: `La asignación del productor ${row.cNombre} ha sido eliminada físicamente.`,
        icon: 'success',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Aceptar',
      });

      this.refreshData();
    }
  }




  refreshData(): void {
    this.cargarListaProductores();
  }

  soloLetrasNumeros(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    if (!(charCode >= 48 && charCode <= 57) && // numeric (0-9)
      !(charCode >= 65 && charCode <= 90) && // uppercase A-Z
      !(charCode >= 97 && charCode <= 122)) { // lowercase a-z
      event.preventDefault();
    }
  }

  resetearFiltros() {
    this.formularioBusqueda.reset({
      iCveEntidadFederativa: '',
      iCveMunicipio: '',
      cNombre: '',
      cPrimerApellido: '',
      cSegundoApellido: '',
      cCURP: ''
    });
    this.lista_CatMunicipioFiltrados = [];
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.obtenerListado();
  }

  exportarCSV(): void {
    if (!this.dataSource || this.dataSource.data.length === 0) {
      this._utilidadService.mostrarAlerta('No hay datos para exportar', 'info');
      return;
    }

    try {
      const datos = this.dataSource.filteredData.length > 0 ?
        this.dataSource.filteredData :
        this.dataSource.data;

      const columnas = [
        { header: 'ID Productor', key: 'iCveProductor' },
        { header: 'CURP', key: 'cCURP' },
        { header: 'Primer Apellido', key: 'cPrimerApellido' },
        { header: 'Segundo Apellido', key: 'cSegundoApellido' },
        { header: 'Nombre', key: 'cNombre' },
        { header: 'Municipio', key: 'cDescMunicipio' },
        { header: 'Estado', key: 'cDescEntidadFederativa' },
        { header: 'Localidad/Comunidad', key: 'cLocalidad_Comunidad' },
        { header: 'Asignación', key: 'cAsignadoEnCiclo' },
        { header: 'Estatus', key: 'cDescEstatusAsignacion' }
      ];

      let csvContent = columnas.map(c => c.header).join(',') + '\n';

      datos.forEach((item: any) => {
        const row = columnas.map(col => {
          let value = item[col.key] ?? '';
          if (typeof value === 'string') {
            value = `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        });
        csvContent += row.join(',') + '\n';
      });

      // Agregar BOM (Byte Order Mark) para UTF-8
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `productores_${new Date().toISOString().slice(0, 10)}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this._utilidadService.mostrarAlerta('Archivo CSV exportado correctamente', 'success');
    } catch (error) {
      console.error('Error al exportar CSV:', error);
      this._utilidadService.mostrarAlerta('Error al exportar CSV', 'error');
    }
  }

  /**
   * ✅ Verifica si el usuario puede reactivar asignaciones (solo rol 0 y 6)
   */
  puedeReactivar(): boolean {
    const datosUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = datosUsuario?.iCveRol;
    return rolUsuario === 0 || rolUsuario === 6;
  }

  /**
   * ✅ Retorna la clase CSS del badge según el estatus de asignación
   */
  getStatusBadgeClass(estatus?: number): string {
    switch(estatus) {
      case 1: return 'badge bg-secondary';      // Inicial - Gris
      case 2: return 'badge bg-warning';        // En Proceso - Amarillo
      case 3: return 'badge bg-success';        // Concluido - Verde
      case 4: return 'badge bg-danger';         // Cancelado - Rojo
      default: return 'badge bg-light text-dark';
    }
  }

  /**
   * ✅ Verifica si es administrador (rol 0 o 6)
   */
  esAdmin(): boolean {
    const datosUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = datosUsuario?.iCveRol;
    return rolUsuario === 0 || rolUsuario === 6;
  }

  /**
   * ✅ Reactiva una asignación cancelada (solo rol 0 y 6)
   */
  async reactivarAsignacion(row: PRONATLeerProductoresXTecnicoXAsignacionDTO): Promise<void> {
    const datosUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = datosUsuario?.iCveRol;

    // Validar permisos
    if (rolUsuario !== 0 && rolUsuario !== 6) {
      this._utilidadService.mostrarAlerta(
        'No tiene permisos para reactivar asignaciones. Solo roles 0 y 6 pueden realizar esta acción.',
        'error'
      );
      return;
    }

    // Validar que tenga el ID de asignación
    if (!row.iCveInstrumentoAsignacion) {
      this._utilidadService.mostrarAlerta(
        'No se encontró el ID de la asignación.',
        'error'
      );
      return;
    }

    const confirmacion = await Swal.fire({
      title: '¿Reactivar asignación?',
      html: `
        <p>¿Está seguro que desea reactivar la asignación del productor:</p>
        <strong>${row.cNombre} ${row.cPrimerApellido} ${row.cSegundoApellido || ''}</strong>?
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, reactivar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmacion.isConfirmed) {
      try {
        const reactivarDTO = {
          iCveInstrumentoAsignacion: row.iCveInstrumentoAsignacion,
          iCveUsuarioUltimaActualizacion: datosUsuario.iCveUsuario,
          iCveRolUsuario: rolUsuario
        };

        const response = await firstValueFrom(
          this._productoresService.PRONAT_ReactivarAsignacionInstrumento(reactivarDTO)
        );

        if (response.status) {
          this._utilidadService.mostrarAlerta(
            'Asignación reactivada exitosamente',
            'success'
          );
          await this.loadData();
        } else {
          this._utilidadService.mostrarAlerta(
            response.msg || 'Error al reactivar la asignación',
            'error'
          );
        }
      } catch (error: any) {
        console.error('Error al reactivar asignación:', error);
        this._utilidadService.mostrarAlerta(
          error.error?.mensaje || 'Error al reactivar la asignación',
          'error'
        );
      }
    }
  }

  /**
   * ✅ Muestra mensaje de funcionalidad en desarrollo
   */
  async mostrarMensajeEnDesarrollo(): Promise<void> {
    await Swal.fire({
      title: 'Funcionalidad en desarrollo',
      html: `
        <p>Esta funcionalidad está actualmente <strong>en desarrollo</strong>.</p>
        <p class="text-info">Estará disponible en una próxima versión.</p>
      `,
      icon: 'info',
      confirmButtonColor: '#3085d6',
      confirmButtonText: 'Entendido'
    });
  }

  /**
   * Mapear nombres de cultivos a sus iconos correspondientes
   */
  getCultivoIcon(cultivo: string | null): string {
    if (!cultivo) {
      return 'assets/icons/cultivos/default.svg';
    }

    const cultivoLower = cultivo.toLowerCase().trim();
    const iconMap: { [key: string]: string } = {
      'maíz': 'maiz.svg',
      'maiz': 'maiz.svg',
      'frijol': 'frijol.svg',
      'miel': 'miel.svg',
      'leche': 'leche.svg',
      'milpa': 'milpa.svg',
      'café': 'cafe.svg',
      'cafe': 'cafe.svg',
      'cacao': 'cacao.svg',
      'jamaica': 'jamaica.svg',
      'piña': 'pina.svg',
      'pina': 'pina.svg',
      'amaranto': 'amaranto.svg',
      'chía': 'chia.svg',
      'chia': 'chia.svg',
      'chile': 'chile.svg',
      'jitomate': 'jitomate.svg',
      'aguacate': 'aguacate.svg',
      'nopal': 'nopal.svg',
      'trigo': 'trigo.svg',
      'arroz': 'arroz.svg',
      'sorgo': 'sorgo.svg',
      'ajonjolí': 'ajonjoli.svg',
      'ajonjoli': 'ajonjoli.svg',
      'cártamo': 'cartamo.svg',
      'cartamo': 'cartamo.svg'
    };

    const iconFile = iconMap[cultivoLower] || 'default.svg';
    return `assets/icons/cultivos/${iconFile}`;
  }

  /**
   * Retorna el nombre del mes dado su número (1-12)
   */
  getNombreMes(mes: number): string {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return meses[mes - 1] || '';
  }

}