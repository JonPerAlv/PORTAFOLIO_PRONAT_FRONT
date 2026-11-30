import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { lastValueFrom, Subject, Subscription, takeUntil, debounceTime } from 'rxjs';
import { CambioPRONATTecnicoDTO } from 'src/app/Interfaces/cambio-pronat-tecnico-dto';
import { PRONATLeerProductoresXTecnicoXAsignacionDTO } from 'src/app/Interfaces/pronat-leer-productores-xtecnico-xasignacion-dto';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';
import { VDatosTecnicoConteosDTO } from 'src/app/Interfaces/v-datos-tecnico-conteos-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { MigracionesService } from 'src/app/Services/migraciones.service';
import Swal from 'sweetalert2';
import { MatDialog } from '@angular/material/dialog';
import { ListaDialogComponent } from './lista-dialog.component';

@Component({
    selector: 'app-pronat-lista-tecnicos',
    templateUrl: './pronat-lista-tecnicos.component.html',
    styleUrls: ['./pronat-lista-tecnicos.component.css'],
    standalone: false,
    changeDetection: ChangeDetectionStrategy.Default
})
export class PRONATListaTecnicosComponent implements OnInit, AfterViewInit, OnDestroy {


  displayedColumns: string[] = []

  dataSource = new MatTableDataSource<VDatosTecnicoConteosDTO>();
  totalRecords = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25];
  isLoading = false;

  // Filtros
  filtroEstado: string = '';
  filtroEstatus: number | null = null
  filtroCargo: string = '';
  filtroValidado: boolean | null = null;

  // Agrega estas propiedades para los nuevos filtros
  filtroCategoria: string = '';
  filtroCultivo: string = '';
  filtroNombre: string = '';

  // Estado de la UI de filtros
  filtrosExpanded = true;
  filtrosActivos = 0;

  // Estadísticas
  stats: {
    totalTecnicos: number,
    activos: number,
    inactivos: number,
    validados: number,
    noValidados: number
  } = {
      totalTecnicos: 0,
      activos: 0,
      inactivos: 0,
      validados: 0,
      noValidados: 0
    };

  @ViewChild(MatPaginator) paginator: MatPaginator;
  estados: string[] = [];
  cargos: string[] = [];
  categorias: string[] = [];
  cultivos: string[] = [];
  datosOriginales: VDatosTecnicoConteosDTO[] = [];
  usuario: any;

  private destroy$ = new Subject<void>();
  private sessionSubscription: Subscription;
  private nombreFilterSubject = new Subject<string>();

  constructor(
    private _tecnicosService: TecnicosService,
    private _ecasService: ECASService,
    private _migracionesService: MigracionesService,
    private utilidadService: UtilidadService,
    private analytics: AnalyticsService, private router: Router,
    private dialog: MatDialog // <--- agrega esto
  ) {
    this.usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    this.sessionSubscription = this.utilidadService.getNotificationObservable()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onSessionChange();
      });
  }

  ngOnInit(): void {
    //this.analytics.trackPageView('/pages/PRONAT_ListaTecnicos', 'PRONAT - PRONAT_ListaTecnicos');

    // Configurar debouncing para el filtro de nombre (300ms)
    this.nombreFilterSubject
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300)
      )
      .subscribe(() => this.aplicarFiltros());

    this.loadTecnicos();

    let usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    this.analytics.trackEvent('[Lista Tecnicos] entra rol: ' + usuario.iCveRol, 'acceso', 'Lista Tecnicos');
    if (usuario.iCveRol === 0 || usuario.iCveRol === 6) {
      this.displayedColumns = [
        'verDetalleTecnico',
        'cNombreCompleto',
        'cDescEntidadFederativa',
        'cDescMunicipio',
        'cDescCargoTecnico',
        'cDescCategoriaCultivo',
        'cDescCultivoSistema',
        'iCveConteoECA',
        'verECA',
        'iCveConteoProductores',
        'verProductores',
        'iCveConteoInstrumentos',
        'cDescEstatusOperacion',
        'bValidado',

        'baja',
        'reincorporar',
        'reasignar',
        'validar', 'edit'
      ];
    }
    else if (usuario.iCveRol === 2 || usuario.iCveRol === 7) {
      this.displayedColumns = [
        'verDetalleTecnico',
        'cNombreCompleto',
        'cDescEntidadFederativa',
        'cDescMunicipio',
        'cDescCargoTecnico',
        'cDescCategoriaCultivo',
        'cDescCultivoSistema',
        'iCveConteoECA',
        'verECA',
        'iCveConteoProductores',
        'verProductores',
        'iCveConteoInstrumentos',
        'cDescEstatusOperacion',
        'bValidado',
        'reasignar',
        'validar'
      ];
    }
    else {
      this.displayedColumns = [
        'verDetalleTecnico',
        'cNombreCompleto',
        'cDescEntidadFederativa',
        'cDescMunicipio',
        'cDescCargoTecnico',
        'cDescCategoriaCultivo',
        'cDescCultivoSistema',
        'iCveConteoECA',
        'verECA',
        'iCveConteoProductores',
        'verProductores',
        'iCveConteoInstrumentos',
        'cDescEstatusOperacion',
        'bValidado',

      ];
    }

    let permisosEdicion=this.utilidadService.getPermisoPaginaActual()
    console.log(permisosEdicion.bActualizacion)
  }
  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.sessionSubscription) {
      this.sessionSubscription.unsubscribe();
    }
  }

  private onSessionChange(): void {
    // Limpiar datos cuando se cierra sesión
    this.usuario = null;
    this.dataSource.data = [];
    this.datosOriginales = [];
    this.estados = [];
    this.cargos = [];
    this.categorias = [];
    this.cultivos = [];
    this.totalRecords = 0;
    this.stats = {
      totalTecnicos: 0,
      activos: 0,
      inactivos: 0,
      validados: 0,
      noValidados: 0
    };
    this.filtroEstado = '';
    this.filtroEstatus = null;
    this.filtroCargo = '';
    this.filtroValidado = null;
    this.filtroCategoria = '';
    this.filtroCultivo = '';
    this.filtroNombre = '';
    
    // Recargar datos del nuevo usuario si existe
    const nuevoUsuario = this.utilidadService.obtenerSesionUsuarioStorage();
    if (nuevoUsuario) {
      this.usuario = nuevoUsuario;
      this.loadTecnicos();
    }
  }

  async loadTecnicos(): Promise<void> {
    this.isLoading = true;
    
    try {
      const filtro: PRONATTecnicoDTO = {
        iCveEntidadFederativa: this.usuario.iCveEntidadFederativa
      };

      const response = await lastValueFrom(
        this._tecnicosService.PRONAT_Leer_Lista_V_DatosTecnico_Conteos(filtro)
      );

      if (response.status && response.value) {
        // Filtrar por rol de forma más eficiente
        let data = response.value;
        const rolCultivoMap: Record<number, number> = { 9: 11, 10: 12, 11: 21 };
        const cultivoFiltro = rolCultivoMap[this.usuario.iCveRol];
        
        if (cultivoFiltro) {
          data = data.filter(t => t.iCveCultivoSistema === cultivoFiltro);
        }

        // Asignar datos de una sola vez
        this.datosOriginales = data;
        this.dataSource.data = data; // No crear copia innecesaria
        this.totalRecords = data.length;

        // Procesar todo en paralelo de forma más eficiente
        this.procesarDatosOptimizado(data);
      }
    } catch (error) {
      console.error('Error al cargar técnicos:', error);
      this.utilidadService.mostrarAlerta('Error al cargar la lista de técnicos', 'error');
    } finally {
      this.isLoading = false;
    }
  }

  // Método optimizado que procesa todos los datos de una sola pasada
  private procesarDatosOptimizado(tecnicos: VDatosTecnicoConteosDTO[]): void {
    const estadosSet = new Set<string>();
    const cargosSet = new Set<string>();
    const categoriasSet = new Set<string>();
    const cultivosSet = new Set<string>();
    
    let activos = 0;
    let inactivos = 0;
    let validados = 0;

    // Una sola iteración para extraer todo
    tecnicos.forEach(t => {
      // Estados, cargos, categorías y cultivos
      if (t.cDescEntidadFederativa) estadosSet.add(t.cDescEntidadFederativa.trim());
      if (t.cDescCargoTecnico) cargosSet.add(t.cDescCargoTecnico.trim());
      if (t.cDescCategoriaCultivo) categoriasSet.add(t.cDescCategoriaCultivo.trim());
      if (t.cDescCultivoSistema) cultivosSet.add(t.cDescCultivoSistema.trim());
      
      // Estadísticas
      if (t.iCveEstatusOperacion === 7) activos++;
      else if (t.iCveEstatusOperacion === 8) inactivos++;
      if (t.bValidado) validados++;
    });

    // Asignar resultados
    this.estados = Array.from(estadosSet).sort();
    this.cargos = Array.from(cargosSet).sort();
    this.categorias = Array.from(categoriasSet).sort();
    this.cultivos = Array.from(cultivosSet).sort();
    
    this.stats = {
      totalTecnicos: tecnicos.length,
      activos,
      inactivos,
      validados,
      noValidados: tecnicos.length - validados
    };
  }

  calcularEstadisticas(tecnicos: VDatosTecnicoConteosDTO[]): void {
    this.stats = {
      totalTecnicos: tecnicos.length,
      activos: tecnicos.filter(t => t.iCveEstatusOperacion === 7).length,
      inactivos: tecnicos.filter(t => t.iCveEstatusOperacion === 8).length,
      validados: tecnicos.filter(t => t.bValidado).length,
      noValidados: tecnicos.filter(t => !t.bValidado).length
    };
  }

  onPaginateChange(event): void {
    this.pageSize = event.pageSize;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  exportarCSV(): void {
    const BOM = "\uFEFF";
    const headers = [
      'Nombre',
      'Primer Apellido',
      'Segundo Apellido',
      'CURP',
      'Entidad Federativa',
      'Municipio',
      'Cargo',
      'Conteo ECA',
      'Conteo Productores',
      'Instrumentos Activos',
      'Estatus',
      'Validado',
      'Usuario',
      'Fecha Ultima Actualización'
    ];

    const rows = this.dataSource.filteredData.map(tecnico => [
      `"${tecnico.cNombre}"`,
      `"${tecnico.cPrimerApellido || ''}"`,
      `"${tecnico.cSegundoApellido || ''}"`,
      `"${tecnico.cCURP}"`,
      `"${tecnico.cDescEntidadFederativa}"`,
      `"${tecnico.cDescMunicipio}"`,
      `"${tecnico.cDescCargoTecnico}"`,
      tecnico.iCveConteoECA,
      tecnico.iCveConteoProductores,
      tecnico.iCveConteoInstrumentos || 0,
      `"${tecnico.cDescEstatusOperacion}"`,
      tecnico.bValidado ? 'Sí' : 'No',
      tecnico.cUsuario,
      `"${this.utilidadService.ObtenerFechaFormateada(tecnico.dFechaUltimaActualizacion) || ''}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `tecnicos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  reasignarProductores(tecnico: VDatosTecnicoConteosDTO): void {
    Swal.fire({
      title: 'Reasignar Productores',
      html: `Reasignar los <strong>${tecnico.iCveConteoProductores}</strong> productores del técnico <strong>${tecnico.cNombre} ${tecnico.cPrimerApellido}</strong>`,
      input: 'text',
      inputPlaceholder: 'CURP del nuevo técnico',
      showCancelButton: true,
      confirmButtonText: 'Reasignar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) {
          return 'Debe ingresar la CURP del técnico';
        }
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const curpNuevoTecnico = result.value;
        this.ejecutarReasignacion(tecnico, curpNuevoTecnico);
      }
    });
  }

  ejecutarReasignacion(tecnico: VDatosTecnicoConteosDTO, curpNuevoTecnico: string): void {
    Swal.fire({
      title: 'Procesando reasignación',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const cambioTecnico: CambioPRONATTecnicoDTO = {
      tecnicoOrigen: { iCveTecnico: tecnico.iCveTecnico, cCURP: tecnico.cCURP },
      tecnicodestino: { cCURP: curpNuevoTecnico },
      iCveUsuarioRegistro: this.usuario.iCveUsuario
    };

    this._tecnicosService.PRONAT_ReasignarProductores(cambioTecnico).subscribe({
      next: (response) => {
        Swal.close();
        if (response.status) {
          Swal.fire({
            title: 'Éxito',
            html: `Se han reasignado <strong>${tecnico.iCveConteoProductores}</strong> productores al técnico con CURP <strong>${curpNuevoTecnico}</strong>.`,
            icon: 'success'
          }).then(() => {
            this.loadTecnicos();
          });
        } else {
          Swal.fire('Error', response.msg || 'Error al reasignar productores', 'error');
        }
      },
      error: (error) => {
        Swal.close();
        console.error('Error al reasignar:', error);
        Swal.fire('Error', (error?.error?.msg) || (error?.error?.message) || error?.message || 'Ocurrió un error al reasignar los productores', 'error');
      }
    });
  }

  ReincorporarTecnico(item: VDatosTecnicoConteosDTO) {

    Swal.fire({
      title: 'Procesando reincorporación',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this._tecnicosService.PRONAT_ReincorporarTecnico(item).subscribe({
      next: (response) => {
        Swal.close();
        if (response.status) {
          Swal.fire({
            title: 'Éxito',
            html: `El técnico <strong>${item.cNombre} ${item.cPrimerApellido}</strong> ha sido reincorporado.`,
            icon: 'success'
          }).then(() => {
            this.loadTecnicos();
          });
        } else {
          Swal.fire('Error', response.msg || 'Error al reincorporar al técnico', 'error');
        }
      },
      error: (error) => {
        Swal.close();
        console.error('Error al reincorporar:', error);
        Swal.fire('Error', 'Ocurrió un error al reincorporar al técnico', 'error');
      }
    });
  }

  ValidarTecnico(item: VDatosTecnicoConteosDTO): void {

    let usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    Swal.fire({
      title: '¿Deseas validar al técnico?',
      html: `Se validará al técnico <strong>${item.cCURP}</strong>.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, validar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Validando técnico',
          html: 'Por favor espere...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });
        item.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
        this._tecnicosService.PRONAT_ValidarTecnico(item).subscribe({
          next: (response) => {
            Swal.close();
            if (response.status) {
              Swal.fire({
                title: 'Éxito',
                html: `El técnico <strong>${item.cCURP}</strong> ha sido validado correctamente.`,
                icon: 'success'
              }).then(() => {
                this.loadTecnicos();
              });
            } else {
              Swal.fire('Error', response.msg || 'Error al validar al técnico', 'error');
            }
          },
          error: (error) => {
            Swal.close();
            console.error('Error al validar técnico:', error);
            Swal.fire('Error', 'Ocurrió un error al validar al técnico', 'error');
          }
        });
      }
    });
  }

  async confirmarBaja(tecnico: VDatosTecnicoConteosDTO): Promise<void> {
    // PASO 1: Validar si el técnico puede darse de baja
    Swal.fire({
      title: 'Validando asignaciones',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const validacionResponse = await lastValueFrom(
        this._migracionesService.ValidarBajaTecnico(tecnico.iCveTecnico)
      );

      Swal.close();

      if (!validacionResponse || !validacionResponse.status) {
        Swal.fire('Error', validacionResponse?.msg || 'Error al validar técnico', 'error');
        return;
      }

      const validacion = Array.isArray(validacionResponse.value) ? validacionResponse.value[0] : validacionResponse.value;

      // PASO 2: Si tiene asignaciones, bloquear y ofrecer migración
      if (!validacion.PuedeDarseDeBaja) {
        const detalleAsignaciones = `
          <div style="text-align: left; padding: 10px;">
            <p><strong>El técnico tiene asignaciones activas:</strong></p>
            <ul style="margin: 10px 0;">
              <li><strong>${validacion.TotalProductores}</strong> productor(es) activo(s)</li>
              <li><strong>${validacion.TotalECAs}</strong> ECA(s) activa(s)</li>
            </ul>
            ${validacion.ProductoresSinECA > 0 ? 
              `<p style="color: #ff9800; margin-top: 10px;">
                <i class="material-icons" style="vertical-align: middle; font-size: 18px;">warning</i> 
                <strong>${validacion.ProductoresSinECA}</strong> productor(es) sin ECA asignada (pendiente de asignación)
              </p>` : ''}
            <p style="margin-top: 15px; border-top: 1px solid #ddd; padding-top: 10px;">
              <strong>Debe migrar todas las asignaciones</strong> a otro técnico antes de dar de baja.
            </p>
          </div>
        `;

        const decision = await Swal.fire({
          title: `${tecnico.cNombre} ${tecnico.cPrimerApellido}`,
          html: detalleAsignaciones,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: '<i class="material-icons">swap_horiz</i> Ir a Migración',
          cancelButtonText: 'Cancelar',
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#6c757d'
        });

        if (decision.isConfirmed) {
          // Redirigir a la pantalla de migraciones o diagnóstico
          this.router.navigate(['/pages/PRONAT_AdminDiagnosticador'], {
            queryParams: { tecnico: tecnico.iCveTecnico }
          });
        }
        return;
      }

      // PASO 3: Si NO tiene asignaciones, permitir baja directa
      const confirmacion = await Swal.fire({
        title: 'Confirmar Baja',
        html: `¿Está seguro que desea dar de baja al técnico <strong>${tecnico.cNombre} ${tecnico.cPrimerApellido}</strong>?<br><br>
              <span style="color: green;"><i class="material-icons" style="vertical-align: middle;">check_circle</i> 
              El técnico no tiene asignaciones activas</span>`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, dar de baja',
        cancelButtonText: 'Cancelar'
      });

      if (confirmacion.isConfirmed) {
        this.EjecutarBajaTecnico(tecnico);
      }

    } catch (error) {
      Swal.close();
      console.error('Error al validar técnico:', error);
      Swal.fire('Error', 'Ocurrió un error al validar al técnico', 'error');
    }
  }

  confirmarBajaOLD(tecnico: VDatosTecnicoConteosDTO): void {
    Swal.fire({
      title: 'Confirmar Baja',
      html: `¿Está seguro que desea dar de baja al técnico <strong>${tecnico.cNombre} ${tecnico.cPrimerApellido}</strong>?<br><br>
            <strong>ECA asignados:</strong> ${tecnico.iCveConteoECA}<br>
            <strong>Productores asignados:</strong> ${tecnico.iCveConteoProductores}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, dar de baja',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.EjecutarBajaTecnico(tecnico);
      }
    });
  }

  EjecutarBajaTecnico(tecnico: VDatosTecnicoConteosDTO) {
    Swal.fire({
      title: 'Procesando baja',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const request = {
      iCveTecnico: tecnico.iCveTecnico,
      iCveUsuarioActualiza: usuario?.iCveUsuario || 1,
      cMotivoBaja: 'Baja administrativa'
    };

    this._migracionesService.DarDeBajaTecnico(request).subscribe({
      next: (response) => {
        Swal.close();
        if (response.status) {
          Swal.fire({
            title: 'Éxito',
            html: `El técnico <strong>${tecnico.cNombre} ${tecnico.cPrimerApellido}</strong> ha sido dado de baja.`,
            icon: 'success'
          }).then(() => {
            this.loadTecnicos();
          });
        } else {
          Swal.fire('Error', response.msg || 'Error al dar de baja al técnico', 'error');
        }
      },
      error: (error) => {
        Swal.close();
        console.error('Error al dar de baja:', error);
        Swal.fire('Error', 'Ocurrió un error al dar de baja al técnico', 'error');
      }
    });
  }

  // Métodos para obtener categorías y cultivos únicos
  obtenerCategoriasUnicas(tecnicos: VDatosTecnicoConteosDTO[]): string[] {
    return [...new Set(
      tecnicos
        .filter(t => t.cDescCategoriaCultivo)
        .map(t => t.cDescCategoriaCultivo.trim())
    )].sort((a, b) => a.localeCompare(b));
  }

  obtenerCultivosUnicos(tecnicos: VDatosTecnicoConteosDTO[]): string[] {
    return [...new Set(
      tecnicos
        .filter(t => t.cDescCultivoSistema)
        .map(t => t.cDescCultivoSistema.trim())
    )].sort((a, b) => a.localeCompare(b));
  }

  obtenerEstadosUnicos(tecnicos: VDatosTecnicoConteosDTO[]): string[] {
    return [...new Set(
      tecnicos
        .filter(t => t.cDescEntidadFederativa)
        .map(t => t.cDescEntidadFederativa.trim())
    )].sort((a, b) => a.localeCompare(b));
  }

  obtenerCargosUnicos(tecnicos: VDatosTecnicoConteosDTO[]): string[] {
    return [...new Set(
      tecnicos
        .filter(t => t.cDescCargoTecnico)
        .map(t => t.cDescCargoTecnico.trim())
    )].sort((a, b) => a.localeCompare(b));
  }

  aplicarFiltros(): void {
    // Contar filtros activos
    this.contarFiltrosActivos();
    
    // Filtrado optimizado: aplicar todos los filtros en una sola pasada
    const nombreLower = this.filtroNombre?.toLowerCase().trim();
    
    const datosFiltrados = this.datosOriginales.filter(t => {
      // Filtro por estado
      if (this.filtroEstado && t.cDescEntidadFederativa !== this.filtroEstado) return false;
      
      // Filtro por estatus
      if (this.filtroEstatus !== null && t.iCveEstatusOperacion !== this.filtroEstatus) return false;
      
      // Filtro por cargo
      if (this.filtroCargo && t.cDescCargoTecnico !== this.filtroCargo) return false;
      
      // Filtro por validación
      if (this.filtroValidado !== null && t.bValidado !== this.filtroValidado) return false;
      
      // Filtro por categoría
      if (this.filtroCategoria && t.cDescCategoriaCultivo !== this.filtroCategoria) return false;
      
      // Filtro por cultivo
      if (this.filtroCultivo && t.cDescCultivoSistema !== this.filtroCultivo) return false;
      
      // Filtro por nombre (último porque es el más costoso)
      if (nombreLower) {
        const matchNombre = t.cNombre?.toLowerCase().includes(nombreLower);
        const matchApellido1 = t.cPrimerApellido?.toLowerCase().includes(nombreLower);
        const matchApellido2 = t.cSegundoApellido?.toLowerCase().includes(nombreLower);
        const matchCURP = t.cCURP?.toLowerCase().includes(nombreLower);
        
        if (!matchNombre && !matchApellido1 && !matchApellido2 && !matchCURP) return false;
      }
      
      return true;
    });

    this.dataSource.data = datosFiltrados;
    this.totalRecords = datosFiltrados.length;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  contarFiltrosActivos(): void {
    this.filtrosActivos = 0;
    if (this.filtroEstado) this.filtrosActivos++;
    if (this.filtroEstatus !== null) this.filtrosActivos++;
    if (this.filtroCargo) this.filtrosActivos++;
    if (this.filtroValidado !== null) this.filtrosActivos++;
    if (this.filtroCategoria) this.filtrosActivos++;
    if (this.filtroCultivo) this.filtrosActivos++;
    if (this.filtroNombre) this.filtrosActivos++;
  }

  toggleFiltros(): void {
    this.filtrosExpanded = !this.filtrosExpanded;
  }

  limpiarFiltroIndividual(filtro: string): void {
    switch (filtro) {
      case 'estado':
        this.filtroEstado = '';
        break;
      case 'estatus':
        this.filtroEstatus = null;
        break;
      case 'cargo':
        this.filtroCargo = '';
        break;
      case 'validado':
        this.filtroValidado = null;
        break;
      case 'categoria':
        this.filtroCategoria = '';
        break;
      case 'cultivo':
        this.filtroCultivo = '';
        break;
      case 'nombre':
        this.filtroNombre = '';
        break;
    }
    this.aplicarFiltros();
  }

  resetearFiltros(): void {
    this.filtroEstado = '';
    this.filtroEstatus = null;
    this.filtroCargo = '';
    this.filtroValidado = null;
    this.filtroCategoria = '';
    this.filtroCultivo = '';
    this.filtroNombre = '';
    this.filtrosActivos = 0;
    this.aplicarFiltros();
  }

  // Método optimizado con debouncing para el filtro de nombre
  onNombreFilterChange(value: string): void {
    this.nombreFilterSubject.next(value);
  }
  async verECA(row: any) {
    row.listaECA = row.listaECA || [];

    // Usar MatDialog en lugar de SweetAlert para mejor UX
    const dialogRef = this.dialog.open(ListaDialogComponent, {
      width: '95%',
      maxWidth: '1400px',
      maxHeight: '90vh',
      data: {
        title: 'ECAs Asignadas',
        type: 'eca',
        tecnico: row,
        loading: true
      }
    });

    try {
      const respuesta = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(row.iCveTecnico));
      // Filtrar solo ECAs asignadas y activas (bActivo === 1)
      row.listaECA = (respuesta.value || [])
        .filter(e => e.bActivo === true || e.bActivo === 1)
        .sort((a, b) => a.cCveECA_SADER.localeCompare(b.cCveECA_SADER));

      // Push data into dialog
      if (dialogRef && dialogRef.componentInstance) {
        dialogRef.componentInstance.setData(row.listaECA);
      }
    } catch (error) {
      console.error('Error loading ECAs:', error);
      if (dialogRef && dialogRef.componentInstance) dialogRef.componentInstance.loading = false;
    }

    // Manejar el resultado del diálogo
    dialogRef.afterClosed().subscribe(async (result) => {
      console.debug('verECA dialog closed result:', result);
      if (result && result.action === 'reasignar') {
        await this.procesarReasignacionECAs(row, result.seleccionados, result.curpDestino);
      }
    });
  }

  async verProductores(row: any): Promise<void> {
    row.listaProductores = row.listaProductores || [];

    // Usar MatDialog en lugar de SweetAlert para mejor UX
    const dialogRef = this.dialog.open(ListaDialogComponent, {
      width: '98%',
      maxWidth: '1600px',
      maxHeight: '90vh',
      data: {
        title: 'Productores Asignados',
        type: 'productor',
        tecnico: row,
        loading: true
      }
    });

    try {
      const filtro: PRONATLeerProductoresXTecnicoXAsignacionDTO = {
        iCveTecnico: row.iCveTecnico,
      };

      const respuesta = await lastValueFrom(this._tecnicosService.PRONAT_LeerProductoresXTecnico(filtro));
      console.log('Respuesta de productores:', respuesta);
      // Filtrar solo productores asignados y activos (bActivo === 1 en PRONAT_Tecnico_Productor y iCveEstatusOperacion === 5)
      row.listaProductores = (respuesta.value || [])
        .filter(p => (p.bActivo === true || p.bActivo === 1) && p.iCveEstatusOperacion === 5)
        .sort((a, b) => a.cCURP.localeCompare(b.cCURP));

      // Push data into dialog
      if (dialogRef && dialogRef.componentInstance) {
        dialogRef.componentInstance.setData(row.listaProductores);
      }
    } catch (error) {
      console.error('Error loading productores:', error);
      if (dialogRef && dialogRef.componentInstance) dialogRef.componentInstance.loading = false;
    }

    // Manejar el resultado del diálogo
    dialogRef.afterClosed().subscribe(async (result) => {
      console.debug('verProductores dialog closed result:', result);
      if (result && result.action === 'reasignar') {
        await this.procesarReasignacionProductores(row, result.seleccionados, result.curpDestino);
      }
    });
  }

  private mostrarListaConBusqueda(titulo: string, lista: any[], tecnico: VDatosTecnicoConteosDTO) {
    // Añade una propiedad temporal para selección persistente
    lista.forEach(item => item._selected = false);

    let filtroActual = '';
    let seleccionadosCount = 0;

    // Permite buscar por nombre o curp en productores
    const getFiltrada = () =>
      lista.filter(item => {
        if (titulo === 'Lista ECA') {
          return (item.cCveECA_SADER || '').toLowerCase().includes(filtroActual.toLowerCase());
        } else if (titulo === 'Lista de Productores') {
          const nombre = (item.cNombreCompleto || '').toLowerCase();
          const curp = (item.cCURP || '').toLowerCase();
          return nombre.includes(filtroActual.toLowerCase()) || curp.includes(filtroActual.toLowerCase());
        }
        return false;
      });

    const renderLista = () => {
      const filtrada = getFiltrada();
      return `
      <div style="max-height: 300px; overflow-y: auto; text-align: left;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th></th>
              <th style="text-align: left; padding: 8px; border-bottom: 1px solid #ccc;">#</th>
              ${titulo === 'Lista ECA'
                ? '<th style="text-align: left; padding: 8px; border-bottom: 1px solid #ccc;">Cve_SADER</th>'
                : '<th style="text-align: left; padding: 8px; border-bottom: 1px solid #ccc;">Nombre</th><th style="text-align: left; padding: 8px; border-bottom: 1px solid #ccc;">CURP</th><th style=\"text-align: left; padding: 8px; border-bottom: 1px solid #ccc;\"></th>'}
            </tr>
          </thead>
          <tbody>
            ${filtrada.map((item, i) => `
              <tr>
                <td>
                  <input type="checkbox" id="chk${item._id}" data-index="${item._id}" ${item._selected ? 'checked' : ''}>
                </td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${i + 1}</td>
                ${titulo === 'Lista ECA'
                  ? `<td style=\"padding: 8px; border-bottom: 1px solid #eee;\">${item.cCveECA_SADER}</td>`
                  : `<td style=\"padding: 8px; border-bottom: 1px solid #eee;\">${item.cNombreCompleto}</td><td style=\"padding: 8px; border-bottom: 1px solid #eee;\">${item.cCURP}</td><td style=\"padding: 8px; border-bottom: 1px solid #eee;\"><button class='btn-ver-prod' data-prod='${item.iCveProductor}' style=\"padding:2px 8px;\">Ver</button></td>`
                }
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    };

    // Asigna un id único temporal a cada item para persistencia de selección
    lista.forEach((item, idx) => item._id = idx);

    Swal.fire({
      title: titulo,
      html: `
      <input id="buscadorLista" class="swal2-input" placeholder="Buscar...">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div id="contadorSeleccionados" style="font-weight:bold;">
          Seleccionados: <span id="countSel">0</span>
        </div>
        <div>
          <button id="btnSeleccionarTodos" class="swal2-confirm swal2-styled" style="margin:0;font-size:0.9em;padding:5px 15px;background-color:#3085d6">
            Seleccionar todos
          </button>
        </div>
      </div>
      <div id="listaContainer">${renderLista()}</div>
      <input id="curpDestinoInd" class="swal2-input" placeholder="CURP técnico destino">
    `,
      showCancelButton: true,
      confirmButtonText: 'Reasignar seleccionados',
      cancelButtonText: 'Cerrar',
      width: 700,
      preConfirm: async () => {
        const seleccionados = lista.filter(item => item._selected);
        const curpDestino = (document.getElementById('curpDestinoInd') as HTMLInputElement)?.value;
        if (!curpDestino) return Swal.showValidationMessage('Debe ingresar la CURP del técnico destino');
        if (seleccionados.length === 0) return Swal.showValidationMessage('Debe seleccionar al menos uno');
        // Confirmación extra
        const confirm = await Swal.fire({
          title: '¿Confirmar reasignación?',
          html: `Se reasignarán <b>${seleccionados.length}</b> ${titulo === 'Lista ECA' ? 'ECAs' : 'productores'} al técnico con CURP <b>${curpDestino}</b>.<br>¿Desea continuar?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Sí, reasignar',
          cancelButtonText: 'No'
        });
        if (!confirm.isConfirmed) return false;
        return { seleccionados, curpDestino };
      },
      didOpen: () => {
        const input = document.getElementById('buscadorLista') as HTMLInputElement;
        const container = document.getElementById('listaContainer');
        const contador = document.getElementById('countSel');
        const btnSeleccionarTodos = document.getElementById('btnSeleccionarTodos');
        let todosSeleccionados = false;

        // Actualiza contador
        const updateCount = () => {
          seleccionadosCount = lista.filter(item => item._selected).length;
          if (contador) contador.textContent = seleccionadosCount.toString();
        };
        updateCount();

        // Maneja búsqueda y persistencia de selección
        input.addEventListener('input', () => {
          filtroActual = input.value;
          if (container) {
            container.innerHTML = renderLista();
            attachCheckboxEvents();
            attachVerProductorEvents();
          }
        });

        // Adjunta eventos a los checkboxes
        function attachCheckboxEvents() {
          getFiltrada().forEach(item => {
            const chk = document.getElementById('chk' + item._id) as HTMLInputElement;
            if (chk) {
              chk.checked = !!item._selected;
              chk.addEventListener('change', () => {
                item._selected = chk.checked;
                updateCount();
                
                // Actualiza el estado del botón "Seleccionar todos"
                const filtrada = getFiltrada();
                todosSeleccionados = filtrada.every(i => i._selected);
                if (btnSeleccionarTodos) {
                  btnSeleccionarTodos.textContent = todosSeleccionados ? 'Deseleccionar todos' : 'Seleccionar todos';
                }
              });
            }
          });
        }
        attachCheckboxEvents();

        // Evento para "Seleccionar todos"
        if (btnSeleccionarTodos) {
          btnSeleccionarTodos.addEventListener('click', () => {
            todosSeleccionados = !todosSeleccionados;
            const filtrada = getFiltrada();
            
            // Actualiza todos los items filtrados
            filtrada.forEach(item => {
              item._selected = todosSeleccionados;
            });
            
            // Actualiza la UI
            container.innerHTML = renderLista();
            attachCheckboxEvents();
            attachVerProductorEvents();
            updateCount();
            
            // Actualiza el texto del botón
            btnSeleccionarTodos.textContent = todosSeleccionados ? 'Deseleccionar todos' : 'Seleccionar todos';
          });
        }

        // Adjunta eventos a los botones de ver productor
        function attachVerProductorEvents() {
          if (titulo === 'Lista de Productores') {
            getFiltrada().forEach(item => {
              const btn = document.querySelector(`button.btn-ver-prod[data-prod='${item.iCveProductor}']`);
              if (btn) {
                btn.addEventListener('click', (e) => {
                  e.stopPropagation();
                  Swal.close();
                  setTimeout(() => {
                    // Llama al método de la clase para ver detalles
                    (window as any).verProductorDetails && (window as any).verProductorDetails(item.iCveProductor);
                  }, 200);
                });
              }
            });
          }
        }
        attachVerProductorEvents();

        // Expone el método para que el botón lo pueda usar
        (window as any).verProductorDetails = (id: number) => {
          this.viewProductorDetails(id);
        };
      }
    }).then(result => {
      if (result.isConfirmed && result.value) {
        if (titulo === 'Lista ECA') {
          this.ejecutarReasignacionECAs(tecnico, result.value.seleccionados, result.value.curpDestino);
        } else if (titulo === 'Lista de Productores') {
          this.ejecutarReasignacionProductores(tecnico, result.value.seleccionados, result.value.curpDestino);
        }
      }
    });
  }

  editarTecnico(item: VDatosTecnicoConteosDTO) {
    this.router.navigate(
      ['/pages/PRONAT_NC_Edit_Datos_Tecnico'],
      { queryParams: { iCveTecnico: item.iCveTecnico } }
    );
  }

  viewProductorDetails(iCveProductor: number) {
    const registro = { numero: iCveProductor };
    this.router.navigate(['pages/PRONAT_DatosProductor'], {
      state: registro,
    });


  }

  // Agrega este método para navegar al detalle del técnico
  viewTecnicoDetails(iCveTecnico: number) {
    const registro = { numero: iCveTecnico };
    this.router.navigate(['pages/PRONAT_DatosTecnico'], {
      state: registro
    });
  }

  // Abre modal para reasignar ECAs
  async reasignarECAs(tecnico: VDatosTecnicoConteosDTO) {
    const respuesta = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(tecnico.iCveTecnico));
    const listaECA = (respuesta.value || []).map(e => ({
      ...e,
      selected: false
    }));

    const { value: seleccionados } = await Swal.fire({
      title: 'Reasignar ECAs',
      html: `
      <div style="max-height:300px;overflow:auto;text-align:left;">
        ${listaECA.map((eca, i) => `
          <div>
            <input type="checkbox" id="eca${i}" data-index="${i}">
            <label for="eca${i}">${eca.cCveECA_SADER}</label>
          </div>
        `).join('')}
      </div>
      <input id="curpDestino" class="swal2-input" placeholder="CURP técnico destino">
    `,
      preConfirm: () => {
        const seleccionados = [];
        listaECA.forEach((eca, i) => {
          if ((document.getElementById('eca' + i) as HTMLInputElement)?.checked) {
            seleccionados.push(eca);
          }
        });
        const curpDestino = (document.getElementById('curpDestino') as HTMLInputElement)?.value;
        if (!curpDestino) return Swal.showValidationMessage('Debe ingresar la CURP del técnico destino');
        if (seleccionados.length === 0) return Swal.showValidationMessage('Debe seleccionar al menos una ECA');
        return { seleccionados, curpDestino };
      },
      showCancelButton: true,
      confirmButtonText: 'Reasignar',
      cancelButtonText: 'Cancelar'
    });

    if (seleccionados) {
      this.ejecutarReasignacionECAs(tecnico, seleccionados.seleccionados, seleccionados.curpDestino);
    }
  }

  async ejecutarReasignacionECAs(tecnico: VDatosTecnicoConteosDTO, ecas: any[], curpDestino: string) {
    const ecasValidas = ecas.filter(e => !!e.iCveECA);
    if (ecasValidas.length === 0) {
      Swal.fire('Error', 'No hay ECAs válidas para reasignar.', 'error');
      return;
    }

    Swal.fire({
      title: 'Procesando reasignación',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    // Procesar una por una y capturar mensajes del backend
    const errores: { eca: any; msg: string }[] = [];
    let exitos = 0;

    for (const eca of ecasValidas) {
      const cambio: any = {
        tecnicoOrigen: { iCveTecnico: tecnico.iCveTecnico, cCURP: tecnico.cCURP },
        tecnicodestino: { cCURP: curpDestino },
        iCveECA: eca.iCveECA, // reasignación por ECA específica
        iCveUsuarioRegistro: this.usuario.iCveUsuario
      };

      try {
        const resp = await lastValueFrom(this._tecnicosService.PRONAT_ReasignarEcas(cambio));
        if (resp?.status) {
          exitos++;
        } else {
          errores.push({ eca, msg: resp?.msg || 'Error al reasignar esta ECA' });
        }
      } catch (error: any) {
        const msg = (error?.error?.msg) || (error?.error?.message) || error?.message || 'Error desconocido';
        errores.push({ eca, msg });
      }
    }

    Swal.close();

    if (errores.length === 0) {
      Swal.fire('Éxito', `ECAs reasignadas correctamente (${exitos}).`, 'success').then(() => this.loadTecnicos());
      return;
    }

    if (exitos > 0) {
      const detalle = errores
        .map(e => `• ECA ${e.eca?.cCveECA_SADER || e.eca?.iCveECA}: ${e.msg}`)
        .join('<br>');
      Swal.fire(
        'Alerta',
        `Se reasignaron ${exitos} ECAs, pero ocurrieron ${errores.length} errores:<br>${detalle}`,
        'warning'
      ).then(() => this.loadTecnicos());
    } else {
      const detalle = errores
        .map(e => `• ECA ${e.eca?.cCveECA_SADER || e.eca?.iCveECA}: ${e.msg}`)
        .join('<br>');
      Swal.fire(
        'Error',
        `No fue posible reasignar las ECAs seleccionadas:<br>${detalle}`,
        'error'
      ).then(() => this.loadTecnicos());
    }
  }

  // Abre modal para reasignar Productores (puedes adaptar igual que ECAs)
  async reasignarProductoresAvanzado(tecnico: VDatosTecnicoConteosDTO) {
    const filtro: PRONATLeerProductoresXTecnicoXAsignacionDTO = { iCveTecnico: tecnico.iCveTecnico };
    const respuesta = await lastValueFrom(this._tecnicosService.PRONAT_LeerProductoresXTecnico(filtro));
    const listaProductores = (respuesta.value || []).map(p => ({
      ...p,
      selected: false
    }));

    const { value: seleccionados } = await Swal.fire({
      title: 'Reasignar Productores',
      html: `
      <div style="max-height:300px;overflow:auto;text-align:left;">
        ${listaProductores.map((prod, i) => `
          <div>
            <input type="checkbox" id="prod${i}" data-index="${i}">
            <label for="prod${i}">${prod.cNombreCompleto}</label>
          </div>
        `).join('')}
      </div>
      <input id="curpDestinoProd" class="swal2-input" placeholder="CURP técnico destino">
    `,
      preConfirm: () => {
        const seleccionados = [];
        listaProductores.forEach((prod, i) => {
          if ((document.getElementById('prod' + i) as HTMLInputElement)?.checked) {
            seleccionados.push(prod);
          }
        });
        const curpDestino = (document.getElementById('curpDestinoProd') as HTMLInputElement)?.value;
        if (!curpDestino) return Swal.showValidationMessage('Debe ingresar la CURP del técnico destino');
        if (seleccionados.length === 0) return Swal.showValidationMessage('Debe seleccionar al menos un productor');
        return { seleccionados, curpDestino };
      },
      showCancelButton: true,
      confirmButtonText: 'Reasignar',
      cancelButtonText: 'Cancelar'
    });

    if (seleccionados) {
      this.ejecutarReasignacionProductores(tecnico, seleccionados.seleccionados, seleccionados.curpDestino);
    }
  }

  ejecutarReasignacionProductores(tecnico: VDatosTecnicoConteosDTO, productores: any[], curpDestino: string) {
    Swal.fire({
      title: 'Procesando reasignación',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    // Refactor: enviar un request por productor
    const productoresValidos = productores.filter(p => !!p.iCveProductor);
    if (productoresValidos.length === 0) {
      Swal.close();
      Swal.fire('Error', 'No hay productores válidos para reasignar.', 'error');
      return;
    }

    let errores: any[] = [];
    let exitos = 0;

    const reasignarUno = (prod) => {
      const cambio: any = {
        tecnicoOrigen: { iCveTecnico: tecnico.iCveTecnico, cCURP: tecnico.cCURP },
        tecnicodestino: { cCURP: curpDestino },
        iCveProductor: prod.iCveProductor,
        iCveUsuarioRegistro: this.usuario.iCveUsuario
      };
      return lastValueFrom(this._tecnicosService.PRONAT_ReasignarProductores(cambio)).then(
        (response) => {
          if (response.status) {
            exitos++;
          } else {
            errores.push({ prod, msg: response.msg });
          }
        },
        (error) => {
          errores.push({ prod, msg: (error?.error?.msg) || (error?.error?.message) || error?.message || 'Error desconocido' });
        }
      );
    };

    Promise.all(productoresValidos.map(reasignarUno)).then(() => {
      Swal.close();
      if (errores.length === 0) {
        Swal.fire('Éxito', 'Productores reasignados correctamente.', 'success').then(() => this.loadTecnicos());
      } else {
        Swal.fire('Alerta', `Se reasignaron ${exitos} productores. Hubo errores en ${errores.length}:<br>` + errores.map(e => `${e.prod.cNombreCompleto || e.prod.iCveProductor}: ${e.msg}`).join('<br>'), 'warning').then(() => this.loadTecnicos());
      }
    });
  }

  async reasignarTodo(tecnico: VDatosTecnicoConteosDTO) {
    const { value: curpDestino } = await Swal.fire({
      title: 'Reasignar ECAs y Productores',
      html: `Reasignar <b>TODOS</b> los ECAs y Productores del técnico <strong>${tecnico.cNombre} ${tecnico.cPrimerApellido}</strong>.<br><br>
    <input id="curpDestino" class="swal2-input" placeholder="CURP técnico destino">`,
      focusConfirm: false,
      preConfirm: () => {
        const curp = (document.getElementById('curpDestino') as HTMLInputElement)?.value;
        if (!curp) return Swal.showValidationMessage('Debe ingresar la CURP del técnico destino');
        return curp;
      },
      showCancelButton: true,
      confirmButtonText: 'Reasignar todo',
      cancelButtonText: 'Cancelar'
    });

    if (curpDestino) {
      Swal.fire({
        title: 'Procesando reasignación',
        html: 'Por favor espere...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      // Llama a tu servicio backend para reasignar TODO (debes tener un endpoint que lo haga)
      this._tecnicosService.PRONAT_ReasignarTodoTecnico({
        tecnicoOrigen: { iCveTecnico: tecnico.iCveTecnico, cCURP: tecnico.cCURP },
        tecnicodestino: { cCURP: curpDestino },
        iCveUsuarioRegistro: this.usuario.iCveUsuario
      }).subscribe({
        next: (response) => {
          Swal.close();
          if (response.status) {
            Swal.fire('Éxito', response.msg || 'Todos los ECAs y Productores fueron reasignados.', 'success').then(() => this.loadTecnicos());
          } else {
            Swal.fire('Error', response.msg || 'Error al reasignar', 'error');
          }
        },
        error: (error) => {
          Swal.close();
          Swal.fire('Error', (error?.error?.msg) || (error?.error?.message) || error?.message || 'Ocurrió un error al reasignar', 'error');
        }
      });
    }
  }

  // Optimización: trackBy para mejorar rendimiento de la tabla
  trackByTecnicoId(index: number, item: VDatosTecnicoConteosDTO): number {
    return item.iCveTecnico;
  }

  // trackBy para listas simples (estados, cargos, etc.)
  trackByIndex(index: number, item: string): string {
    return item;
  }

  // Procesar reasignación de ECAs desde el modal
  async procesarReasignacionECAs(tecnicoOrigen: VDatosTecnicoConteosDTO, ecasSeleccionadas: any[], curpDestino: string) {
    const confirm = await Swal.fire({
      title: '¿Confirmar reasignación?',
      html: `Se reasignarán <b>${ecasSeleccionadas.length}</b> ECAs del técnico <b>${tecnicoOrigen.cNombre} ${tecnicoOrigen.cPrimerApellido}</b> al técnico con CURP <b>${curpDestino}</b>.<br>¿Desea continuar?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, reasignar',
      cancelButtonText: 'No'
    });

    if (!confirm.isConfirmed) return;

    Swal.fire({
      title: 'Procesando reasignación',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    const exitos: any[] = [];
    const errores: any[] = [];

    for (const eca of ecasSeleccionadas) {
      try {
        const cambio = {
          tecnicoOrigen: { iCveTecnico: tecnicoOrigen.iCveTecnico, cCURP: tecnicoOrigen.cCURP },
          tecnicodestino: { cCURP: curpDestino },
          iCveECA: eca.iCveECA,
          iCveUsuarioRegistro: this.usuario.iCveUsuario
        };
        const resp = await lastValueFrom(this._tecnicosService.PRONAT_ReasignarEcas(cambio));
        if (resp?.status) {
          exitos.push(eca);
        } else {
          errores.push({ eca, msg: resp?.msg || 'Error al reasignar esta ECA' });
        }
      } catch (error: any) {
        errores.push({ eca, msg: error?.error?.msg || error?.message || 'Error desconocido' });
      }
    }

    Swal.close();
    if (errores.length === 0) {
      Swal.fire('Éxito', 'ECAs reasignadas correctamente.', 'success').then(() => this.loadTecnicos());
    } else {
      const detalle = errores.map(e => `${e.eca.cCveECA_SADER}: ${e.msg}`).join('<br>');
      Swal.fire(
        errores.length === ecasSeleccionadas.length ? 'Error' : 'Parcialmente exitoso',
        `Se reasignaron ${exitos.length} ECAs, pero ocurrieron ${errores.length} errores:<br>${detalle}`,
        errores.length === ecasSeleccionadas.length ? 'error' : 'warning'
      ).then(() => this.loadTecnicos());
    }
  }

  // Procesar reasignación de Productores desde el modal
  async procesarReasignacionProductores(tecnicoOrigen: VDatosTecnicoConteosDTO, productoresSeleccionados: any[], curpDestino: string) {
    const confirm = await Swal.fire({
      title: '¿Confirmar reasignación?',
      html: `Se reasignarán <b>${productoresSeleccionados.length}</b> productores del técnico <b>${tecnicoOrigen.cNombre} ${tecnicoOrigen.cPrimerApellido}</b> al técnico con CURP <b>${curpDestino}</b>.<br>¿Desea continuar?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, reasignar',
      cancelButtonText: 'No'
    });

    if (!confirm.isConfirmed) return;

    Swal.fire({
      title: 'Procesando reasignación',
      html: 'Por favor espere...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    const exitos: any[] = [];
    const errores: any[] = [];

    for (const prod of productoresSeleccionados) {
      try {
        const cambio = {
          tecnicoOrigen: { iCveTecnico: tecnicoOrigen.iCveTecnico, cCURP: tecnicoOrigen.cCURP },
          tecnicodestino: { cCURP: curpDestino },
          iCveProductor: prod.iCveProductor,
          iCveUsuarioRegistro: this.usuario.iCveUsuario
        };
        const resp = await lastValueFrom(this._tecnicosService.PRONAT_ReasignarProductores(cambio));
        if (resp?.status) {
          exitos.push(prod);
        } else {
          errores.push({ prod, msg: resp?.msg || 'Error al reasignar este productor' });
        }
      } catch (error: any) {
        errores.push({ prod, msg: error?.error?.msg || error?.message || 'Error desconocido' });
      }
    }

    Swal.close();
    if (errores.length === 0) {
      Swal.fire('Éxito', 'Productores reasignados correctamente.', 'success').then(() => this.loadTecnicos());
    } else {
      const detalle = errores.map(e => `${e.prod.cNombreCompleto || e.prod.cCURP}: ${e.msg}`).join('<br>');
      Swal.fire(
        errores.length === productoresSeleccionados.length ? 'Error' : 'Parcialmente exitoso',
        `Se reasignaron ${exitos.length} productores, pero ocurrieron ${errores.length} errores:<br>${detalle}`,
        errores.length === productoresSeleccionados.length ? 'error' : 'warning'
      ).then(() => this.loadTecnicos());
    }
  }
}