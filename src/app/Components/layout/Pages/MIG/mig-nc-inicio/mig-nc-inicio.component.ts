import { Component, OnInit, ViewChild, ViewChildren, QueryList, AfterViewInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { DASHService } from 'src/app/Services/dash.service';
import { DASHFiltrosDTO } from 'src/app/Interfaces/dash-filtros-dto';
import { ResponseApi } from 'src/app/Interfaces/response-api';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { lastValueFrom, Subject, Subscription, takeUntil } from 'rxjs';
import { EChartsOption } from 'echarts';
import { ModalECAComponent } from '../../PRONAT/Modales/modal-eca/modal-eca.component';
import { ECASService } from 'src/app/Services/ecas.service';



@Component({
    selector: 'app-mig-nc-inicio',
    templateUrl: './mig-nc-inicio.component.html',
    styleUrls: ['./mig-nc-inicio.component.css'],
    standalone: false
})
export class MIGNCInicioComponent implements OnInit, AfterViewInit, OnDestroy {
  usuario: any;

  // Executive Dashboard
  selectedCultivosExec: string[] = [];
  selectedEntidadesExec: string[] = [];
  entidadOptions: string[] = [];
  
  // Getter para verificar si el rol tiene restricción de cultivo
  get isRolConRestriccionCultivo(): boolean {
    return [9, 10, 11].includes(this.usuario?.iCveRol);
  }
  executiveKPIs = {
    totalTecnicos: 0,
    totalECAs: 0,
    totalProductores: 0,
    totalEntidades: 0
  };
  crossTableCultivos: string[] = [];
  displayedColumnsCrossTable: string[] = [];
  crossTableDataSource = new MatTableDataSource<any>([]);
  crossTableMaxCultivos: number = 15; // -1 = todos
  @ViewChild('crossTablePaginator') crossTablePaginator!: MatPaginator;
  @ViewChild('crossTableSort') crossTableSort!: MatSort;
  // Tabla simplificada de totales por entidad (sin desglose por cultivo)
  summaryTableDataSource = new MatTableDataSource<any>([]);
  summaryTableDisplayedColumns: string[] = ['entidad', 'productores', 'productoresAction', 'ecas', 'ecasAction', 'tecnicos', 'tecnicosAction'];
  @ViewChild('summaryTablePaginator') summaryTablePaginator!: MatPaginator;
  @ViewChild('summaryTableSort') summaryTableSort!: MatSort;
  // Tabla resumen productores por entidad
  resumenProductoresDataSource = new MatTableDataSource<any>([]);
  resumenProductoresDisplayedColumns: string[] = ['cDescEntidadFederativa', 'iProductores', 'iAsignados', 'iVerificados'];
  @ViewChild('resumenProductoresPaginator') resumenProductoresPaginator!: MatPaginator;
  @ViewChild('resumenProductoresSort') resumenProductoresSort!: MatSort;
  // Nuevo dataset para tablero ejecutivo (Entidad-Cultivo)
  entidadCultivoData: any[] = [];
  filteredEntidadCultivoCache: any[] = [];
  // Datos de productores asignados/verificados por entidad
  productoresEntidadData: any[] = [];
  // Iconos por cultivo (normalizados sin acentos)
  cultivoIconMap: Record<string, string> = {
    'ARROZ': 'assets/icons/cultivos/arroz.svg',
    'AMARANTO': 'assets/icons/cultivos/amaranto.svg',
    'MAIZ': 'assets/icons/cultivos/maiz.svg',
    'FRIJOL': 'assets/icons/cultivos/frijol.svg',
    'SORGO': 'assets/icons/cultivos/sorgo.svg',
    'CHIA': 'assets/icons/cultivos/chia.svg',
    'TRIGOHARINERO': 'assets/icons/cultivos/trigoharinero.svg',
    'JITOMATE': 'assets/icons/cultivos/jitomate.svg',
    'CEBOLLA': 'assets/icons/cultivos/cebolla.svg',
    'CHILE': 'assets/icons/cultivos/chile.svg',
    'LECHE': 'assets/icons/cultivos/leche.svg',
    'MIEL': 'assets/icons/cultivos/miel.svg',
    'CANA': 'assets/icons/cultivos/cana.svg',
    'CAFE': 'assets/icons/cultivos/cafe.svg',
    'CACAO': 'assets/icons/cultivos/cacao.svg',
    'CEBADA': 'assets/icons/cultivos/cebada.svg',
    'MILPA': 'assets/icons/cultivos/milpa.svg',
    'OTRO': 'assets/icons/cultivos/otro.svg',
    'AVENA': 'assets/icons/cultivos/avena.svg',
    'BIOINSUMOS': 'assets/icons/cultivos/bioinsumos.svg'
  };

  // Tabla: Top Cultivos por Entidad
  cultivosDataSource = new MatTableDataSource<any>([]);
  cultivosDisplayedColumns: string[] = [
    'cDescEntidadFederativa',
    'Cultivo1', 'Cultivo2', 'Cultivo3', 'Cultivo4', 'Cultivo5', 'Cultivo6', 'Cultivo7', 'Cultivo8', 'Cultivo9', 'Cultivo10', 'Cultivo11', 'iTotalGeneral'
  ];
  cultivosAllData: any[] = [];
  cultivoOptions: string[] = [];
  selectedCultivos: string[] = [];
  private selectedCultivosSet: Set<string> = new Set<string>();

  // Color palette for cultivars (chips and cell highlights)
  private cultivoPalette: string[] = [
    '#2196F3', // blue bright
    '#4CAF50', // green bright
    '#F44336', // red bright
    '#FF9800', // orange bright
    '#9C27B0', // purple bright
    '#00BCD4', // cyan bright
    '#795548', // brown
    '#E91E63', // pink bright
    '#607D8B', // blue grey
    '#CDDC39', // lime
    '#FF5722', // deep orange
    '#009688'  // teal
  ];
  globalTextFilter = '';
  footerTotals: any = {};
  cultivoSummary: Array<{ cultivo: string; total: number; colorIndex: number }> = [];
  @ViewChild('cultivosPaginator') cultivosPaginator!: MatPaginator;
  @ViewChild('cultivosSort') cultivosSort!: MatSort;

  loadingConteos = false;
  loadingCultivos = false;

  private destroy$ = new Subject<void>();
  private sessionSubscription: Subscription;

  constructor(
    private dashService: DASHService,
    private _UtilidadService: UtilidadService,
    private dialog: MatDialog
  ) {
    // Suscribirse a notificaciones de cambio de sesión
    this.sessionSubscription = this._UtilidadService.getNotificationObservable()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onSessionChange();
      });
  }

  ngOnInit(): void {
    this.usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    this.loadCultivos();
    this.loadEntidadCultivoData();
    this.loadProductoresEntidadData();
  }

  ngAfterViewInit(): void {
    // Ensure paginator and sort attached even if data arrives later/earlier
    this.cultivosDataSource.paginator = this.cultivosPaginator;
    this.cultivosDataSource.sort = this.cultivosSort;
    this.crossTableDataSource.paginator = this.crossTablePaginator;
    this.crossTableDataSource.sort = this.crossTableSort;
    this.summaryTableDataSource.paginator = this.summaryTablePaginator;
    this.summaryTableDataSource.sort = this.summaryTableSort;
    this.resumenProductoresDataSource.paginator = this.resumenProductoresPaginator;
    this.resumenProductoresDataSource.sort = this.resumenProductoresSort;
    // Configure filter for cross table
    this.crossTableDataSource.filterPredicate = (record, filter) => {
      const term = filter.trim().toLowerCase();
      return record.entidad?.toLowerCase().includes(term) || false;
    };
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
    this.cultivosDataSource.data = [];
    this.cultivosAllData = [];
    this.cultivoOptions = [];
    this.selectedCultivos = [];
    this.selectedCultivosSet.clear();
    this.globalTextFilter = '';
    this.footerTotals = {};
    this.cultivoSummary = [];
    this.entidadCultivoData = [];
    this.filteredEntidadCultivoCache = [];
    this.crossTableDataSource.data = [];
    this.resumenProductoresDataSource.data = [];
    this.productoresEntidadData = [];

    // Recargar datos del nuevo usuario si existe
    const nuevoUsuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    if (nuevoUsuario) {
      this.usuario = nuevoUsuario;
      this.loadCultivos();
      this.loadEntidadCultivoData();
      this.loadProductoresEntidadData();
    }
  }

  private buildFiltro(): DASHFiltrosDTO {
    return {
      iTipoConsulta: 1,
      iTipoObjeto: 1,
      iCveRegion: null,
      iCveEntidadFederativa: this.usuario?.iCveEntidadFederativa ?? null,
      iCveCultivoFiltro: null,
      iCveUsuario: this.usuario?.iCveUsuario ?? null
    };
  }

  async loadCultivos(): Promise<void> {
    this.loadingCultivos = true;
    try {
      const filtro = this.buildFiltro();
      const resp: ResponseApi = await lastValueFrom(this.dashService.PRONAT_ObtenerTopCultivosPorEntidadActivos(filtro));
      const raw = Array.isArray(resp.value) ? resp.value : [];
      const transformed = raw.map(r => this.transformCultivosRow(r));
      this.cultivosAllData = transformed;
      this.buildCultivoOptions();
      
      // Seleccionar cultivos según el rol
      if ([9, 10, 11].includes(this.usuario?.iCveRol)) {
        // Ya se filtró en buildCultivoOptions, solo seleccionar
        this.selectedCultivos = this.cultivoOptions.slice();
      } else {
        // Seleccionar todos los cultivos al inicio
        this.selectedCultivos = this.cultivoOptions.slice();
      }
      
      this.selectedCultivosSet = new Set(this.selectedCultivos);
      this.applyCultivosFilters();
      this.cultivosDataSource.paginator = this.cultivosPaginator;
      this.cultivosDataSource.sort = this.cultivosSort;
      this.cultivosDataSource.sortingDataAccessor = (item, property) => {
        if (property.startsWith('Cultivo')) {
          const val = item[property];
          if (!val) return 0;
          const parts = val.split(':');
          return parts.length > 1 ? parseInt(parts[1], 10) : 0;
        }
        if (property === 'iTotalGeneral') return item.iTotalGeneral || 0;
        return item[property];
      };
      this.cultivosDataSource.filterPredicate = (record, filter) => true; // manual filtering

      // Update executive dashboard after loading cultivos
      this.computeExecutiveData();
    } catch (e) {
      // noop
    } finally {
      this.loadingCultivos = false;
    }
  }

  async loadEntidadCultivoData(): Promise<void> {
    try {
      const resp: ResponseApi = await lastValueFrom(this.dashService.PRONAT_ObtenerConteosEntidadCultivoActivos());
      const rows = Array.isArray(resp.value) ? resp.value : [];
      // Normalizar claves esperadas incluyendo instrumentos y verificaciones
      this.entidadCultivoData = rows.map(r => ({
        iCveEntidadFederativa: r.iCveEntidadFederativa,
        cDescEntidadFederativa: r.cDescEntidadFederativa,
        iCveCultivoSistema: r.iCveCultivoSistema,
        cCultivo: r.cCultivo,
        iProductores: parseInt(r.iProductores, 10) || 0,
        iProductoresUnicos: parseInt(r.iProductoresUnicos, 10) || 0,  // ✅ NUEVO: Productores únicos por entidad
        iECAs: parseInt(r.iECAs, 10) || 0,
        iTecnicos: parseInt(r.iTecnicos, 10) || 0,
        iInstrumentos: parseInt(r.iInstrumentos, 10) || 0,
        iVerificaciones: parseInt(r.iVerificaciones, 10) || 0,
        iTotalGeneral: parseInt(r.iTotalGeneral, 10) || ((parseInt(r.iProductores, 10) || 0) + (parseInt(r.iECAs, 10) || 0) + (parseInt(r.iTecnicos, 10) || 0))
      }));
      this.buildEntidadOptions();
      this.buildCultivoOptionsFromEntidadCultivo();
      this.computeExecutiveData();
    } catch (e) {
      // noop
    }
  }

  async loadProductoresEntidadData(): Promise<void> {
    try {
      const filtro = this.buildFiltro();
      const resp: ResponseApi = await lastValueFrom(this.dashService.PRONAT_ObtenerConteosPorEntidadActivos(filtro));
      const rows = Array.isArray(resp.value) ? resp.value : [];
      // Normalizar: El SP devuelve iProductores (total), iInstrumentos (asignados) e iProductoresVerificados (verificados) por entidad
      this.productoresEntidadData = rows.map(r => ({
        iCveEntidadFederativa: r.iCveEntidadFederativa,
        cDescEntidadFederativa: r.cDescEntidadFederativa || r.cEntidad || r.Entidad || '',
        iProductores: parseInt(r.iProductores, 10) || 0,
        iAsignados: parseInt(r.iInstrumentos, 10) || 0,
        iVerificados: parseInt(r.iProductoresVerificados, 10) || 0
      }));
      this.computeExecutiveData();
    } catch (e) {
      // noop
    }
  }

  private transformCultivosRow(r: any) {
    // Map keys case-insensitively to be resilient to backend variations
    const keyMap: Record<string, string> = {};
    Object.keys(r || {}).forEach(k => keyMap[k.toLowerCase()] = k);

    const getVal = (base: string, i?: number) => {
      const candidates = i !== undefined
        ? [
          `${base}${i}`,
          `${base}_${i}`,
          `${base}${i.toString().padStart(2, '0')}`
        ]
        : [base];
      for (const c of candidates) {
        const real = keyMap[c.toLowerCase()];
        if (real !== undefined) return r[real];
      }
      return undefined;
    };

    const row: any = {
      cDescEntidadFederativa: getVal('cDescEntidadFederativa') ?? r.cDescEntidadFederativa ?? r.entidad ?? '',
      iTotalGeneral: parseInt(getVal('iTotalGeneral') ?? r.iTotalGeneral ?? r.total ?? 0, 10) || 0
    };
    for (let i = 1; i <= 11; i++) {
      const cultivo = getVal('cCultivo', i) ?? getVal('cDescCultivo', i) ?? '';
      const conteoRaw = getVal('iConteo', i) ?? getVal('conteo', i) ?? getVal('iCantidad', i) ?? 0;
      const conteo = parseInt(conteoRaw, 10) || 0;
      row[`Cultivo${i}`] = cultivo ? `${cultivo}:${conteo}` : '';
    }
    return row;
  }

  private computeFooterTotals(data: any[]): void {
    const totals: any = { cDescEntidadFederativa: 'TOTAL' };
    for (let i = 1; i <= 11; i++) {
      let sum = 0;
      data.forEach(r => {
        const val = r[`Cultivo${i}`];
        if (val) {
          const parts = val.split(':');
          const count = parts.length > 1 ? parseInt(parts[1], 10) : 0;
          sum += isNaN(count) ? 0 : count;
        }
      });
      totals[`Cultivo${i}`] = sum;
    }
    totals.iTotalGeneral = data.reduce((acc, r) => acc + (r.iTotalGeneral || 0), 0);
    this.footerTotals = totals;
  }

  // Cross-table filter (kept for the Resumen Cruzado text input)
  applyCrossTableFilter(value: string) { this.crossTableDataSource.filter = value.trim().toLowerCase(); }

  private buildCultivoOptions(): void {
    const set = new Set<string>();
    this.cultivosAllData.forEach(r => {
      for (let i = 1; i <= 11; i++) {
        const val = r[`Cultivo${i}`];
        if (val) {
          const [name] = val.split(':');
          if (name) set.add(name);
        }
      }
    });
    
    // Si el rol es 9, 10 u 11, filtrar las opciones de cultivo
    let allCultivos = Array.from(set).sort((a, b) => a.localeCompare(b));
    
    if ([9, 10, 11].includes(this.usuario?.iCveRol)) {
      const cultivoPermitidoMap: Record<number, string> = {
        9: 'LECHE',
        10: 'MIEL',
        11: 'BIOINSUMOS'
      };
      const cultivoPermitido = cultivoPermitidoMap[this.usuario.iCveRol];
      
      // Filtrar solo el cultivo permitido
      this.cultivoOptions = allCultivos.filter(c => c.toUpperCase() === cultivoPermitido);
    } else {
      this.cultivoOptions = allCultivos;
    }
  }

  private buildCultivoOptionsFromEntidadCultivo(): void {
    if (!this.entidadCultivoData.length) return;
    const set = new Set<string>();
    this.entidadCultivoData.forEach(r => { if (r.cCultivo) set.add(r.cCultivo); });
    
    // Si el rol es 9, 10 u 11, solo mostrar el cultivo permitido
    if ([9, 10, 11].includes(this.usuario?.iCveRol)) {
      const cultivoPermitidoMap: Record<number, number> = {
        9: 11,  // LECHE
        10: 12, // MIEL
        11: 21  // BIOINSUMOS
      };
      const iCveCultivoPermitido = cultivoPermitidoMap[this.usuario.iCveRol];
      
      // Filtrar entidadCultivoData para solo incluir el cultivo permitido
      this.entidadCultivoData = this.entidadCultivoData.filter(r => r.iCveCultivoSistema == iCveCultivoPermitido);
      
      // Reconstruir el set solo con el cultivo permitido
      set.clear();
      this.entidadCultivoData.forEach(r => { if (r.cCultivo) set.add(r.cCultivo); });
      
      // Solo usar datos del SP nuevo para filtros ejecutivos
      this.cultivoOptions = Array.from(set).sort((a, b) => a.localeCompare(b));
      
      // Forzar selección automática del cultivo permitido
      this.selectedCultivos = this.cultivoOptions.slice();
      this.selectedCultivosSet = new Set(this.selectedCultivos);
      this.selectedCultivosExec = this.selectedCultivos.slice();
    } else {
      // Solo usar datos del SP nuevo para filtros ejecutivos
      this.cultivoOptions = Array.from(set).sort((a, b) => a.localeCompare(b));
    }
  }

  onCultivosChange(selected: string[]) {
    this.selectedCultivos = selected || [];
    this.selectedCultivosSet = new Set(this.selectedCultivos);
    // Sincronizar con filtros ejecutivos
    this.selectedCultivosExec = this.selectedCultivos.slice();
    this.applyCultivosFilters();
  }

  clearCultivosSelection() {
    // When clearing the top selection, select ALL cultivos instead of empty
    this.selectedCultivos = this.cultivoOptions.slice();
    this.selectedCultivosSet = new Set(this.selectedCultivos);
    // Synchronize with executive filters so both controls reflect 'all'
    this.selectedCultivosExec = this.selectedCultivos.slice();
    this.applyCultivosFilters();
  }

  private applyCultivosFilters(): void {
    console.log('=== DEBUG applyCultivosFilters ===');
    console.log('selectedCultivosExec:', this.selectedCultivosExec);
    console.log('selectedEntidadesExec:', this.selectedEntidadesExec);
    let data = this.cultivosAllData;
    // Filter by selected Entidades (if any)
    if (this.selectedEntidadesExec && this.selectedEntidadesExec.length) {
      const entidadesSet = new Set(this.selectedEntidadesExec.map(e => (e || '').toString().trim()));
      data = data.filter(r => entidadesSet.has((r.cDescEntidadFederativa || '').toString().trim()));
    }
    // Cultivo multi-select filter (applies across all cultivo columns)
    if (this.selectedCultivos && this.selectedCultivos.length) {
      data = data.filter(r => {
        for (let i = 1; i <= 11; i++) {
          const val = r[`Cultivo${i}`];
          if (val) {
            const [name] = val.split(':');
            if (this.selectedCultivos.includes(name)) return true;
          }
        }
        return false;
      });
    }

    // If there is a residual global text filter (not used in UI anymore), apply it
    if (this.globalTextFilter) {
      const term = this.globalTextFilter;
      data = data.filter(record => this.cultivosDisplayedColumns.some(col => {
        const v = record[col];
        return v && v.toString().toLowerCase().includes(term);
      }));
    }

    this.cultivosDataSource.data = data;
    if (this.cultivosPaginator) this.cultivosPaginator.firstPage();
    this.computeFooterTotals(data);
    this.computeCultivoSummary(data);
  }

  isCellCultivoSelected(cellValue: string): boolean {
    if (!cellValue || this.selectedCultivosSet.size === 0) return false;
    const name = cellValue.split(':')[0];
    return this.selectedCultivosSet.has(name);
  }

  cultivoColorIndex(name: string): number {
    if (!name) return 0;
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return hash % this.cultivoPalette.length;
  }

  cultivoColorIndexFromValue(cellValue: string): number {
    const name = cellValue ? cellValue.split(':')[0] : '';
    return this.cultivoColorIndex(name);
  }

  private computeCultivoSummary(data: any[]): void {
    const summary: Array<{ cultivo: string; total: number; colorIndex: number }> = [];
    if (this.selectedCultivosSet.size === 0) {
      this.cultivoSummary = [];
      return;
    }
    this.selectedCultivos.forEach(name => {
      let total = 0;
      data.forEach(r => {
        for (let i = 1; i <= 11; i++) {
          const val = r[`Cultivo${i}`];
          if (!val) continue;
          const [n, countStr] = val.split(':');
          if (n === name) total += parseInt(countStr, 10) || 0;
        }
      });
      summary.push({ cultivo: name, total, colorIndex: this.cultivoColorIndex(name) });
    });
    // sort desc by total
    summary.sort((a, b) => b.total - a.total);
    this.cultivoSummary = summary;
  }

  exportCultivosCSV(): void {
    const headers = ['Entidad Federativa', 'Cultivo1', 'Cultivo2', 'Cultivo3', 'Cultivo4', 'Cultivo5', 'Cultivo6', 'Cultivo7', 'Cultivo8', 'Cultivo9', 'Cultivo10', 'Cultivo11', 'Total'];
    const data = this.cultivosDataSource.data;
    const lines = [headers.join(',')];
    data.forEach((r: any) => {
      const row = [
        r.cDescEntidadFederativa,
        r.Cultivo1, r.Cultivo2, r.Cultivo3, r.Cultivo4, r.Cultivo5,
        r.Cultivo6, r.Cultivo7, r.Cultivo8, r.Cultivo9, r.Cultivo10, r.Cultivo11,
        r.iTotalGeneral
      ].map((v: any) => `"${(v ?? '').toString().replace(/"/g, '""')}"`).join(',');
      lines.push(row);
    });
    this.downloadCsv(lines.join('\r\n'), 'TopCultivosPorEntidad.csv');
  }

  exportResumenCultivosCSV(): void {
    const headers = ['Cultivo', 'Total'];
    const lines = [headers.join(',')];
    this.cultivoSummary.forEach(item => {
      const row = [item.cultivo, item.total]
        .map((v: any) => `"${(v ?? '').toString().replace(/"/g, '""')}"`).join(',');
      lines.push(row);
    });
    this.downloadCsv(lines.join('\r\n'), 'ResumenCultivosSeleccionados.csv');
  }

  private downloadCsv(content: string, filename: string) {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  // Executive Dashboard Methods
  private buildEntidadOptions(): void {
    const set = new Set<string>();
    this.entidadCultivoData.forEach(r => { if (r.cDescEntidadFederativa) set.add(r.cDescEntidadFederativa); });
    this.entidadOptions = Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  onExecutiveFiltersChange(): void {
    // Sincronizar con tabla Top Cultivos
    this.selectedCultivos = this.selectedCultivosExec.slice();
    this.selectedCultivosSet = new Set(this.selectedCultivos);
    this.applyCultivosFilters();
    this.computeExecutiveData();
  }

  clearExecutiveFilters(type: 'cultivos' | 'entidades'): void {
    if (type === 'cultivos') {
      this.selectedCultivosExec = [];
      // Sincronizar con tabla Top Cultivos
      this.selectedCultivos = [];
      this.selectedCultivosSet.clear();
      this.applyCultivosFilters();
    } else {
      this.selectedEntidadesExec = [];
    }
    this.computeExecutiveData();
  }

  shouldGreyCultivoChip(cultivo: string): boolean {
    return this.selectedCultivosExec.length > 0 && !this.selectedCultivosExec.includes(cultivo);
  }

  selectedCultivo(cultivo: string): boolean {
    return this.selectedCultivosExec.length > 0 && this.selectedCultivosExec.includes(cultivo);
  }

  private normalizeCultivo(name: string): string {
    return (name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, '').trim();
  }

  getCultivoIcon(name: string): string {
    const key = this.normalizeCultivo(name);
    return this.cultivoIconMap[key] || 'assets/icons/cultivos/default.svg';
  }

  hasActiveFilters(): boolean {
    return this.selectedCultivosExec.length > 0 || this.selectedEntidadesExec.length > 0;
  }

  private computeExecutiveData(): void {
    const entidadesSet = new Set(this.selectedEntidadesExec.map(e => (e || '').toLowerCase().trim()));
    const cultivosSet = new Set(this.selectedCultivosExec.map(c => (c || '').toLowerCase().trim()));

    // Usar dataset entidad-cultivo si existe
    const baseRows = this.entidadCultivoData.length ? this.entidadCultivoData : [];
    if (!baseRows.length) {
      // Fallback a lógica anterior si aún no se cargó nuevo dataset
      return;
    }

    let filtered = baseRows.filter(r => {
      const entidadOk = entidadesSet.size === 0 || entidadesSet.has((r.cDescEntidadFederativa || '').toLowerCase().trim());
      if (!entidadOk) return false;
      if (cultivosSet.size === 0) return true;
      return cultivosSet.has((r.cCultivo || '').toLowerCase().trim());
    });

    // ✅ CORREGIDO: Agrupar por entidad para métricas SIN duplicar productores
    const entidadMap: Record<string, { tecnicos: number; ecas: number; productoresUnicos: number; }> = {};
    filtered.forEach(r => {
      const key = r.cDescEntidadFederativa;
      if (!entidadMap[key]) {
        entidadMap[key] = { 
          tecnicos: 0, 
          ecas: 0, 
          productoresUnicos: r.iProductoresUnicos || 0  // ✅ Usar el valor único por entidad (mismo para todas las filas de la entidad)
        };
      }
      entidadMap[key].tecnicos += r.iTecnicos;
      entidadMap[key].ecas += r.iECAs;
      // ✅ NO sumar productores por fila, ya tenemos el valor único por entidad
    });

    this.executiveKPIs.totalTecnicos = Object.values(entidadMap).reduce((a, b) => a + b.tecnicos, 0);
    this.executiveKPIs.totalECAs = Object.values(entidadMap).reduce((a, b) => a + b.ecas, 0);
    this.executiveKPIs.totalProductores = Object.values(entidadMap).reduce((a, b) => a + b.productoresUnicos, 0);  // ✅ CORREGIDO
    this.executiveKPIs.totalEntidades = Object.keys(entidadMap).length;

    // Cache
    this.filteredEntidadCultivoCache = filtered;

    // Construir tabla cruzada a partir de filtered
    this.buildCrossTableFromEntidadCultivo(filtered);

    // Construir tabla simplificada de totales
    this.buildSummaryTable(filtered);

    // Construir tabla resumen de productores (asignados/verificados)
    this.buildResumenProductoresTable(filtered);
  }

  private buildCrossTableFromEntidadCultivo(rows: any[]): void {
    const cultivosSetFilter = new Set(this.selectedCultivosExec.map(c => (c || '').toLowerCase().trim()));
    // Obtener cultivos únicos dentro del filtro
    const allCultivosSet = new Set<string>();
    rows.forEach(r => {
      if (!r.cCultivo) return;
      if (cultivosSetFilter.size && !cultivosSetFilter.has((r.cCultivo || '').toLowerCase().trim())) return;
      allCultivosSet.add(r.cCultivo);
    });
    const sortedCultivos = Array.from(allCultivosSet).sort((a, b) => a.localeCompare(b));
    if (this.crossTableMaxCultivos > 0) {
      this.crossTableCultivos = sortedCultivos.slice(0, this.crossTableMaxCultivos);
    } else {
      this.crossTableCultivos = sortedCultivos; // mostrar todos
    }
    const entidadMap: Record<string, any> = {};
    rows.forEach(r => {
      if (!r.cCultivo) return;
      if (cultivosSetFilter.size && !cultivosSetFilter.has((r.cCultivo || '').toLowerCase().trim())) return;
      const ent = r.cDescEntidadFederativa;
      if (!entidadMap[ent]) entidadMap[ent] = { entidad: ent, total: 0, totalECAs: 0, totalTecnicos: 0 };
      if (this.crossTableCultivos.includes(r.cCultivo)) {
        const key = r.cCultivo;
        if (!entidadMap[ent][key]) {
          entidadMap[ent][key] = { productores: 0, ecas: 0, tecnicos: 0 };
        }
        entidadMap[ent][key].productores += (r.iProductores || 0);
        entidadMap[ent][key].ecas += (r.iECAs || 0);
        entidadMap[ent][key].tecnicos += (r.iTecnicos || 0);
        entidadMap[ent].total += (r.iProductores || 0);
        entidadMap[ent].totalECAs += (r.iECAs || 0);
        entidadMap[ent].totalTecnicos += (r.iTecnicos || 0);
      }
    });
    // No limitar a top 15, mostrar todos con paginator
    const allData = Object.values(entidadMap).sort((a, b) => b.total - a.total);
    this.crossTableDataSource.data = allData;
    this.displayedColumnsCrossTable = ['entidad', ...this.crossTableCultivos, 'total'];
    this.crossTableDataSource.paginator = this.crossTablePaginator;
    this.crossTableDataSource.sort = this.crossTableSort;
    // Configure sort accessor for dynamic cultivo columns
    this.crossTableDataSource.sortingDataAccessor = (item: any, property: string) => {
      if (property === 'entidad') return item.entidad;
      if (property === 'total') return item.total;
      if (this.crossTableCultivos.includes(property)) {
        return item[property]?.productores || 0;
      }
      return item[property];
    };
  }

  private buildResumenProductoresTable(rows: any[]): void {
    // Usar datos de PRONAT_ObtenerConteosPorEntidadActivos y aplicar filtros ejecutivos
    const entidadesSet = new Set(this.selectedEntidadesExec.map(e => (e || '').toLowerCase().trim()));

    // Filtrar por entidades seleccionadas si hay filtro activo
    let filtered = this.productoresEntidadData;
    if (entidadesSet.size > 0) {
      filtered = this.productoresEntidadData.filter(r =>
        entidadesSet.has((r.cDescEntidadFederativa || '').toLowerCase().trim())
      );
    }

    const data = filtered.sort((a, b) => a.cDescEntidadFederativa.localeCompare(b.cDescEntidadFederativa));
    this.resumenProductoresDataSource.data = data;
    this.resumenProductoresDataSource.paginator = this.resumenProductoresPaginator;
    this.resumenProductoresDataSource.sort = this.resumenProductoresSort;
  }

  private buildSummaryTable(rows: any[]): void {
    // Agrupar por entidad y sumar totales (sin desglose por cultivo)
    const entidadMap: Record<string, { entidad: string; productores: number; ecas: number; tecnicos: number; total: number }> = {};
    
    rows.forEach(r => {
      const ent = r.cDescEntidadFederativa;
      if (!entidadMap[ent]) {
        entidadMap[ent] = { entidad: ent, productores: 0, ecas: 0, tecnicos: 0, total: 0 };
      }
      entidadMap[ent].productores += (r.iProductores || 0);
      entidadMap[ent].ecas += (r.iECAs || 0);
      entidadMap[ent].tecnicos += (r.iTecnicos || 0);
      entidadMap[ent].total += (r.iProductores || 0) + (r.iECAs || 0) + (r.iTecnicos || 0);
    });

    const data = Object.values(entidadMap).sort((a, b) => b.total - a.total);
    this.summaryTableDataSource.data = data;
    this.summaryTableDataSource.paginator = this.summaryTablePaginator;
    this.summaryTableDataSource.sort = this.summaryTableSort;
  }




  exportCrossTable(): void {
    // Export with detailed breakdown: Entidad, Cultivo1_PROD, Cultivo1_ECA, Cultivo1_TEC, ..., Total_PROD, Total_ECA, Total_TEC
    const cultivoHeaders: string[] = [];
    this.crossTableCultivos.forEach(c => {
      cultivoHeaders.push(`${c}_PROD`, `${c}_ECA`, `${c}_TEC`);
    });
    const headers = ['Entidad', ...cultivoHeaders, 'Total_PROD', 'Total_ECA', 'Total_TEC'];
    const lines = [headers.join(',')];

    const data = this.crossTableDataSource.data;
    data.forEach(row => {
      const cultivoValues: any[] = [];
      this.crossTableCultivos.forEach(c => {
        const cell = row[c];
        if (cell && typeof cell === 'object') {
          cultivoValues.push(cell.productores || 0, cell.ecas || 0, cell.tecnicos || 0);
        } else {
          cultivoValues.push(0, 0, 0);
        }
      });
      const line = [
        row.entidad,
        ...cultivoValues,
        row.total || 0,
        row.totalECAs || 0,
        row.totalTecnicos || 0
      ].map((v: any) => `"${(v ?? '').toString().replace(/"/g, '""')}"`).join(',');
      lines.push(line);
    });
    this.downloadCsv(lines.join('\r\n'), 'TablaResumenCruzado.csv');
  }

  exportResumenProductoresCSV(): void {
    const headers = ['Entidad Federativa', 'Total Productores', 'Productores Asignados', 'Productores Verificados'];
    const lines = [headers.join(',')];
    const data = this.resumenProductoresDataSource.data;
    data.forEach(row => {
      const line = [
        row.cDescEntidadFederativa,
        row.iProductores || 0,
        row.iAsignados || 0,
        row.iVerificados || 0
      ].map((v: any) => `"${(v ?? '').toString().replace(/"/g,'""')}"`).join(',');
      lines.push(line);
    });
    this.downloadCsv(lines.join('\r\n'), 'ResumenProductoresPorEntidad.csv');
  }

  exportSummaryTable(): void {
    const headers = ['Entidad', 'Productores', 'ECAs', 'Técnicos', 'Total'];
    const lines = [headers.join(',')];
    const data = this.summaryTableDataSource.data;
    data.forEach(row => {
      const line = [
        row.entidad,
        row.productores || 0,
        row.ecas || 0,
        row.tecnicos || 0,
        row.total || 0
      ].map((v: any) => `"${(v ?? '').toString().replace(/"/g,'""')}"`).join(',');
      lines.push(line);
    });
    this.downloadCsv(lines.join('\r\n'), 'TotalesPorEntidad.csv');
  }

  onCrossTableMaxCultivosChange(value: any): void {
    if (value === 'todos') {
      this.crossTableMaxCultivos = -1;
    } else {
      const parsed = parseInt(value, 10);
      this.crossTableMaxCultivos = isNaN(parsed) ? 15 : parsed;
    }
    // reconstruir con dataset filtrado actual
    if (this.filteredEntidadCultivoCache && this.filteredEntidadCultivoCache.length) {
      this.buildCrossTableFromEntidadCultivo(this.filteredEntidadCultivoCache);
    } else if (this.entidadCultivoData && this.entidadCultivoData.length) {
      this.buildCrossTableFromEntidadCultivo(this.entidadCultivoData);
    }
  }

  async openProductoresDetail(entidad: string): Promise<void> {
    const entidades = this.selectedEntidadesExec.length ? this.selectedEntidadesExec : [entidad];
    const cultivos = this.selectedCultivosExec.length ? this.selectedCultivosExec : this.cultivoOptions;

    // Open dialog immediately with loading state
    const dialogRef = this.dialog.open(DetalleDialogComponent, {
      width: '98%',
      maxWidth: '1600px',
      maxHeight: '90vh',
      data: {
        title: 'Productores',
        subtitle: `Entidad(es): ${entidades.join(', ')}`,
        columns: [
          { key: 'iCveProductor', label: 'ID' },
          { key: 'cDescEntidadFederativa', label: 'Entidad' },
          { key: 'cCurp', label: 'CURP' },
          { key: 'cNombreCompleto', label: 'Nombre Completo' },
          { key: 'cCultivo', label: 'Cultivo' }
        ],
        dataGroupedByCultivo: {},
        loading: true
      }
    });

    try {
      const filtro: DASHFiltrosDTO = {
        iTipoConsulta: 1,
        iTipoObjeto: 1,
        iCveRegion: null,
        iCveEntidadFederativa: null,
        iCveCultivoFiltro: null,
        iCveUsuario: this.usuario?.iCveUsuario ?? null
      };

      const resp: ResponseApi = await lastValueFrom(this.dashService.PRONAT_ObteneProductoresActivos(filtro));
      let data = Array.isArray(resp.value) ? resp.value : [];

      // Filtrar por entidades seleccionadas
      data = data.filter((row: any) => entidades.includes(row.cDescEntidadFederativa));

      // Agrupar por cultivo (no unir cultivos)
      const dataGroupedByCultivo: Record<string, any[]> = {};
      cultivos.forEach(cultivo => {
        const filtered = data.filter((row: any) => (row.cCultivo || row.cCultivoPrincipal || '').toString() === cultivo);
        if (filtered.length > 0) {
          dataGroupedByCultivo[cultivo] = filtered;
        }
      });

      // Push data into dialog
      if (dialogRef && dialogRef.componentInstance) {
        dialogRef.componentInstance.setDataGroupedByCultivo(dataGroupedByCultivo);
      }
    } catch (e) {
      console.error('Error loading productores:', e);
      if (dialogRef && dialogRef.componentInstance) dialogRef.componentInstance.loading = false;
    }
  }

  async openECAsDetail(entidad: string): Promise<void> {
    const entidades = this.selectedEntidadesExec.length ? this.selectedEntidadesExec : [entidad];
    const cultivos = this.selectedCultivosExec.length ? this.selectedCultivosExec : this.cultivoOptions;

    const dialogRef = this.dialog.open(DetalleDialogComponent, {
      width: '95%',
      maxWidth: '1400px',
      maxHeight: '90vh',
      data: {
        title: 'ECAs',
        subtitle: `Entidad(es): ${entidades.join(', ')}`,
        columns: [
          { key: 'iCveECA', label: 'ID' },
          { key: 'cDescEntidadFederativa', label: 'Entidad' },
          { key: 'cCveECA_SADER', label: 'Clave SADER' },
          { key: 'cCveECA_PRONAT', label: 'Clave PRONAT' },
          { key: 'cNombreECA', label: 'Nombre ECA' },
          { key: 'cCultivoPrincipal', label: 'Cultivo Principal' },
          { key: 'iProductoresAsignados', label: 'Productores' },
          { key: 'iTecnicoAsignados', label: 'Técnicos' }
        ],
        dataGroupedByCultivo: {},
        loading: true
      }
    });

    try {
      const filtro: DASHFiltrosDTO = {
        iTipoConsulta: 1,
        iTipoObjeto: 1,
        iCveRegion: null,
        iCveEntidadFederativa: null,
        iCveCultivoFiltro: null,
        iCveUsuario: this.usuario?.iCveUsuario ?? null
      };

      const resp: ResponseApi = await lastValueFrom(this.dashService.PRONAT_ObteneECASActivos(filtro));
      let data = Array.isArray(resp.value) ? resp.value : [];
      data = data.filter((row: any) => entidades.includes(row.cDescEntidadFederativa));

      const dataGroupedByCultivo: Record<string, any[]> = {};
      cultivos.forEach(cultivo => {
        const filtered = data.filter((row: any) => (row.cCultivoPrincipal || '').toString() === cultivo);
        if (filtered.length > 0) dataGroupedByCultivo[cultivo] = filtered;
      });

      if (dialogRef && dialogRef.componentInstance) {
        dialogRef.componentInstance.setDataGroupedByCultivo(dataGroupedByCultivo);
      }
    } catch (e) {
      console.error('Error loading ECAs:', e);
      if (dialogRef && dialogRef.componentInstance) dialogRef.componentInstance.loading = false;
    }
  }

  async openTecnicosDetail(entidad: string): Promise<void> {
    const entidades = this.selectedEntidadesExec.length ? this.selectedEntidadesExec : [entidad];
    const cultivos = this.selectedCultivosExec.length ? this.selectedCultivosExec : this.cultivoOptions;

    const dialogRef = this.dialog.open(DetalleDialogComponent, {
      width: '95%',
      maxWidth: '1400px',
      maxHeight: '90vh',
      data: {
        title: 'Técnicos',
        subtitle: `Entidad(es): ${entidades.join(', ')}`,
        columns: [
          { key: 'iCveTecnico', label: 'ID' },
          { key: 'cDescEntidadFederativa', label: 'Entidad' },
          { key: 'cCurp', label: 'CURP' },
          { key: 'cNombreCompleto', label: 'Nombre Completo' },
          { key: 'cCultivoPrincipal', label: 'Cultivo Principal' }
        ],
        dataGroupedByCultivo: {},
        loading: true
      }
    });

    try {
      const filtro: DASHFiltrosDTO = {
        iTipoConsulta: 1,
        iTipoObjeto: 1,
        iCveRegion: null,
        iCveEntidadFederativa: null,
        iCveCultivoFiltro: null,
        iCveUsuario: this.usuario?.iCveUsuario ?? null
      };

      const resp: ResponseApi = await lastValueFrom(this.dashService.PRONAT_ObteneTecnicosActivos(filtro));
      let data = Array.isArray(resp.value) ? resp.value : [];
      data = data.filter((row: any) => entidades.includes(row.cDescEntidadFederativa));

      const dataGroupedByCultivo: Record<string, any[]> = {};
      cultivos.forEach(cultivo => {
        const filtered = data.filter((row: any) => (row.cCultivoPrincipal || '').toString() === cultivo);
        if (filtered.length > 0) dataGroupedByCultivo[cultivo] = filtered;
      });

      if (dialogRef && dialogRef.componentInstance) {
        dialogRef.componentInstance.setDataGroupedByCultivo(dataGroupedByCultivo);
      }
    } catch (e) {
      console.error('Error loading técnicos:', e);
      if (dialogRef && dialogRef.componentInstance) dialogRef.componentInstance.loading = false;
    }
  }

  openResumenCruzadoModal(): void {
    this.dialog.open(ResumenCruzadoDialogNC, {
      width: '95%',
      maxWidth: '1600px',
      maxHeight: '90vh',
      data: {
        crossTableDataSource: this.crossTableDataSource,
        crossTableCultivos: this.crossTableCultivos,
        displayedColumnsCrossTable: this.displayedColumnsCrossTable,
        crossTableMaxCultivos: this.crossTableMaxCultivos,
        onCrossTableMaxCultivosChange: this.onCrossTableMaxCultivosChange.bind(this),
        applyCrossTableFilter: this.applyCrossTableFilter.bind(this),
        exportCrossTable: this.exportCrossTable.bind(this)
      }
    });
  }
}

// Dialog Component for Resumen Cruzado NC
@Component({
  selector: 'app-resumen-cruzado-dialog-nc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  template: `
    <div class="cross-table-header" style="padding: 16px 24px; border-bottom: 1px solid #e0e0e0;">
      <h2 style="margin: 0; font-size: 20px; font-weight: 600; color: #22304e; display: flex; align-items: center; gap: 12px;">
        <mat-icon color="primary">table_chart</mat-icon>
        Resumen Cruzado por Entidad y Cultivo
      </h2>
    </div>
    <mat-dialog-content style="padding: 24px;">
      <div style="margin-bottom: 16px; display: flex; gap: 16px; flex-wrap: wrap;">
        <mat-form-field appearance="outline" style="flex: 1; min-width: 200px;">
          <mat-label>Top Cultivos</mat-label>
          <mat-select [(ngModel)]="localMaxCultivos" (selectionChange)="onMaxCultivosChange($event.value)">
            <mat-option [value]="8">Top 8</mat-option>
            <mat-option [value]="15">Top 15</mat-option>
            <mat-option [value]="25">Top 25</mat-option>
            <mat-option value="todos">Todos</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="flex: 2; min-width: 300px;">
          <mat-label>Filtrar Entidad</mat-label>
          <input matInput #filterInput (input)="onFilterChange(filterInput.value)" placeholder="Buscar entidad...">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>
      
      <div class="cross-table-container" style="overflow-x: auto; border: 1px solid #e0e0e0; border-radius: 8px;">
        <table mat-table [dataSource]="data.crossTableDataSource" matSort class="cross-table" style="width: 100%;">
          <ng-container matColumnDef="entidad" sticky>
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="sticky-col" style="background: #f5f5f5; font-weight: 600; padding: 12px 16px;">Entidad</th>
            <td mat-cell *matCellDef="let row" class="sticky-col" style="padding: 12px 16px; border-right: 2px solid #e0e0e0;">{{row.entidad}}</td>
          </ng-container>

          <ng-container *ngFor="let cultivo of data.crossTableCultivos" [matColumnDef]="cultivo">
            <th mat-header-cell *matHeaderCellDef mat-sort-header [title]="cultivo" style="background: #f5f5f5; font-weight: 600; padding: 12px 16px; min-width: 120px;">
              {{cultivo | slice:0:10}}{{cultivo.length > 10 ? '...' : ''}}
            </th>
            <td mat-cell *matCellDef="let row" class="number-cell cross-cell-detail" style="padding: 8px;">
              <div *ngIf="row[cultivo]; else emptyCell" class="cell-breakdown" style="display: flex; flex-direction: column; gap: 4px;">
                <div class="metric-line productores-line" [title]="'Productores'" style="display: flex; align-items: center; gap: 4px; color: #4CAF50;">
                  <span class="metric-icon">👨‍🌾</span>
                  <strong>P:</strong>
                  <span class="metric-value">{{row[cultivo].productores}}</span>
                </div>
                <div class="metric-line ecas-line" [title]="'ECAs'" style="display: flex; align-items: center; gap: 4px; color: #2196F3;">
                  <span class="metric-icon">👥</span>
                  <strong>E:</strong>
                  <span class="metric-value">{{row[cultivo].ecas}}</span>
                </div>
                <div class="metric-line tecnicos-line" [title]="'Técnicos'" style="display: flex; align-items: center; gap: 4px; color: #FF9800;">
                  <span class="metric-icon">🔧</span>
                  <strong>T:</strong>
                  <span class="metric-value">{{row[cultivo].tecnicos}}</span>
                </div>
              </div>
              <ng-template #emptyCell><span class="empty-indicator" style="color: #ccc;">-</span></ng-template>
            </td>
          </ng-container>

          <ng-container matColumnDef="total">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="total-col" style="background: #e3f2fd; font-weight: 700; padding: 12px 16px;">Total</th>
            <td mat-cell *matCellDef="let row" class="total-col number-cell" style="background: #f5f5f5; padding: 8px; font-weight: 600;">
              <div class="cell-breakdown" style="display: flex; flex-direction: column; gap: 4px;">
                <div class="metric-line productores-line" style="color: #4CAF50;"><strong>{{row.total}}</strong></div>
                <div class="metric-line ecas-line" style="color: #2196F3;"><strong>{{row.totalECAs}}</strong></div>
                <div class="metric-line tecnicos-line" style="color: #FF9800;"><strong>{{row.totalTecnicos}}</strong></div>
              </div>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="data.displayedColumnsCrossTable; sticky: true"></tr>
          <tr mat-row *matRowDef="let row; columns: data.displayedColumnsCrossTable" style="border-bottom: 1px solid #e0e0e0;"></tr>
        </table>
      </div>
      <mat-paginator #paginator [pageSize]="15" [pageSizeOptions]="[15, 25, 50, 100]" showFirstLastButtons
                     style="border-top: 2px solid #e0e0e0; margin-top: 0;"></mat-paginator>
    </mat-dialog-content>
    <mat-dialog-actions align="end" style="padding: 16px 24px; border-top: 1px solid #e0e0e0; gap: 12px;">
      <button mat-button mat-dialog-close>Cerrar</button>
      <button mat-raised-button color="primary" (click)="onExport()">
        <mat-icon>download</mat-icon> Exportar CSV
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      max-height: 70vh;
      min-height: 400px;
    }
    .cross-table {
      font-size: 13px;
    }
    .cross-table th {
      text-align: center;
    }
    .cross-table td {
      text-align: center;
    }
    .sticky-col {
      position: sticky;
      left: 0;
      z-index: 10;
      background: white;
    }
    .cross-table tr:hover {
      background: #f9f9f9;
    }
    .metric-line {
      font-size: 12px;
    }
  `]
})
export class ResumenCruzadoDialogNC implements AfterViewInit {
  localMaxCultivos: any;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<ResumenCruzadoDialogNC>
  ) {
    this.localMaxCultivos = data.crossTableMaxCultivos || 15;
  }

  ngAfterViewInit(): void {
    if (this.data.crossTableDataSource) {
      this.data.crossTableDataSource.paginator = this.paginator;
      this.data.crossTableDataSource.sort = this.sort;
    }
  }

  onMaxCultivosChange(value: any): void {
    if (this.data.onCrossTableMaxCultivosChange) {
      this.data.onCrossTableMaxCultivosChange(value);
    }
  }

  onFilterChange(value: string): void {
    if (this.data.applyCrossTableFilter) {
      this.data.applyCrossTableFilter(value);
    }
  }

  onExport(): void {
    if (this.data.exportCrossTable) {
      this.data.exportCrossTable();
    }
  }
}

// Dialog Component for showing details
@Component({
    selector: 'app-detalle-dialog',
    standalone: true,
    imports: [
      CommonModule,
      MatDialogModule,
      MatButtonModule,
      MatIconModule,
      MatTableModule,
      MatPaginatorModule,
      MatSortModule,
      MatTooltipModule,
      MatProgressBarModule,
      MatProgressSpinnerModule
    ],
    template: `
    <div class="cross-table-header" style="padding: 0 24px 8px 24px;">
      <h4>{{data.title}}</h4>
      <div style="margin-left: auto; font-size: 13px; color: #666;">{{data.subtitle}}</div>
    </div>
    <mat-progress-bar *ngIf="loading" mode="indeterminate" color="primary"></mat-progress-bar>
    <mat-dialog-content>
      <div *ngIf="loading" style="text-align:center; padding: 24px; color:#666; display:flex; align-items:center; gap:12px; justify-content:center;">
        <mat-spinner diameter="28"></mat-spinner>
        <div style="font-weight:600;">Cargando...</div>
      </div>
      <div *ngIf="!loading && cultivoKeys.length === 0" style="text-align: center; padding: 40px; color: #999;">
        No hay datos disponibles con los filtros seleccionados.
      </div>
      
      <div *ngFor="let cultivo of cultivoKeys; let i = index" style="margin-bottom: 12px;">
        <div class="cultivo-header" (click)="toggleCultivo(cultivo)" role="button" tabindex="0"
             style="padding: 10px 16px; border-radius: 8px; display:flex; align-items:center; gap:12px; border:1px solid #e8e8e8; background: #fff; cursor: pointer;">
          <mat-icon style="color: #4CAF50; font-size: 28px; width: 28px; height: 28px;">grass</mat-icon>
          <h3 class="cultivo-title" style="margin:0; font-size:16px; font-weight:600;">{{cultivo}}</h3>
          <div style="margin-left:auto; font-size:13px; color:#666;">({{dataSources[i]?.data?.length || 0}} registros)</div>
          <mat-icon style="margin-left:8px; color:#666">{{ expandedMap[cultivo] ? 'expand_less' : 'expand_more' }}</mat-icon>
        </div>

        <div *ngIf="expandedMap[cultivo]" style="overflow-x: auto; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px; margin-top: 0;">
          <table mat-table [dataSource]="dataSources[i]" matSort class="full-width-table">
            <ng-container *ngFor="let col of data.columns" [matColumnDef]="col.key">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>{{col.label}}</th>
              <td mat-cell *matCellDef="let row">{{row[col.key]}}</td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef style="text-align: center; width: 80px;">Acciones</th>
              <td mat-cell *matCellDef="let row" style="text-align: center;">
                <button mat-icon-button color="primary" (click)="viewDetails(row)" matTooltip="Ver detalle">
                  <mat-icon>visibility</mat-icon>
                </button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns; sticky: true"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
          <mat-paginator #paginator [pageSizeOptions]="[15, 25, 50, 100]" [pageSize]="15" showFirstLastButtons
                         style="border-top: 1px solid #e0e0e0;">
          </mat-paginator>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end" style="padding: 16px 24px; border-top: 1px solid #e0e0e0;">
      <button mat-button mat-dialog-close>Cerrar</button>
      <button mat-raised-button color="primary" (click)="exportData()">
        <mat-icon>download</mat-icon> Exportar CSV
      </button>
    </mat-dialog-actions>
  `,
    styles: [`
    mat-dialog-content {
      max-height: 70vh;
      min-height: 300px;
      padding: 0 24px 24px 24px !important;
    }
    .full-width-table {
      width: 100%;
    }
    .full-width-table th {
      background: #f5f5f5;
      font-weight: 600;
      color: #333;
    }
    .full-width-table td, .full-width-table th {
      padding: 12px 16px;
    }
    .full-width-table tr:hover {
      background: #f9f9f9;
    }
    /* Replicate modal title styling to match .cross-table-header h4 from parent styles */
    .cross-table-header h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #22304e;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    /* Cultivo title color and header interactions */
    .cultivo-header { cursor: pointer; }
    .cultivo-title { color: #A08690; }
    .cultivo-header:focus { outline: none; box-shadow: 0 0 0 3px rgba(160,128,144,0.12); }
  `]
})
export class DetalleDialogComponent implements AfterViewInit {
  loading: boolean = false;
  dataSources: MatTableDataSource<any>[] = [];
  displayedColumns: string[];
  cultivoKeys: string[] = [];
  expandedMap: Record<string, boolean> = {};
  @ViewChildren(MatPaginator) paginators!: QueryList<MatPaginator>;
  @ViewChildren(MatSort) sorts!: QueryList<MatSort>;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private router: Router,
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<DetalleDialogComponent>,
    private utilidadService: UtilidadService,
    private ecasService: ECASService
  ) {
    this.displayedColumns = [...data.columns.map((c: any) => c.key), 'acciones'];
    this.loading = !!data.loading;

    // If data already provided, initialize datasources; sections start collapsed by default
    if (data.dataGroupedByCultivo && Object.keys(data.dataGroupedByCultivo).length) {
      this.cultivoKeys = Object.keys(data.dataGroupedByCultivo);
      this.cultivoKeys.forEach(cultivo => {
        const ds = new MatTableDataSource(data.dataGroupedByCultivo[cultivo]);
        this.dataSources.push(ds);
        this.expandedMap[cultivo] = false; // collapsed by default
      });
    }
  }

  ngAfterViewInit(): void {
    // Connect paginators and sorts to their respective datasources
    setTimeout(() => {
      if (this.paginators && this.sorts) {
        this.paginators.forEach((paginator, index) => {
          if (this.dataSources[index]) {
            this.dataSources[index].paginator = paginator;
          }
        });
        this.sorts.forEach((sort, index) => {
          if (this.dataSources[index]) {
            this.dataSources[index].sort = sort;
          }
        });
      }
    });
  }

  // Called from parent once the grouped data is available
  setDataGroupedByCultivo(grouped: Record<string, any[]>) {
    this.loading = false;
    this.data.dataGroupedByCultivo = grouped || {};
    this.cultivoKeys = Object.keys(this.data.dataGroupedByCultivo || {});
    this.dataSources = this.cultivoKeys.map(k => new MatTableDataSource(this.data.dataGroupedByCultivo[k] || []));
    // Initialize expansion state (collapsed by default on open)
    this.cultivoKeys.forEach(k => this.expandedMap[k] = false);
    // Allow Angular to render new paginators/sorts then attach
    setTimeout(() => {
      if (this.paginators && this.sorts) {
        this.paginators.forEach((paginator, index) => {
          if (this.dataSources[index]) {
            this.dataSources[index].paginator = paginator;
          }
        });
        this.sorts.forEach((sort, index) => {
          if (this.dataSources[index]) {
            this.dataSources[index].sort = sort;
          }
        });
      }
    });
  }

  toggleCultivo(key: string) {
    this.expandedMap[key] = !this.expandedMap[key];
  }

  async viewDetails(row: any): Promise<void> {
    const title = this.data.title.toLowerCase();
    
    if (title.includes('productor')) {
      // Navigate to Productor page
      const registro = { numero: row.iCveProductor };
      this.dialogRef.close();
      this.router.navigate(['pages/PRONAT_DatosProductor'], { state: registro });
    } else if (title.includes('técnico') || title.includes('tecnico')) {
      // Navigate to Técnico page
      const registro = { numero: row.iCveTecnico };
      this.dialogRef.close();
      this.router.navigate(['pages/PRONAT_DatosTecnico'], { state: registro });
    } else if (title.includes('eca')) {
      // Load complete ECA data using optimized service
      try {
        // Build ECA DTO with only iCveECA
        const ecaRequest: any = { iCveECA: row.iCveECA };
        const response = await lastValueFrom(this.ecasService.PRONAT_ObteneDetallesECA(ecaRequest));
        
        if (response.status && response.value) {
          // Open ECA modal with complete data in read-only mode
          this.dialog.open(ModalECAComponent, {
            disableClose: true,
            width: '95%',
            data: { eca: response.value, soloLectura: true }
          });
        } else {
          console.error('No se pudo obtener los detalles de la ECA');
          // Fallback to row data
          this.dialog.open(ModalECAComponent, {
            disableClose: true,
            width: '95%',
            data: { eca: row, soloLectura: true }
          });
        }
      } catch (error) {
        console.error('Error loading complete ECA data:', error);
        // Fallback to row data on error
        this.dialog.open(ModalECAComponent, {
          disableClose: true,
          width: '95%',
          data: { eca: row, soloLectura: true }
        });
      }
    }
  }

  exportData(): void {
    const headers = this.data.columns.map((c: any) => c.label);
    const lines = ['\uFEFF' + headers.join(',')]; // BOM for Excel
    
    // Export all cultivos together with a cultivo identifier
    this.cultivoKeys.forEach(cultivo => {
      lines.push(''); // Empty line separator
      lines.push(`"=== ${cultivo} ==="`);
      const rows = this.data.dataGroupedByCultivo[cultivo] || [];
      rows.forEach((row: any) => {
        const line = this.data.columns.map((c: any) => {
          const val = row[c.key] ?? '';
          return `"${val.toString().replace(/"/g, '""')}"`;
        }).join(',');
        lines.push(line);
      });
    });
    
    const csv = lines.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.data.title}_${new Date().getTime()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}