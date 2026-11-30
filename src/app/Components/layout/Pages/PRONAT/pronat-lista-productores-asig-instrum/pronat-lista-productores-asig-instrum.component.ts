import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router, NavigationEnd } from '@angular/router';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';
import { SPPronatProductoresConAsignacionDetalleDTO } from 'src/app/Interfaces/sp-pronat-productores-con-asignacion-detalle-dto';
import { SPPronatProductoresConAsignacionResumenDTO } from 'src/app/Interfaces/sp-pronat-productores-con-asignacion-resumen-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import Swal from 'sweetalert2';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import { ReportesService } from 'src/app/Services/reportes.service';
import { InstrumentosService } from 'src/app/Services/instrumentos.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { firstValueFrom, filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-pronat-lista-productores-asig-instrum',
  templateUrl: './pronat-lista-productores-asig-instrum.component.html',
  styleUrls: ['./pronat-lista-productores-asig-instrum.component.css'],
  standalone: false
})
export class PRONATListaProductoresAsigInstrumComponent implements OnInit, AfterViewInit, OnDestroy {
  loadingDetalle = false;
  
  // Subscription para detectar navegación
  private navigationSubscription: Subscription;
  private paginatorSubscription?: Subscription;
  private sortSubscription?: Subscription;

  // KPIs por estatus y totales
  totalTecnicos = 0;
  totalProductores = 0;
  totalAsignados = 0;
  totalNoAsignados = 0;
  contadorInicial = 0;
  contadorEnProceso = 0;
  contadorConcluido = 0;
  contadorCancelado = 0;
  LIMITE_ASIGNACIONES_TECNICO = 30;
  loadingKPIs = false; // Loading para KPIs pequeños

  // Datos de la tabla
  displayedColumns: string[] = ['numAsignacion', 'cNombreTecnico', 'cNombreProductor', 'cEstado', 'cMunicipio',
    'iAnioCiclo', 'iMesCiclo', 'cDescCultivoSistema', 'cDescEstatusAsignacion', 'acciones'
  ];
  displayedColumnsWithoutActions: string[] = ['numAsignacion', 'cNombreTecnico', 'cNombreProductor', 'cEstado', 'cMunicipio',
    'iAnioCiclo', 'iMesCiclo', 'cDescCultivoSistema', 'cDescEstatusAsignacion'
  ];
  dataSource = new MatTableDataSource<SPPronatProductoresConAsignacionDetalleDTO>();
  totalRecords = 0;
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100, 200];
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  // Filtros individuales
  filtroTecnico = '';
  filtroProductor = '';
  filtroEstado = '';
  filtroMunicipio = '';
  filtroAnio = '';
  filtroMes = '';
  filtroCultivo = '';
  filtroAsignacion = ''; // 'Todos', 'Asignado', 'No Asignado'

  // Catálogos para asignación
  lista_CatCategoriaCultivo: any[] = [];
  lista_CatCultivoSistema: any[] = [];
  lista_CatProductoSubTipo: any[] = [];
  // Periodos (programaciones)
  periodosProgramacion: any[] = [];
  selectedPeriodoProgramacion: any | null = null;

  constructor(private _reportesService: ReportesService,
    private utilidadService: UtilidadService,
    private router: Router,
    private analytics: AnalyticsService,
    private instrumentosService: InstrumentosService,
    private _productoresService: ProductoresService,
    private _catalogosService: CatalogosService
  ) { }

  async ngOnInit() {
    console.log(this.utilidadService.obtenerSesionListaPermisosRolStorage());

    const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    
    // Suscribirse a eventos de navegación para recargar cuando se regresa a esta página
    this.navigationSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      // Si la navegación es a esta página, recargar los datos
      if (event.url.includes('PRONAT_ListaProductoresAsigInstrum')) {
        console.log('🔄 Recargando datos de la lista...');
        this.loadProductoresAsignados();
        this.loadKPIsGlobales();
      }
    });
    
    await this.cargarCatalogosCultivo();
    await this.cargarPeriodos();
    // NO cargar datos hasta que el usuario seleccione un periodo
  }

  async cargarPeriodos() {
    try {
      // Traer TODOS los periodos (activos e inactivos) pasando false en bSoloActivos
      const resp = await this.instrumentosService.ListarInstrumentosProgramacion(undefined, undefined, false).toPromise();
      this.periodosProgramacion = resp?.value || [];
      // NO seleccionar ningún periodo por defecto - el usuario debe seleccionar
      this.selectedPeriodoProgramacion = null;
      console.log('✅ Periodos cargados (activos e inactivos):', this.periodosProgramacion.length);
    } catch (error) {
      console.error('Error cargando periodos:', error);
    }
  }

  ngAfterViewInit(): void {
    // NO asignar paginator/sort al dataSource para paginación server-side
    // this.dataSource.paginator = this.paginator;
    // this.dataSource.sort = this.sort;
    this.configurarFiltroPredicate();
    // Suscribirse a eventos del paginator y sort para paginación/ordenamiento server-side
    this.paginatorSubscription = this.paginator.page.subscribe(() => {
      this.loadProductoresAsignados();
    });
    this.sortSubscription = this.sort.sortChange.subscribe(() => {
      if (this.paginator) this.paginator.pageIndex = 0;
      this.loadProductoresAsignados();
    });
  }

  ngOnDestroy(): void {
    // Limpiar la subscription para evitar memory leaks
    if (this.navigationSubscription) {
      this.navigationSubscription.unsubscribe();
    }
    if (this.paginatorSubscription) {
      this.paginatorSubscription.unsubscribe();
    }
    if (this.sortSubscription) {
      this.sortSubscription.unsubscribe();
    }
  }

  // Obtener número de fila continuo según la página actual del paginator
  getRowNumber(index: number): number {
    const pageIndex = this.paginator ? this.paginator.pageIndex : 0;
    const pageSize = this.paginator ? this.paginator.pageSize : this.pageSize;
    return pageIndex * pageSize + index + 1;
  }

  cargarInstrumento(instrumento: SPPronatProductoresConAsignacionDetalleDTO) {
    if (instrumento.cDescCultivoSistema === "MAÍZ") {
      this.router.navigate([`pages/PRONAT_InstrumentoMaiz/${instrumento.iIdInstrumento}/${instrumento.iCveInstrumentoAsignacion}`]);
    }
    else if (instrumento.cDescCultivoSistema === "LECHE") {
      this.router.navigate([`pages/PRONAT_InstrumentoLeche/${instrumento.iIdInstrumento}/${instrumento.iCveInstrumentoAsignacion}`]);
    }
    else if (instrumento.cDescCultivoSistema === "FRIJOL") {
      this.router.navigate([`pages/PRONAT_InstrumentoFrijol/${instrumento.iIdInstrumento}/${instrumento.iCveInstrumentoAsignacion}`]);
    }
    else if (instrumento.iCveCultivoSistema === 12) {
      if (instrumento.tipoSistema === 1) {
        this.router.navigate([`pages/PRONAT_InstrumentoMiel/${instrumento.iIdInstrumento}/${instrumento.iCveInstrumentoAsignacion}`]);
      }
      else if (instrumento.tipoSistema === 2) {
        this.router.navigate([`pages/PRONAT_InstrumentoMielMeliponina/${instrumento.iIdInstrumento}/${instrumento.iCveInstrumentoAsignacion}`]);
      }
    }
  }

  // Cargar KPIs globales OPTIMIZADO - Solo contadores del servidor (sin cargar registros)
  loadKPIsGlobales(): void {
    this.loadingKPIs = true;
    const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const tecnico: any = {
      iCveTecnico: usuario.iCveTecnico,
      iCveEntidadFederativa: usuario.iCveEntidadFederativa,
      iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
    };
    if (this.selectedPeriodoProgramacion) tecnico.iCveInstrumentoProgramacion = this.selectedPeriodoProgramacion.iCveInstrumentoProgramacion;

    // Aplicar los mismos filtros que la tabla
    if (this.filtroTecnico) tecnico.cFiltroTecnico = this.filtroTecnico;
    if (this.filtroProductor) tecnico.cFiltroProductor = this.filtroProductor;
    if (this.filtroEstado) tecnico.cFiltroEstado = this.filtroEstado;
    if (this.filtroMunicipio) tecnico.cFiltroMunicipio = this.filtroMunicipio;
    if (this.filtroAnio) tecnico.iAnioCiclo = Number(this.filtroAnio);
    if (this.filtroMes) tecnico.iMesCiclo = Number(this.filtroMes);
    if (this.filtroCultivo) tecnico.cFiltroCultivo = this.filtroCultivo;
    if (this.filtroAsignacion) tecnico.cFiltroAsignacion = this.filtroAsignacion;

    console.log('⚡ Cargando KPIs (contador optimizado server-side)...');
    this._reportesService.SP_PRONAT_ProductoresConAsignacion_KPIs(tecnico).subscribe({
      next: (response) => {
        if (response && response.value) {
          const kpis = response.value as any;
          // Asignar directamente los contadores del servidor
          this.totalTecnicos = kpis.TotalTecnicos || 0;
          this.totalProductores = kpis.TotalProductores || 0;
          this.totalAsignados = kpis.TotalAsignados || 0;
          this.totalNoAsignados = kpis.TotalNoAsignados || 0;
          this.contadorInicial = kpis.TotalInicial || 0;
          this.contadorEnProceso = kpis.TotalEnProceso || 0;
          this.contadorConcluido = kpis.TotalConcluido || 0;
          this.contadorCancelado = kpis.TotalCancelado || 0;
          console.log('✅ KPIs cargados desde servidor:', kpis);
        }
      },
      error: (err) => {
        console.error('❌ Error cargando KPIs:', err);
        this.loadingKPIs = false;
      },
      complete: () => {
        this.loadingKPIs = false;
      }
    });
  }

  loadProductoresAsignados(): void {
    this.loadingDetalle = true;
    const usuario = this.utilidadService.obtenerSesionUsuarioStorage();

    console.log('🔄 Cargando lista de productores asignados (server-side)...');
    const tecnico: any = {
      iCveTecnico: usuario.iCveTecnico,
      iCveEntidadFederativa: usuario.iCveEntidadFederativa,
      iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
    };
    if (this.selectedPeriodoProgramacion) tecnico.iCveInstrumentoProgramacion = this.selectedPeriodoProgramacion.iCveInstrumentoProgramacion;

    // Paginación server-side
    const pageIndex = this.paginator ? this.paginator.pageIndex : 0;
    const pageSize = this.paginator ? this.paginator.pageSize : this.pageSize;
    tecnico.iStartRow = pageIndex * pageSize;
    tecnico.iPageSize = pageSize;

    // Ordenamiento server-side
    tecnico.sSortColumn = this.sort?.active || '';
    tecnico.sSortDirection = this.sort?.direction || '';

    // Filtros desde UI
    // NO enviar filtroTecnico y filtroProductor al servidor - se aplicarán client-side para buscar en CURP también
    // if (this.filtroTecnico) tecnico.cFiltroTecnico = this.filtroTecnico;
    // if (this.filtroProductor) tecnico.cFiltroProductor = this.filtroProductor;
    if (this.filtroEstado) tecnico.cFiltroEstado = this.filtroEstado;
    if (this.filtroMunicipio) tecnico.cFiltroMunicipio = this.filtroMunicipio;
    if (this.filtroAnio) tecnico.iAnioCiclo = Number(this.filtroAnio);
    if (this.filtroMes) tecnico.iMesCiclo = Number(this.filtroMes);
    if (this.filtroCultivo) tecnico.cFiltroCultivo = this.filtroCultivo;
    if (this.filtroAsignacion) tecnico.cFiltroAsignacion = this.filtroAsignacion;

    this._reportesService.SP_PRONAT_ProductoresConAsignacion_Detalle(tecnico).subscribe({
      next: (response) => {
        console.log('📦 Respuesta completa del servidor:', response);
        
        // El SP debería devolver response.value como array o con estructura { items, totalRecords }
        let items: any[] = [];
        let total = 0;

        if (response && response.value) {
          const val = response.value as any;
          console.log('📊 Valor extraído:', val);
          console.log('📊 Tipo de val:', Array.isArray(val) ? 'Array' : typeof val);
          
          // Si value es un objeto con items y totalRecords (paginación server-side)
          if (val.items && Array.isArray(val.items)) {
            items = val.items;
            total = val.totalRecords ?? val.items.length;
            console.log('✅ Modo paginado detectado - Items:', items.length, 'Total:', total);
          } 
          // Si value es directamente un array (modo legacy)
          else if (Array.isArray(val)) {
            items = val;
            // Si el array tiene TotalRecords en el primer elemento, usarlo
            if (items.length > 0 && items[0].TotalRecords !== undefined) {
              total = items[0].TotalRecords;
              console.log('✅ Modo legacy con TotalRecords - Items:', items.length, 'Total:', total);
            } else {
              total = val.length;
              console.log('✅ Modo legacy sin total - Items:', items.length);
            }
          }
        }

        this.dataSource.data = items;
        this.totalRecords = total;
        console.log('📊 DataSource actualizado - Registros mostrados:', items.length, 'Total:', this.totalRecords);
        // Re-aplicar filtro cliente tras recibir datos del servidor para búsqueda en nombre y CURP
        this.aplicarFiltroClienteSide();
        // NO calcular KPIs desde datos paginados - se calculan desde loadKPIsGlobales()
      },
      error: (err) => {
        console.error('❌ Error al cargar productores:', err);
        this.dataSource.data = [];
        this.totalRecords = 0;
      },
      complete: () => {
        this.loadingDetalle = false;
      }
    });
  }

  calcularKPIsPorEstatus(datos: SPPronatProductoresConAsignacionDetalleDTO[]): void {
    // Calcular totales únicos
    const tecnicosUnicos = new Set(datos.map(d => d.iCveTecnico).filter(id => id != null));
    const productoresUnicos = new Set(datos.map(d => d.iCveProductor).filter(id => id != null));
    
    this.totalTecnicos = tecnicosUnicos.size;
    this.totalProductores = productoresUnicos.size;
    
    // Calcular por estatus
    this.contadorInicial = datos.filter(d => d.iCveCatEstatusAsignacion === 1).length;
    this.contadorEnProceso = datos.filter(d => d.iCveCatEstatusAsignacion === 2).length;
    this.contadorConcluido = datos.filter(d => d.iCveCatEstatusAsignacion === 3).length;
    this.contadorCancelado = datos.filter(d => d.iCveCatEstatusAsignacion === 4).length;
    
    // Calcular asignados y no asignados
    this.totalAsignados = this.contadorInicial + this.contadorEnProceso + this.contadorConcluido + this.contadorCancelado;
    this.totalNoAsignados = this.totalProductores - this.totalAsignados;
  }

  exportarCSV(): void {
    // Mostrar loading mientras se exporta
    Swal.fire({
      title: 'Exportando...',
      text: 'Cargando todos los registros para exportar',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Cargar TODOS los registros con los mismos filtros actuales
    const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const tecnico: any = {
      iCveTecnico: usuario.iCveTecnico,
      iCveEntidadFederativa: usuario.iCveEntidadFederativa,
      iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
      iStartRow: 0,
      iPageSize: 999999 // Cargar TODOS los registros para exportar
    };
    if (this.selectedPeriodoProgramacion) tecnico.iCveInstrumentoProgramacion = this.selectedPeriodoProgramacion.iCveInstrumentoProgramacion;

    // Aplicar todos los filtros activos
    if (this.filtroTecnico) tecnico.cFiltroTecnico = this.filtroTecnico;
    if (this.filtroProductor) tecnico.cFiltroProductor = this.filtroProductor;
    if (this.filtroEstado) tecnico.cFiltroEstado = this.filtroEstado;
    if (this.filtroMunicipio) tecnico.cFiltroMunicipio = this.filtroMunicipio;
    if (this.filtroAnio) tecnico.iAnioCiclo = Number(this.filtroAnio);
    if (this.filtroMes) tecnico.iMesCiclo = Number(this.filtroMes);
    if (this.filtroCultivo) tecnico.cFiltroCultivo = this.filtroCultivo;
    if (this.filtroAsignacion) tecnico.cFiltroAsignacion = this.filtroAsignacion;

    console.log('📥 Cargando todos los registros para exportar CSV...');
    
    this._reportesService.SP_PRONAT_ProductoresConAsignacion_Detalle(tecnico).subscribe({
      next: (response) => {
        let allData: any[] = [];
        if (response && response.value) {
          const val = response.value as any;
          if (val.items && Array.isArray(val.items)) {
            allData = val.items;
          } else if (Array.isArray(val)) {
            allData = val;
          }
        }

        console.log(`✅ Exportando ${allData.length} registros`);

        // Generar CSV
        const resumenHeaders = [
          'Total Técnicos',
          'Total Productores',
          'Asignados',
          'No Asignados',
          'Inicial',
          'En Proceso',
          'Concluido',
          'Cancelado'
        ];
        const resumenValues = [
          this.totalTecnicos,
          this.totalProductores,
          this.totalAsignados,
          this.totalNoAsignados,
          this.contadorInicial,
          this.contadorEnProceso,
          this.contadorConcluido,
          this.contadorCancelado
        ];

        const resumenCSV = `${resumenHeaders.join(',')}\n${resumenValues.join(',')}`;

        const detalleHeaders = [
          'Num',
          'Técnico',
          'CURP Técnico',
          'Productor',
          'CURP Productor',
          'Cultivo productor',
          'Estado',
          'Municipio',
          'Año Instrumento',
          'Mes Instrumento',
          'Cultivo',
          'Estatus Asignación'
        ];
        const detalleRows = allData.map((row, index) =>
          [
            index + 1,
            `"${row.cNombreTecnico ?? ''}"`,
            row.cCURPTecnico ?? '',
            `"${row.cNombreProductor ?? ''}"`,
            row.cCURPProductor ?? '',
            `"${row.cDescCultivoSistemaProductor ?? ''}"`,
            `"${row.cEstado ?? ''}"`,
            `"${row.cMunicipio ?? ''}"`,
            row.iAnioCiclo ?? '',
            row.iMesCiclo ?? '',
            `"${row.cDescCultivoSistema ?? ''}"`,
            `"${row.cDescEstatusAsignacion ?? ''}"`
          ].join(',')
        );

        const detalleCSV = `${detalleHeaders.join(',')}\n${detalleRows.join('\n')}`;

        const csvContent = `Resumen:\n${resumenCSV}\n\nDetalle:\n${detalleCSV}`;

        const bom = '\uFEFF';
        const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });

        // Generar nombre de archivo con periodo
        let nombreArchivo = 'productores_asignados';
        if (this.selectedPeriodoProgramacion) {
          const periodo = this.selectedPeriodoProgramacion;
          const mes = this.getNombreMes(periodo.iMes);
          const cultivo = periodo.cDescCultivoSistema ? periodo.cDescCultivoSistema.replace(/\s+/g, '_') : 'Varios';
          nombreArchivo = `productores_${periodo.iAnio}_${mes}_${cultivo}`;
        }
        nombreArchivo += '.csv';

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', nombreArchivo);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Cerrar loading y mostrar éxito
        Swal.fire({
          icon: 'success',
          title: 'Exportación completa',
          text: `${allData.length} registros exportados correctamente`,
          timer: 2000,
          showConfirmButton: false
        });
      },
      error: (err) => {
        console.error('❌ Error al exportar CSV:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error al exportar',
          text: 'No se pudo exportar el archivo CSV',
          confirmButtonText: 'Aceptar'
        });
      }
    });
  }


  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  configurarFiltroPredicate(): void {
    this.dataSource.filterPredicate = (data: SPPronatProductoresConAsignacionDetalleDTO, filter: string): boolean => {
      // Extraer valores del registro
      const tecnico = (data.cNombreTecnico ?? '').toLowerCase();
      const curpTecnico = (data.cCURPTecnico ?? '').toLowerCase();
      const productor = (data.cNombreProductor ?? '').toLowerCase();
      const curpProductor = (data.cCURPProductor ?? '').toLowerCase();
      const cultivoProductor = (data.cDescCultivoSistemaProductor ?? '').toLowerCase();
      const estado = (data.cEstado ?? '').toLowerCase();
      const municipio = (data.cMunicipio ?? '').toLowerCase();
      const anio = (data.iAnioCiclo ?? '').toString();
      const mes = (data.iMesCiclo ?? '').toString();
      const cultivo = (data.cDescCultivoSistema ?? '').toLowerCase();
      const estatus = (data.cEstatusAsignacion ?? '').toLowerCase();

      // Obtener filtros actuales del componente
      const ft = (this.filtroTecnico || '').toLowerCase().trim();
      const fp = (this.filtroProductor || '').toLowerCase().trim();
      const fe = (this.filtroEstado || '').toLowerCase().trim();
      const fm = (this.filtroMunicipio || '').toLowerCase().trim();
      const fa = (this.filtroAnio || '').trim();
      const fmes = (this.filtroMes || '').trim();
      const fc = (this.filtroCultivo || '').toLowerCase().trim();

      // Filtros de búsqueda en Técnico: buscar en nombre O CURP
      let matchTecnico = true;
      if (ft !== '') {
        matchTecnico = tecnico.includes(ft) || curpTecnico.includes(ft);
      }

      // Filtros de búsqueda en Productor: buscar en nombre O CURP O cultivo
      let matchProductor = true;
      if (fp !== '') {
        matchProductor = productor.includes(fp) || curpProductor.includes(fp) || cultivoProductor.includes(fp);
      }

      // Otros filtros simples
      const matchEstado = fe === '' || estado.includes(fe);
      const matchMunicipio = fm === '' || municipio.includes(fm);
      const matchAnio = fa === '' || anio.includes(fa);
      const matchMes = fmes === '' || mes.includes(fmes);
      const matchCultivo = fc === '' || cultivo.includes(fc);

      // Filtro de asignación
      let matchAsignacion = true;
      if (this.filtroAsignacion === 'Asignado') {
        matchAsignacion = estatus.includes('asignado') && !estatus.includes('no asignado');
      } else if (this.filtroAsignacion === 'No Asignado') {
        matchAsignacion = estatus.includes('no asignado');
      }

      return matchTecnico && matchProductor && matchEstado && matchMunicipio && 
             matchAnio && matchMes && matchCultivo && matchAsignacion;
    };
  }

  aplicarFiltros(): void {
    // Aplicar filtro cliente inmediato sobre los datos ya cargados (búsqueda en nombre y CURP)
    this.aplicarFiltroClienteSide();
    
    // Si cambió algún filtro que requiere recarga server-side (estado, municipio, etc), recargar
    // Los filtros de técnico y productor se manejan client-side para búsqueda en CURP
    // Nota: si quieres recargar siempre desde servidor, descomenta las siguientes líneas:
    // if (this.paginator) this.paginator.pageIndex = 0;
    // this.loadProductoresAsignados();
    // this.loadKPIsGlobales();
  }

  private aplicarFiltroClienteSide(): void {
    try {
      // Trigger del filterPredicate con un timestamp para forzar actualización
      this.dataSource.filter = `${Date.now()}`;
    } catch (e) {
      // ignore if dataSource not initialized yet
    }
  }

  // Comprueba si el estatus indica que está asignado
  estaAsignado(estatus: string): boolean {
    return !!estatus && estatus.toLowerCase().includes('asignado') && !estatus.toLowerCase().includes('no asignado');
  }

  // Obtener el rol del usuario actual
  obtenerRolUsuario(): number {
    const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    return usuario?.iCveRol ?? -1;
  }

  // Verifica si el usuario es enlace (solo puede ver)
  esEnlace(): boolean {
    const rol = this.obtenerRolUsuario();
    // Asumiendo que el rol de enlace es un rol específico, ajustar según sea necesario
    // Por ahora, consideramos que cualquier rol que no sea 0, 6 o técnico es enlace
    return rol !== 0 && rol !== 6 && rol !== 1; // Ajustar según la definición de roles
  }

  // Verifica si el usuario es administrador o rol especial (0 o 6)
  esAdminOEspecial(): boolean {
    const rol = this.obtenerRolUsuario();
    return rol === 0 || rol === 6;
  }

  // Verifica si el usuario es técnico
  esTecnico(): boolean {
    const rol = this.obtenerRolUsuario();
    return rol === 1; // Ajustar según la definición de roles
  }

  // Permisos para asignar: técnicos, roles 0 y 6
  puedeAsignar(): boolean {
    return this.esTecnico() || this.esAdminOEspecial();
  }

  // Permisos para eliminar: solo si no hay datos en tablas hijas
  puedeEliminar(row: SPPronatProductoresConAsignacionDetalleDTO): boolean {
    // Roles 0 y 6 pueden eliminar siempre (con confirmación)
    if (this.esAdminOEspecial()) {
      return true;
    }
    // Técnicos pueden eliminar solo si está asignado
    if (this.esTecnico()) {
      return this.estaAsignado(row.cEstatusAsignacion ?? '');
    }
    return false;
  }

  // Permisos para cancelar: solo si NO está cancelado (estatus != 4) Y el periodo está activo
  puedeCancelar(row: SPPronatProductoresConAsignacionDetalleDTO): boolean {
    // Solo roles 0, 6 y técnicos pueden cancelar
    if (this.esAdminOEspecial() || this.esTecnico()) {
      // Solo si el periodo está activo
      if (!this.selectedPeriodoProgramacion || !this.selectedPeriodoProgramacion.bActivo) {
        return false;
      }
      // Solo puede cancelar si está asignado (1, 2, 3) pero NO cancelado (4)
      return row.iCveCatEstatusAsignacion !== undefined &&
        row.iCveCatEstatusAsignacion !== 0 &&
        row.iCveCatEstatusAsignacion !== 4;
    }
    return false;
  }

  // Permisos para reactivar: solo si está cancelado (estatus = 4) Y el periodo está activo
  puedeReactivar(row: SPPronatProductoresConAsignacionDetalleDTO): boolean {
    // Solo roles 0, 6 y técnicos pueden reactivar
    if (this.esAdminOEspecial() || this.esTecnico()) {
      // Solo si el periodo está activo
      if (!this.selectedPeriodoProgramacion || !this.selectedPeriodoProgramacion.bActivo) {
        return false;
      }
      return row.iCveCatEstatusAsignacion === 4;
    }
    return false;
  }

  // Todos pueden ver si está asignado
  puedeVer(row: SPPronatProductoresConAsignacionDetalleDTO): boolean {
    return this.estaAsignado(row.cEstatusAsignacion ?? '');
  }

  // Verifica si debe mostrar la columna de acciones
  mostrarColumnaAcciones(): boolean {
    const rol = this.obtenerRolUsuario();
    // Solo mostrar acciones para técnico (1), admin (0) o especial (6)
    return rol === 0 || rol === 1 || rol === 6;
  }

  // Obtener las columnas a mostrar según el rol
  getDisplayedColumns(): string[] {
    return this.mostrarColumnaAcciones() ? this.displayedColumns : this.displayedColumnsWithoutActions;
  }

  // Cancelar instrumento (cambiar estatus a cancelado) con motivo obligatorio
  async cancelarInstrumento(row: SPPronatProductoresConAsignacionDetalleDTO) {
    const { value: motivo } = await Swal.fire({
      title: 'Cancelar asignación',
      html: `¿Está seguro de cancelar la asignación del productor <b>${row.cNombreProductor}</b>?<br><br>
             El estatus del instrumento cambiará a <b>Cancelado</b> pero los datos se conservarán.`,
      icon: 'question',
      input: 'textarea',
      inputLabel: 'Motivo de cancelación (obligatorio)',
      inputPlaceholder: 'Ingrese el motivo de la cancelación...',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No',
      inputValidator: (value) => {
        if (!value || value.trim().length === 0) {
          return 'Debe ingresar un motivo de cancelación';
        }
        return null;
      }
    });

    if (motivo) {
      try {
        const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
        const cancelacionData = {
          iCveInstrumentoAsignacion: row.iCveInstrumentoAsignacion!,
          iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
          motivoCancelacion: motivo.trim()
        };

        const response = await firstValueFrom(
          this.instrumentosService.CancelarInstrumento(cancelacionData)
        );

        if (!response.status || !response.value) {
          throw new Error(response.msg || 'Error al cancelar el instrumento');
        }

        await Swal.fire({
          title: '¡Cancelación exitosa!',
          text: `La asignación del productor ${row.cNombreProductor} ha sido cancelada.`,
          icon: 'success',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Aceptar'
        });

        this.loadProductoresAsignados();
        this.loadKPIsGlobales();
      } catch (error: any) {
        console.error('Error al cancelar instrumento:', error);
        await Swal.fire({
          title: 'Error',
          text: error.message || 'No se pudo cancelar el instrumento',
          icon: 'error',
          confirmButtonColor: '#d33',
          confirmButtonText: 'Aceptar'
        });
      }
    }
  }

  // Reactivar asignación cancelada validando límite de 30 para técnicos
  async reactivarAsignacion(row: SPPronatProductoresConAsignacionDetalleDTO) {
    const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = usuario?.iCveRol;

    // Validar límite solo para técnicos (roles 0 y 6 no tienen límite)
    if (rolUsuario === 1) { // Si es técnico
      const tecnico: PRONATTecnicoDTO = {
        iCveTecnico: usuario.iCveTecnico,
        iCveEntidadFederativa: usuario.iCveEntidadFederativa,
        iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
      };

      try {
        const response = await firstValueFrom(
          this._reportesService.SP_PRONAT_ProductoresConAsignacion_Detalle(tecnico)
        );

        if (response.status && response.value) {
          // Contar instrumentos no cancelados
          const instrumentosActivos = response.value.filter(
            d => d.iCveCatEstatusAsignacion !== undefined &&
              d.iCveCatEstatusAsignacion !== 0 &&
              d.iCveCatEstatusAsignacion !== 4
          ).length;

          if (instrumentosActivos >= this.LIMITE_ASIGNACIONES_TECNICO) {
            await Swal.fire({
              title: 'Límite alcanzado',
              html: `
                <p>Ha alcanzado el límite de <strong>${this.LIMITE_ASIGNACIONES_TECNICO} instrumentos</strong> activos.</p>
                <p>Actualmente tiene: <strong>${instrumentosActivos}</strong> instrumentos activos.</p>
                <p class="text-info">Para reactivar esta asignación, primero debe cancelar otro instrumento.</p>
              `,
              icon: 'warning',
              confirmButtonColor: '#3085d6',
              confirmButtonText: 'Entendido'
            });
            return;
          }
        }
      } catch (error) {
        console.error('Error al validar límite:', error);
      }
    }

    // Confirmar reactivación
    const confirmed = await Swal.fire({
      title: '¿Reactivar asignación?',
      html: `
        <p>¿Está seguro que desea reactivar la asignación del productor:</p>
        <strong>${row.cNombreProductor}</strong>?
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, reactivar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmed.isConfirmed) {
      try {
        const reactivarDTO = {
          iCveInstrumentoAsignacion: row.iCveInstrumentoAsignacion,
          iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
          iCveRolUsuario: rolUsuario
        };

        const response = await firstValueFrom(
          this._productoresService.PRONAT_ReactivarAsignacionInstrumento(reactivarDTO)
        );

        if (response.status) {
          await Swal.fire({
            title: '¡Reactivación exitosa!',
            text: 'La asignación ha sido reactivada correctamente.',
            icon: 'success',
            confirmButtonColor: '#3085d6',
            confirmButtonText: 'Aceptar'
          });
          this.loadProductoresAsignados();
          this.loadKPIsGlobales();
        } else {
          throw new Error(response.msg || 'Error al reactivar la asignación');
        }
      } catch (error: any) {
        console.error('Error al reactivar asignación:', error);
        await Swal.fire({
          title: 'Error',
          text: error.error?.mensaje || error.message || 'No se pudo reactivar la asignación',
          icon: 'error',
          confirmButtonColor: '#d33',
          confirmButtonText: 'Aceptar'
        });
      }
    }
  }

  limpiarFiltros(): void {
    this.filtroTecnico = '';
    this.filtroProductor = '';
    this.filtroEstado = '';
    this.filtroMunicipio = '';
    this.filtroAnio = '';
    this.filtroMes = '';
    this.filtroCultivo = '';
    this.filtroAsignacion = '';
    this.aplicarFiltros();
  }

  // Cargar catálogos de cultivo
  async cargarCatalogosCultivo(): Promise<void> {
    try {
      const categorias = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo());
      this.lista_CatCategoriaCultivo = categorias.value || [];
      
      // Cargar todos los cultivos para el filtro
      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistemaCompleto());
      this.lista_CatCultivoSistema = cultivos.value || [];
    } catch (error) {
      console.error('Error al cargar catálogos de cultivo:', error);
    }
  }

  // Mapear cultivos a sus iconos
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

  esAdmin(): boolean {
    const datosUsuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const rolUsuario = datosUsuario?.iCveRol;
    return rolUsuario === 0 || rolUsuario === 6;
  }

  async mostrarMensajeEnDesarrollo(row: SPPronatProductoresConAsignacionDetalleDTO): Promise<void> {

    const confirmed = await Swal.fire({
      title: '¿Esta seguro que desea eliminar el instrumento?',
      html: `
        <p>Esta acción eliminará completamente el instrumento.</p>        
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmed.isConfirmed) {
      try {
        const usuario = this.utilidadService.obtenerSesionUsuarioStorage();
        const eliminarDTO = {
          iIdInstrumento: row.iIdInstrumento,
          iCveInstrumentoAsignacion: row.iCveInstrumentoAsignacion,
          iCveCultivoSistema: row.iCveCultivoSistema,
          iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
          forzarEliminacion: true
        };

        const response = await firstValueFrom(
          this.instrumentosService.EliminarInstrumentoFisico(eliminarDTO)
        );

        if (response.status) {
          await Swal.fire({
            title: '¡Eliminación exitosa!',
            text: 'El instrumento ha sido eliminado correctamente.',
            icon: 'success',
            confirmButtonColor: '#3085d6',
            confirmButtonText: 'Aceptar'
          });
          this.loadProductoresAsignados();
          this.loadKPIsGlobales();
        } else {
          throw new Error(response.msg || 'Error al eliminar el instrumento');
        }
      } catch (error: any) {
        console.error('Error al eliminar instrumento:', error);
        await Swal.fire({
          title: 'Error',
          text: error.error?.mensaje || error.message || 'No se pudo eliminar el instrumento',
          icon: 'error',
          confirmButtonColor: '#d33',
          confirmButtonText: 'Aceptar'
        });
      }


    }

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
