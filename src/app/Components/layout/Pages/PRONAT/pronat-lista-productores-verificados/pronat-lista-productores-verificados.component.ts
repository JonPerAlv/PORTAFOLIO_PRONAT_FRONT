import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';
import { SPPronatProductoresConVerificacionDetalleDTO } from 'src/app/Interfaces/sp-pronat-productores-con-verificacion-detalle-dto';
import { SPPronatProductoresConVerificacionResumenDTO } from 'src/app/Interfaces/sp-pronat-productores-con-verificacion-resumen-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import { ReportesService } from 'src/app/Services/reportes.service';

@Component({
    selector: 'app-pronat-lista-productores-verificados',
    templateUrl: './pronat-lista-productores-verificados.component.html',
    styleUrls: ['./pronat-lista-productores-verificados.component.css'],
    standalone: false
})
export class PRONATListaProductoresVerificadosComponent implements OnInit, AfterViewInit {
  // Datos del resumen
  resumen: SPPronatProductoresConVerificacionResumenDTO;
  loadingResumen = false;

  // Datos de la tabla
  displayedColumns: string[] = ['cNombreTecnico', 'cNombreProductor', 'cEstado', 'cMunicipio', 'cEstatusVerificacion'];
  dataSource = new MatTableDataSource<SPPronatProductoresConVerificacionDetalleDTO>();
  // Toggle para mostrar solo no verificados
  showOnlyNoVerificados = false;
  // Texto de búsqueda actual
  searchText = '';
  totalRecords = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25];
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  loadingDetalle = false;

  constructor(private _reportesService: ReportesService,
              private utilidadService:UtilidadService,
              private router: Router,
              private analytics: AnalyticsService
  ) {}

 async ngOnInit() {
        const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    // Inicializar filterPredicate para combinar búsqueda de texto y toggle de no verificados
    this.dataSource.filterPredicate = (data: SPPronatProductoresConVerificacionDetalleDTO, filter: string) => {
      let f: { text: string; onlyNo: boolean };
      try {
        f = JSON.parse(filter);
      } catch {
        f = { text: String(filter).toLowerCase(), onlyNo: false };
      }

      const text = (f.text || '').toLowerCase();
      const onlyNo = !!f.onlyNo;

      // Campos a buscar
      const searchable = (`${data.cNombreTecnico || ''} ${data.cNombreProductor || ''} ${data.cEstado || ''} ${data.cMunicipio || ''} ${data.cCURPProductor || ''} ${data.cCURPTecnico || ''}`).toLowerCase();
      if (text && !searchable.includes(text)) {
        return false;
      }

      if (onlyNo) {
        const est = (data.cEstatusVerificacion || '').trim().toUpperCase();
        // Mostrar solo cuando el estatus sea exactamente 'NO VERIFICADO'
        return est === 'NO VERIFICADO';
      }

      return true;
    };

    this.loadResumen();
    this.loadProductoresVerificados();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    // Conectar sorting al dataSource
    this.dataSource.sort = this.sort;
  }

  async loadResumen(): Promise<void> {
    this.loadingResumen = true;
    let usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const tecnico: PRONATTecnicoDTO = { iCveEntidadFederativa: usuario.iCveEntidadFederativa, iCveTecnico: usuario.iCveTecnico };
    console.log('SP_PRONAT_ProductoresConVerificacion_Resumen ->', tecnico);
    debugger
    const response = await firstValueFrom(this._reportesService.SP_PRONAT_ProductoresConVerificacion_Resumen(tecnico));
    if (response.status) {
      const v = response.value;
      this.resumen = Array.isArray(v) ? (v[0] ?? null) : v;
    }
    debugger
    console.log(this.resumen);
    this.loadingResumen = false;
  }

  loadProductoresVerificados(): void {
    this.loadingDetalle = true;
    let usuario = this.utilidadService.obtenerSesionUsuarioStorage();
    const tecnico: PRONATTecnicoDTO = { iCveEntidadFederativa: usuario.iCveEntidadFederativa, iCveTecnico: usuario.iCveTecnico };
    console.log('SP_PRONAT_ProductoresConVerificacion_Detalle ->', tecnico);
    this._reportesService.SP_PRONAT_ProductoresConVerificacion_Detalle(tecnico).subscribe({
      next: (response) => {
        if (response.status) {
          this.dataSource.data = response.value;
          this.totalRecords = response.value.length;
        }
      },
      error: () => {
        // Puedes mostrar un mensaje de error si lo deseas
      },
      complete: () => {
        this.loadingDetalle = false;
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchText = filterValue;
    this.updateFilter();
  }

  onToggleOnlyNoVerificados(event: any): void {
    this.showOnlyNoVerificados = !!event.checked;
    this.updateFilter();
  }

  private updateFilter(): void {
    const filterObj = { text: (this.searchText || '').trim().toLowerCase(), onlyNo: this.showOnlyNoVerificados };
    this.dataSource.filter = JSON.stringify(filterObj);
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  exportarCSV(): void {
    const escapeCSV = (val: any) => {
      const s = val == null ? '' : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };

    const resumenHeaders = [
      'Total Técnicos',
      'Total Productores',
      'Productores Verificados',
      'Productores No Verificados'
    ];
    const resumenValues = [
      this.resumen?.iTotalTecnicos ?? 0,
      this.resumen?.iTotalProductores ?? 0,
      this.resumen?.iProductoresVerificados ?? 0,
      this.resumen?.iProductoresNoVerificados ?? 0
    ];

    const resumenCSV = `${resumenHeaders.map(escapeCSV).join(',')}\n${resumenValues.map(escapeCSV).join(',')}`;

    // Usar filteredData si hay filtro aplicado, sino usar todos los datos
    const detalleData = (this.dataSource.filteredData && this.dataSource.filteredData.length > 0) ? this.dataSource.filteredData : this.dataSource.data;

    const detalleHeaders = [
      'Técnico',
      'CURP Técnico',
      'Productor',
      'CURP Productor',
      'Estado',
      'Municipio',
      'Estatus Verificación'
    ];
    const detalleRows = detalleData.map(row =>
      [
        escapeCSV(row.cNombreTecnico ?? ''),
        escapeCSV(row.cCURPTecnico ?? ''),
        escapeCSV(row.cNombreProductor ?? ''),
        escapeCSV(row.cCURPProductor ?? ''),
        escapeCSV(row.cEstado ?? ''),
        escapeCSV(row.cMunicipio ?? ''),
        escapeCSV(row.cEstatusVerificacion ?? '')
      ].join(',')
    );

    const detalleCSV = `${detalleHeaders.map(escapeCSV).join(',')}\n${detalleRows.join('\n')}`;

    // Agregar BOM para evitar caracteres raros en Excel y asegurar UTF-8
    const bom = '\uFEFF';
    const csvContent = bom + `Resumen:\n${resumenCSV}\n\nDetalle:\n${detalleCSV}`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }); // Aseguramos la codificación UTF-8
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'productores_verificados.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  
  
}
