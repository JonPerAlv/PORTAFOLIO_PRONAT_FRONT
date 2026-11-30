import { Component, OnInit, ViewChild, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { DiagnosticoService } from 'src/app/Services/diagnostico.service';
import { ProductorService } from 'src/app/Services/productor.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { ResponseApi } from 'src/app/Interfaces/response-api';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { PaginacionRequest, PaginacionResponse } from 'src/app/Interfaces/paginacion';
import Swal from 'sweetalert2';

/**
 * Componente AdminDiagnosticador
 * Sistema refactorizado con 9 nuevos stored procedures (2025)
 * OPTIMIZADO PARA VELOCIDAD - ojo debe ser rapido
 * Diseño elegante, responsivo y armonioso
 */
@Component({
  selector: 'app-admin-diagnosticador',
  standalone: false,
  templateUrl: './admin-diagnosticador.component.html',
  styleUrls: ['./admin-diagnosticador.component.css']
})
export class AdminDiagnosticadorComponent implements OnInit, AfterViewInit {

  // ========================================
  // ESTADO DE LA APLICACIÓN
  // ========================================
  cargando: boolean = false;
  vistaActual: 'general' | 'productores' | 'ecas' | 'tecnicos' = 'general';
  progresoCarga: number = 0;
  mensajeCarga: string = '';

  // Paginación server-side
  totalProductores: number = 0;
  pageSize: number = 50;
  pageNumber: number = 1;
  currentSearchTerm: string = '';

  // Paginación server-side ECAs
  totalECAs: number = 0;
  pageSizeECAs: number = 50;
  pageNumberECAs: number = 1;
  currentSearchTermECAs: string = '';
  
  // Filtros de problemas
  filtrosProblemas = {
    SinECA: false,
    SinTecnico: false,
    SinPredio: false,
    MultiplesECAs: false,
    MultiplesTecnicos: false,
    ECANoCoincide: false
  };

  // ========================================
  // DIAGNÓSTICO GENERAL (SP1)
  // ========================================
  diagnosticoGeneral: any = null;

  // ========================================
  // DATOS TABLAS (SP2, SP4, SP7)
  // ========================================
  dataSourceProductores = new MatTableDataSource<any>();
  dataSourceECAs = new MatTableDataSource<any>();
  dataSourceTecnicos = new MatTableDataSource<any>();

  // ========================================
  // COLUMNAS TABLAS
  // ========================================
  columnasProductores: string[] = [
    'iCveProductor',
    'cNombreCompleto',
    'cCURP',
    'cDescEntidadFederativa',
    'cDescMunicipio',
    'totalProblemas',
    'problemas',
    'acciones',
    'csv'
  ];

  columnasECAs: string[] = [
    'iCveECA',
    'cCveECA_SADER',
    'cNombreECA',
    'cDescEntidadFederativa',
    'cDescMunicipio',
    'iNumeroTecnicos',
    'numeroProductores',
    'productoresConProblemas',
    'productorestecnicoNoCoincide',
    'totalProblemas',
    'problemas',
    'acciones',
    'csv'
  ];

  columnasTecnicos: string[] = [
    'nombreCompleto',
    'cCURP',
    'cEmail',
    'cDescEntidadFederativa',
    'cDescMunicipio',
    'numeroECAs',
    'numeroProductores',
    'productoresECANoCoincide',
    'acciones'
  ];

  // (removed inline summary feature) 

  // ========================================
  // VIEW CHILDREN
  // ========================================
  @ViewChild('paginatorProductores') paginatorProductores!: MatPaginator;
  @ViewChild('sortProductores') sortProductores!: MatSort;
  @ViewChild('paginatorECAs') paginatorECAs!: MatPaginator;
  @ViewChild('sortECAs') sortECAs!: MatSort;
  @ViewChild('paginatorTecnicos') paginatorTecnicos!: MatPaginator;
  @ViewChild('sortTecnicos') sortTecnicos!: MatSort;

  constructor(
    private diagnosticoService: DiagnosticoService,
    private _productorService: ProductorService,
    private _productoresService: ProductoresService,
    private _tecnicosService: TecnicosService,
    private _ecasService: ECASService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.cargarDiagnosticoGeneral();
  }

  ngAfterViewInit(): void {
    // Configurar paginator después de que la vista esté inicializada
    if (this.paginatorProductores) {
      this.dataSourceProductores.paginator = this.paginatorProductores;
    }
    // Asegurar sort y paginators para ECAs y Técnicos
    if (this.paginatorECAs) {
      this.dataSourceECAs.paginator = this.paginatorECAs;
    }
    if (this.sortECAs) {
      this.dataSourceECAs.sort = this.sortECAs;
    }
    if (this.paginatorTecnicos) {
      this.dataSourceTecnicos.paginator = this.paginatorTecnicos;
    }
    if (this.sortTecnicos) {
      this.dataSourceTecnicos.sort = this.sortTecnicos;
    }
    if (this.sortProductores) {
      this.dataSourceProductores.sort = this.sortProductores;
    }
  }

  // ========================================
  // CARGA DE DATOS
  // ========================================

  async cargarDiagnosticoGeneral(): Promise<void> {
    this.cargando = true;
    try {
      const response = await firstValueFrom(this.diagnosticoService.obtenerDiagnosticoGeneral());
      if (response.status) {
        this.diagnosticoGeneral = response.value;
      } else {
        this.mostrarError('No se pudo cargar el diagnóstico general');
      }
    } catch (error: any) {
      this.mostrarError('Error al cargar diagnóstico: ' + (error?.message || error));
    } finally {
      this.cargando = false;
    }
  }

  async cargarDiagnosticoProductores(): Promise<void> {
    console.log('[DEBUG] ============================================');
    console.log('[DEBUG] Iniciando carga PAGINADA de productores...');
    console.log('[DEBUG] Página:', this.pageNumber, 'Tamaño:', this.pageSize);
    this.cargando = true;
    this.progresoCarga = 10;
    this.mensajeCarga = 'Solicitando datos al servidor...';
    this.cdr.detectChanges();
    
    try {
      const params: PaginacionRequest = {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        sortBy: 'iCveProductor',
        sortDirection: 'ASC',
        searchTerm: this.currentSearchTerm || undefined,
        filtroProblemas: this.obtenerFiltrosActivos()
      };

      console.log('[DEBUG] Parámetros de paginación:', params);
      this.progresoCarga = 30;
      this.cdr.detectChanges();

      const response = await lastValueFrom(
        this.diagnosticoService.obtenerDiagnosticoProductoresPaginado(params)
      );
      
      console.log('[DEBUG] Respuesta recibida:', response);
      
      if (response.status && response.value) {
        const paginatedData: PaginacionResponse<any> = response.value;
        console.log('[DEBUG] Datos paginados:', paginatedData);
        
        this.totalProductores = paginatedData.totalRecords;
        this.progresoCarga = 60;
        this.mensajeCarga = `Recibidos ${paginatedData.data.length} de ${this.totalProductores.toLocaleString()} registros`;
        this.cdr.detectChanges();
        
        // Asignar datos a la tabla
        this.dataSourceProductores.data = paginatedData.data;
        // Asegurar que el sort esté asignado para permitir ordenar columnas en la tabla
        if (this.sortProductores) {
          this.dataSourceProductores.sort = this.sortProductores;
        }
        
        // Configurar paginator manual (server-side)
        if (this.paginatorProductores) {
          this.paginatorProductores.length = this.totalProductores;
          this.paginatorProductores.pageIndex = this.pageNumber - 1;
          this.paginatorProductores.pageSize = this.pageSize;
        }
        
        this.progresoCarga = 90;
        this.mensajeCarga = 'Renderizando tabla...';
        this.cdr.detectChanges();
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        this.progresoCarga = 100;
        this.mensajeCarga = '¡Completado!';
        console.log('[DEBUG] Tabla renderizada correctamente');
        
      } else {
        console.error('[DEBUG] Error en response.status', response);
        this.mostrarError('No se pudo cargar el diagnóstico de productores');
      }
    } catch (error: any) {
      console.error('[DEBUG] !!!! ERROR CAPTURADO !!!!');
      console.error('[DEBUG] Error completo:', error);
      this.mostrarError('Error al cargar productores: ' + (error?.message || error));
    } finally {
      this.cargando = false;
      this.progresoCarga = 0;
      this.mensajeCarga = '';
      this.cdr.detectChanges();
      console.log('[DEBUG] ============================================');
    }
  }

  onPageChange(event: PageEvent): void {
    console.log('[DEBUG] Cambio de página:', event);
    this.pageNumber = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.cargarDiagnosticoProductores();
  }

  async cargarDiagnosticoECAs(): Promise<void> {
    this.cargando = true;
    try {
      const params: PaginacionRequest = {
        pageNumber: this.pageNumberECAs,
        pageSize: this.pageSizeECAs,
        sortBy: 'iCveECA',
        sortDirection: 'ASC',
        searchTerm: this.currentSearchTermECAs || undefined
      };

      const response = await lastValueFrom(this.diagnosticoService.obtenerDiagnosticoECAsPaginado(params));
      if (response.status && response.value) {
        const paginado: PaginacionResponse<any> = response.value;
        this.dataSourceECAs.data = paginado.data || [];
        if (this.sortECAs) {
          this.dataSourceECAs.sort = this.sortECAs;
        }
        this.totalECAs = paginado.totalRecords || 0;

        // Actualizar paginador
        if (this.paginatorECAs) {
          this.paginatorECAs.length = this.totalECAs;
          this.paginatorECAs.pageIndex = this.pageNumberECAs - 1;
          this.paginatorECAs.pageSize = this.pageSizeECAs;
        }
      } else {
        this.mostrarError('No se pudo cargar el diagnóstico de ECAs');
      }
    } catch (error: any) {
      this.mostrarError('Error al cargar ECAs: ' + (error?.message || error));
    } finally {
      this.cargando = false;
    }
  }

  onPageChangeECAs(event: PageEvent): void {
    this.pageNumberECAs = event.pageIndex + 1;
    this.pageSizeECAs = event.pageSize;
    this.cargarDiagnosticoECAs();
  }

  async cargarDiagnosticoTecnicos(): Promise<void> {
    this.cargando = true;
    try {
      const response = await lastValueFrom(this.diagnosticoService.obtenerDiagnosticoTecnicos());
        if (response.status) {
        this.dataSourceTecnicos.data = response.value;
        setTimeout(() => {
          this.dataSourceTecnicos.paginator = this.paginatorTecnicos;
          this.dataSourceTecnicos.sort = this.sortTecnicos;
        });
      } else {
        this.mostrarError('No se pudo cargar el diagnóstico de técnicos');
      }
    } catch (error: any) {
      this.mostrarError('Error al cargar técnicos: ' + (error?.message || error));
    } finally {
      this.cargando = false;
    }
  }

  // ========================================
  // CAMBIO DE VISTA
  // ========================================

  cambiarVista(vista: 'general' | 'productores' | 'ecas' | 'tecnicos'): void {
    this.vistaActual = vista;
    
    switch (vista) {
      case 'productores':
        if (this.dataSourceProductores.data.length === 0) {
          this.cargarDiagnosticoProductores();
        }
        break;
      case 'ecas':
        if (this.dataSourceECAs.data.length === 0) {
          this.cargarDiagnosticoECAs();
        }
        break;
      case 'tecnicos':
        if (this.dataSourceTecnicos.data.length === 0) {
          this.cargarDiagnosticoTecnicos();
        }
        break;
    }
  }

  // ========================================
  // FILTROS
  // ========================================

  aplicarFiltroProductores(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.currentSearchTerm = filterValue.trim();
    
    // Resetear a página 1 al buscar
    this.pageNumber = 1;
    
    // Debounce de 500ms antes de buscar
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    this.searchTimeout = setTimeout(() => {
      console.log('[DEBUG] Aplicando búsqueda:', this.currentSearchTerm);
      this.cargarDiagnosticoProductores();
    }, 500);
  }

  private searchTimeout: any;
obtenerFiltrosActivos(): string | undefined {
    const filtrosActivos: string[] = [];
    if (this.filtrosProblemas.SinECA) filtrosActivos.push('SinECA');
    if (this.filtrosProblemas.SinTecnico) filtrosActivos.push('SinTecnico');
    if (this.filtrosProblemas.SinPredio) filtrosActivos.push('SinPredio');
    if (this.filtrosProblemas.MultiplesECAs) filtrosActivos.push('MultiplesECAs');
    if (this.filtrosProblemas.MultiplesTecnicos) filtrosActivos.push('MultiplesTecnicos');
    if (this.filtrosProblemas.ECANoCoincide) filtrosActivos.push('ECANoCoincide');
    
    return filtrosActivos.length > 0 ? filtrosActivos.join(',') : undefined;
  }

  onFiltroProblemaChange(): void {
    console.log('[DEBUG] Filtros de problemas cambiados:', this.filtrosProblemas);
    this.pageNumber = 1; // Resetear a página 1
    this.cargarDiagnosticoProductores();
  }

  limpiarFiltrosProblemas(): void {
    this.filtrosProblemas = {
      SinECA: false,
      SinTecnico: false,
      SinPredio: false,
      MultiplesECAs: false,
      MultiplesTecnicos: false,
      ECANoCoincide: false
    };
    this.onFiltroProblemaChange();
  }

  
  aplicarFiltroECAs(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.currentSearchTermECAs = filterValue.trim();
    this.pageNumberECAs = 1; // Reset a primera página
    this.cargarDiagnosticoECAs();
  }

  aplicarFiltroTecnicos(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceTecnicos.filter = filterValue.trim().toLowerCase();
  }

  // ========================================
  // ACCIONES DETALLE (SP3, SP5, SP6, SP8, SP9)
  // ========================================

  async verDetalleProductor(iCveProductor: number): Promise<void> {
    // Redirigir a la página de datos del productor (igual que lista-tecnicos)
    this.navegarProductor(iCveProductor);
  }

  async verDetalleTecnico(iCveTecnico: number): Promise<void> {
    // Redirigir directamente (igual que viewTecnicoDetails en lista-tecnicos)
    this.viewTecnicoDetails(iCveTecnico);
  }


  private normalizeTecnico(src: any): any {
    if (!src) return null;
    // If API returned an array or wrapper, try to extract object
    const obj = Array.isArray(src) ? src[0] : (src.tecnico || src.value || src);

    const get = (keys: string[]) => {
      for (const k of keys) {
        if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
      }
      return null;
    };

    return {
      nombreCompleto: get(['NombreCompleto', 'nombreCompleto', 'nombre', 'nombre_completo']),
      cCURP: get(['cCURP', 'CURP', 'cCurp', 'curp']),
      cEmail: get(['cEmail', 'Email', 'email', 'cCorreo']),
      cDescEntidadFederativa: get(['cDescEntidadFederativa', 'DescEntidadFederativa', 'estado', 'cEstado']),
      cDescMunicipio: get(['cDescMunicipio', 'DescMunicipio', 'municipio']),
      numeroECAs: get(['NumeroECAs', 'numeroECAs', 'numeroECAs', 'numeroECaS']),
      numeroProductores: get(['NumeroProductores', 'numeroProductores', 'NumeroProductores']),
      productoresECANoCoincide: get(['ProductoresECANoCoincide', 'productoresECANoCoincide', 'productoresECANoCoincide']),
      eCAsAsignadas: get(['ECAsAsignadas','ecAsAsignadas', 'eCAsAsignadas', 'ecasAsignadas', 'ECAsAsignadas'])
      ,
      ECAsTecnico: get(['ECAsTecnico', 'ecasTecnico', 'ECAsAsignadas', 'ecasAsignadas'])
    };
  }

  private normalizeProductor(src: any): any {
    if (!src) return null;
    return {
      iCveProductor: src.iCveProductor || src.iCveProductor || 0,
      NombreCompleto: src.NombreCompleto || src.cNombreCompleto || src.nombreCompleto || src.nombre || '',
      cCURP: src.cCURP || src.CURP || src.curp || '',
      ECAProductor: src.cECAProductor || src.ECAProductor || src.ecaProductor || src.cNombreECA || '',
      ECAsTecnico: src.cECAsTecnico || src.ECAsTecnico || src.ecasTecnico || src.ecas || '',
      TipoProblema: src.cTipoProblema || src.TipoProblema || src.tipoProblema || '' ,
      NombreTecnico: src.NombreTecnico || src.cNombreTecnico || src.tecnicoAsignado || src.TecnicoAsignado || ''
    };
  }

  async verProductoresTecnico(iCveTecnico: number): Promise<void> {
    this.cargando = true;
    try {
      const response = await lastValueFrom(this.diagnosticoService.obtenerDiagnosticoTecnicoProductores(iCveTecnico));
      if (response.status) {
        this.mostrarProductoresTecnico(response.value);
      } else {
        this.mostrarError('No se pudo cargar los productores del técnico');
      }
    } catch (error: any) {
      this.mostrarError('Error al cargar productores: ' + (error?.message || error));
    } finally {
      this.cargando = false;
    }
  }

  async verDetalleECA(iCveECA: number): Promise<void> {
    this.cargando = true;
    try {
      const response = await firstValueFrom(this.diagnosticoService.obtenerDiagnosticoECA(iCveECA));
      if (response.status) {
        this.mostrarDetalleECA(response.value, iCveECA);
      } else {
        this.mostrarError('No se pudo cargar el detalle de la ECA');
      }
    } catch (error: any) {
      this.mostrarError('Error al cargar detalle: ' + (error?.message || error));
    } finally {
      this.cargando = false;
    }
  }

  async verProductoresECA(iCveECA: number): Promise<void> {
    this.cargando = true;
    try {
      const response = await lastValueFrom(this.diagnosticoService.obtenerDiagnosticoECAProductores(iCveECA));
      if (response.status) {
        this.mostrarProductoresECA(response.value);
      } else {
        this.mostrarError('No se pudo cargar los productores de la ECA');
      }
    } catch (error: any) {
      this.mostrarError('Error al cargar productores: ' + (error?.message || error));
    } finally {
      this.cargando = false;
    }
  }

  // ========================================
  // EXPORTAR CSV
  // ========================================

  exportarProductoresCSV(): void {
    this.diagnosticoService.exportarCSV(
      this.dataSourceProductores.filteredData,
      'diagnostico_productores'
    );
  }

  exportarECAsCSV(): void {
    this.diagnosticoService.exportarCSV(
      this.dataSourceECAs.filteredData,
      'diagnostico_ecas'
    );
  }

  exportarTecnicosCSV(): void {
    this.diagnosticoService.exportarCSV(
      this.dataSourceTecnicos.filteredData,
      'diagnostico_tecnicos'
    );
  }

  // ========================================
  // MODALES Y ALERTAS
  // ========================================

  mostrarDetalleProductor(detalle: any): void {
    Swal.fire({
      title: `Productor: ${detalle.nombreCompleto}`,
      html: `
        <div class="diagnostico-detalle">
          <p><strong>CURP:</strong> ${detalle.cCURP || 'N/A'}</p>
          <p><strong>Estado:</strong> ${detalle.cDescEntidadFederativa || 'N/A'}</p>
          <p><strong>Municipio:</strong> ${detalle.cDescMunicipio || 'N/A'}</p>
          <p><strong>Estatus:</strong> ${detalle.cDescEstatusOperacion || 'N/A'}</p>
          <hr>
          <p><strong>Total de Problemas:</strong> ${detalle.totalProblemas || 0}</p>
          <p><strong>ECAs Asignadas:</strong> ${detalle.eCAsAsignadas || 'Ninguna'}</p>
          <p><strong>Técnicos Asignados:</strong> ${detalle.tecnicosAsignados || 'Ninguno'}</p>
          <p><strong>Problemas:</strong> ${detalle.problemas || 'Sin problemas'}</p>
        </div>
      `,
      icon: 'info',
      width: 600,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6'
    });
  }

  mostrarDetalleTecnico(detalle: any, productores: any[], iCveTecnico: number): void {
 
    const t = this.normalizeTecnico(detalle) || detalle || {};
   console.log(t, detalle);
    
    const nombre = t.nombreCompleto || detalle.NombreCompleto || detalle.nombreCompleto || 'N/A';
    const curp = t.cCURP || detalle.cCURP || detalle.CURP || 'N/A';
    const email = t.cEmail || detalle.cEmail || detalle.cCorreo || 'N/A';
    const estado = t.cDescEntidadFederativa || detalle.cDescEntidadFederativa || 'N/A';
    const municipio = t.cDescMunicipio || detalle.cDescMunicipio || 'N/A';
    const numeroECAs = t.numeroECAs ?? detalle.NumeroECAs ?? detalle.numeroECAs ?? 0;
    const numeroProductores = t.numeroProductores ?? detalle.NumeroProductores ?? detalle.numeroProductores ?? 0;
    const productoresECANoCoincide = t.productoresECANoCoincide ?? detalle.ProductoresECANoCoincide ?? detalle.productoresECANoCoincide ?? 0;
    const ecasAsignadas = t.eCAsAsignadas || t.ECAsAsignadas || detalle.ECAsAsignadas || detalle.eCAsAsignadas || '';
    const ecasTecnico = t.ECAsTecnico || t.ecasTecnico || detalle.ECAsTecnico || detalle.ecasTecnico || '';

  

    const productoresTableHtml = this.generarTablaProductoresPaginada(productores);

    const html = `
      <div style="display:flex;gap:20px;text-align:left;">
        <div class="diagnostico-detalle" style="flex:0 0 380px;text-align:left;">
          <h3 style="margin:12px 0 8px 0;font-size:18px;font-weight:600;">${nombre}</h3>
          <p style="margin:4px 0;font-size:13px;"><strong>CURP:</strong> ${curp}</p>
          <p style="margin:4px 0;font-size:13px;"><strong>Email:</strong> ${email}</p>
          <p style="margin:4px 0;font-size:13px;"><strong>Estado:</strong> ${estado}</p>
          <p style="margin:4px 0;font-size:13px;"><strong>Municipio:</strong> ${municipio}</p>
          <hr style="margin:8px 0;" />
          <p style="margin:4px 0;font-size:13px;"><strong>NumeroECAs:</strong> ${numeroECAs}</p>
          <p style="margin:4px 0;font-size:13px;"><strong>NumeroProductores:</strong> ${numeroProductores}</p>
          <p style="margin:4px 0;font-size:13px;"><strong>ProductoresECANoCoincide:</strong> ${productoresECANoCoincide}</p>
          <p style="margin:4px 0;font-size:13px;"><strong>ECAsAsignadas:</strong> ${ecasAsignadas || 'Ninguna'}</p>
        </div>
        <div style="flex:1;min-width:0;">
          <h4 style="margin:0 0 8px 0;">Productores (${productores.length})</h4>
          ${productoresTableHtml}
        </div>
      </div>
    `;

    Swal.fire({
      title: `Técnico: ${nombre}`,
      html: html,
      icon: 'info',
      width: 1400,
      showCancelButton: true,
      showConfirmButton:false,
      confirmButtonText: 'Ir al detalle',
      cancelButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#6c757d',
      didOpen: () => {
        this.setupProductoresPagination(productores);
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.navegarTecnico(iCveTecnico);
      }
    });
  }

  private generarTablaProductoresPaginada(productores: any[]): string {
    return `
      <div style="margin-top:12px;">
        <input type="text" id="searchProductores" placeholder="Buscar productor..." 
               style="width:100%;padding:8px;margin-bottom:8px;border:1px solid #ddd;border-radius:4px;" />
        <div style="overflow-x:auto;max-height:400px;">
          <table id="productoresTable" style="width:100%;border-collapse:collapse;font-size:13px;">
            <thead style="position:sticky;top:0;background:#f5f5f5;">
              <tr>
                <th style="padding:8px;border:1px solid #ddd;text-align:left;cursor:pointer;" data-sort="NombreCompleto">Nombre ▼</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:left;cursor:pointer;" data-sort="cCURP">CURP ▼</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:left;cursor:pointer;" data-sort="ECAProductor">ECA Productor ▼</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:left;cursor:pointer;" data-sort="TipoProblema">Tipo Problema ▼</th>
              </tr>
            </thead>
            <tbody id="productoresTableBody"></tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
          <div>
            <label>Mostrar: </label>
            <select id="pageSize" style="padding:4px;">
              <option value="15" selected>15</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="9999">Todos</option>
            </select>
            <span id="pageInfo" style="margin-left:12px;"></span>
          </div>
          <div>
            <button id="prevPage" style="padding:4px 12px;margin-right:4px;">← Anterior</button>
            <button id="nextPage" style="padding:4px 12px;">Siguiente →</button>
          </div>
        </div>
      </div>
    `;
  }

  private setupProductoresPagination(productores: any[]): void {
    let currentPage = 0;
    let pageSize = 15;
    let normalizedData = productores.map(p => this.normalizeProductor(p));
    let filteredData = [...normalizedData];
    let sortColumn = '';
    let sortAsc = true;

    const render = () => {
      const start = currentPage * pageSize;
      const end = Math.min(start + pageSize, filteredData.length);
      const pageData = filteredData.slice(start, end);

      const tbody = document.getElementById('productoresTableBody');
      if (tbody) {
        tbody.innerHTML = pageData.map(p => `
            <tr style="border-bottom:1px solid #eee;">
            <td style="padding:6px;border:1px solid #ddd;text-align:left;">${p.NombreCompleto}</td>
            <td style="padding:6px;border:1px solid #ddd;text-align:left;">${p.cCURP}</td>
            <td style="padding:6px;border:1px solid #ddd;text-align:left;">${p.ECAProductor}</td>
            <td style="padding:6px;border:1px solid #ddd;text-align:left;">${p.TipoProblema}</td>
          </tr>
        `).join('');
      }

      const pageInfo = document.getElementById('pageInfo');
      if (pageInfo) {
        const total = filteredData.length;
        pageInfo.textContent = `Mostrando ${start + 1}-${end} de ${total}`;
      }

      const prevBtn = document.getElementById('prevPage') as HTMLButtonElement;
      const nextBtn = document.getElementById('nextPage') as HTMLButtonElement;
      if (prevBtn) prevBtn.disabled = currentPage === 0;
      if (nextBtn) nextBtn.disabled = end >= filteredData.length;
    };

    const applySort = (column: string) => {
      if (sortColumn === column) {
        sortAsc = !sortAsc;
      } else {
        sortColumn = column;
        sortAsc = true;
      }

      filteredData.sort((a, b) => {
        const aVal = (a[column] || '').toString().toLowerCase();
        const bVal = (b[column] || '').toString().toLowerCase();
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      });

      currentPage = 0;
      render();
    };

    // Search
    const searchInput = document.getElementById('searchProductores') as HTMLInputElement;
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = (e.target as HTMLInputElement).value.toLowerCase();
        filteredData = normalizedData.filter(p => {
          const nombre = (p.NombreCompleto || '').toLowerCase();
          const curp = (p.cCURP || '').toLowerCase();
          return nombre.includes(query) || curp.includes(query);
        });
        currentPage = 0;
        render();
      });
    }

    // Page size
    const pageSizeSelect = document.getElementById('pageSize') as HTMLSelectElement;
    if (pageSizeSelect) {
      pageSizeSelect.addEventListener('change', (e) => {
        pageSize = parseInt((e.target as HTMLSelectElement).value, 10);
        currentPage = 0;
        render();
      });
    }

    // Pagination buttons
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 0) {
          currentPage--;
          render();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if ((currentPage + 1) * pageSize < filteredData.length) {
          currentPage++;
          render();
        }
      });
    }

    // Sort headers
    const headers = document.querySelectorAll('#productoresTable th[data-sort]');
    headers.forEach(th => {
      th.addEventListener('click', () => {
        const col = th.getAttribute('data-sort');
        if (col) applySort(col);
      });
    });

    render();
  }

  mostrarProductoresTecnico(productores: any[]): void {
    if (!productores || productores.length === 0) {
      Swal.fire('Sin productores', 'Este técnico no tiene productores con problemas', 'info');
      return;
    }

    const html = `
      <div class="table-responsive">
        <table class="table table-sm">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>CURP</th>
              <th>Problemas</th>
            </tr>
          </thead>
          <tbody>
            ${productores.map(p => `
              <tr>
                <td>${p.iCveProductor}</td>
                <td>${p.nombreCompleto}</td>
                <td>${p.cCURP || 'N/A'}</td>
                <td>${p.problemas || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    Swal.fire({
      title: 'Productores con Problemas',
      html: html,
      width: 900,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6'
    });
  }

  async darBajaProductor(iCveProductor: number, row?: any): Promise<void> {
    const name = row?.cNombreCompleto || row?.NombreCompleto || row?.nombreCompleto || iCveProductor;

    // Sólo permitir baja si el productor está activo (iCveEstatusOperacion === 9)
    const estatus = row?.iCveEstatusOperacion ?? row?.iCveEstatusOperacion;
    if (estatus != null && estatus !== 9) {
      Swal.fire('Info', 'Sólo se puede dar de baja a productores con estatus activo.', 'info');
      return;
    }
    const res = await Swal.fire({
      title: 'Confirmar baja',
      text: `¿Deseas dar de baja al productor ${name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, dar de baja',
      cancelButtonText: 'Cancelar'
    });

    if (!res.isConfirmed) return;

    this.cargando = true;
    try {
      // Obtener usuario actual del localStorage
      const dataCadena = localStorage.getItem('usuario');
      const usuario = dataCadena ? JSON.parse(dataCadena) : null;
      const iCveUsuarioUltimaActualizacion = usuario?.iCveUsuario || 1;

      const payload: any = { 
        iCveProductor,
        iCveEstatusOperacion: 6,
        iCveUsuarioUltimaActualizacion,
        cNombre: row?.cNombre || row?.cNombreCompleto || row?.NombreCompleto || ''
      };
      const resp = await firstValueFrom(this._productorService.PRONAT_PRODUCTOR_CambioEstatus(payload));
      if (resp && resp.status) {
        // Recargar la página actual en lugar de filtrar manualmente
        await this.cargarDiagnosticoProductores();
        Swal.fire('Baja realizada', resp.msg || 'Productor dado de baja correctamente', 'success');
      } else {
        this.mostrarError(resp?.msg || 'No se pudo dar de baja al productor');
      }
    } catch (err: any) {
      this.mostrarError('Error al dar de baja: ' + (err?.message || err));
    } finally {
      this.cargando = false;
    }
  }

  mostrarDetalleECA(detalle: any, iCveECA: number): void {
    Swal.fire({
      title: `ECA: ${detalle.cNombreECA}`,
      html: `
        <div class="diagnostico-detalle">
          <p><strong>Clave SADER:</strong> ${detalle.cCveECA_SADER || 'N/A'}</p>
          <p><strong>Estado:</strong> ${detalle.cDescEntidadFederativa || 'N/A'}</p>
          <p><strong>Municipio:</strong> ${detalle.cDescMunicipio || 'N/A'}</p>
          <hr>
          <p><strong>Técnicos:</strong> ${detalle.iNumeroTecnicos || detalle.numeroTecnicos || 0}</p>
          <p><strong>Productores:</strong> ${detalle.iNumeroProductores || detalle.numeroProductores || 0}</p>
          <p><strong>Productores sin Técnico:</strong> ${detalle.iProductoresSinTecnico || detalle.productoresSinTecnico || 0}</p>
          <p><strong>Técnico No Coincide:</strong> ${detalle.iProductoresTecnicoNoCoincide || detalle.productoresTecnicoNoCoincide || 0}</p>
          <p><strong>Total de Problemas:</strong> ${detalle.iTotalProblemas || detalle.totalProblemas || 0}</p>
          <p><strong>Técnicos Asignados:</strong> ${detalle.cTecnicosAsignados || detalle.tecnicosAsignados || 'Ninguno'}</p>
          <p><strong>Problemas:</strong> ${detalle.Problemas || detalle.problemas || 'Sin problemas'}</p>
        </div>
      `,
      icon: 'info',
      width: 700,
      showCancelButton: true,
      confirmButtonText: 'Ver Productores',
      cancelButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#6c757d'
    }).then((result) => {
      if (result.isConfirmed) {
        this.verProductoresECA(iCveECA);
      }
    });
  }

  mostrarProductoresECA(productores: any[]): void {
    if (!productores || productores.length === 0) {
      Swal.fire('Sin productores', 'Esta ECA no tiene productores con problemas', 'info');
      return;
    }

    const html = `
      <div class="table-responsive">
        <table class="table table-sm">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>CURP</th>
              <th>Tipo de Problema</th>
            </tr>
          </thead>
          <tbody>
            ${productores.map(p => `
              <tr>
                <td>${p.iCveProductor}</td>
                <td>${p.cNombreCompleto || p.nombreCompleto || 'N/A'}</td>
                <td>${p.cCURP || 'N/A'}</td>
                <td>${p.cTipoProblema || p.tipoProblema || p.Problemas || p.problemas || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    Swal.fire({
      title: 'Productores con Problemas',
      html: html,
      width: 900,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3085d6'
    });
  }

  mostrarError(mensaje: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: mensaje,
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#d33'
    });
  }

  // ========================================
  // NAVEGACIÓN
  // ========================================

  navegarProductor(iCveProductor: number): void {
    const registro = { numero: iCveProductor };
    this.router.navigate(['pages/PRONAT_DatosProductor'], {
      state: registro,
    });  }

  navegarTecnico(iCveTecnico: number): void {
  const registro = { numero: iCveTecnico };
    this.router.navigate(['pages/PRONAT_DatosTecnico'], {
      state: registro
    });  }




  viewTecnicoDetails(iCveTecnico: number): void {
    // Match lista_tecnicos behavior: navigate to técnico detalle
    this.navegarTecnico(iCveTecnico);
  }

  navegarECA(iCveECA: number): void {
    this.router.navigate(['/pages/ecas/detalle', iCveECA]);
  }

  // ========================================
  // ASIGNACIÓN DE TÉCNICOS Y ECAS
  // ========================================

  async asignarTecnico(iCveProductor: number, row?: any): Promise<void> {
    // Validar que la acción sea aplicable: sólo si no tiene técnico o no coincide
    const tipo = row?.TipoProblema || row?.cTipoProblema || row?.Tipo || '';
    const tieneTecnico = !!(row?.NombreTecnico || row?.cNombreTecnico || row?.tecnicoAsignado);
    if (tieneTecnico && !(tipo && /SinTecnico|TecnicoNoCoincide|No Coincide|NoCoincide/i.test(tipo))) {
      Swal.fire('Info', 'La reasignación sólo aplica si el productor no tiene técnico o el técnico no coincide.', 'info');
      return;
    }

    // Solicitar CURP del técnico (como en lista-tecnicos)
    const result = await Swal.fire({
      title: 'Asignar Técnico',
      text: `Ingresa la CURP del técnico para el productor ${row?.cNombreCompleto || iCveProductor}`,
      input: 'text',
      inputPlaceholder: 'CURP del técnico',
      showCancelButton: true,
      confirmButtonText: 'Asignar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) return 'Debe ingresar la CURP del técnico';
        if (value.length !== 18) return 'CURP debe tener 18 caracteres';
        return null;
      }
    });

    if (!result.isConfirmed || !result.value) return;

    const curpTecnico = result.value.trim().toUpperCase();
    this.cargando = true;

    try {
      // Obtener usuario actual
      const dataCadena = localStorage.getItem('usuario');
      const usuario = dataCadena ? JSON.parse(dataCadena) : null;
      const iCveUsuario = usuario?.iCveUsuario || 1;

      // Crear objeto de cambio (técnico origen null = productor sin técnico)
      const cambio: any = {
        tecnicoOrigen: null, // null indica que el productor no tiene técnico asignado
        tecnicodestino: { cCURP: curpTecnico },
        iCveUsuarioRegistro: iCveUsuario,
        iCveProductor: iCveProductor // Enviar ID directo para el SP
      };

      const response = await lastValueFrom(
        this._tecnicosService.PRONAT_ReasignarProductores(cambio)
      );

      if (response.status) {
        await Swal.fire(
          'Éxito',
          `Técnico con CURP ${curpTecnico} asignado correctamente`,
          'success'
        );
        // Recargar datos
        if (this.vistaActual === 'productores') {
          this.cargarDiagnosticoProductores();
        }
      } else {
        Swal.fire('Error', response.msg || 'No se pudo asignar el técnico', 'error');
      }
    } catch (err: any) {
      this.mostrarError('Error al asignar técnico: ' + (err?.message || err));
    } finally {
      this.cargando = false;
    }
  }

  async asignarECA(iCveProductor: number, row?: any): Promise<void> {
    // Validar que la acción sea aplicable: sólo si no tiene ECA o la ECA no coincide
    const ecaAsig = row?.ECAProductor || row?.cECAProductor || row?.cNombreECA || '';
    const tipo = row?.TipoProblema || row?.cTipoProblema || '';
    if (ecaAsig && !(tipo && /SinECA|ECANoCoincide|ECA No Coincide|No Coincide/i.test(tipo))) {
      Swal.fire('Info', 'La asignación de ECA sólo aplica si el productor no tiene ECA o la ECA no coincide.', 'info');
      return;
    }

    // Solicitar clave SADER de ECA y validarla en BD
    const result = await Swal.fire({
      title: 'Asignar ECA',
      text: `Ingresa la clave SADER de la ECA para el productor ${row?.cNombreCompleto || iCveProductor}`,
      input: 'text',
      inputPlaceholder: 'Ejemplo: 040060054-1',
      showCancelButton: true,
      confirmButtonText: 'Buscar y Asignar',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) return 'Debe ingresar la clave SADER de la ECA';
        return null;
      }
    });

    if (!result.isConfirmed || !result.value) return;

    const claveSADER = result.value.trim();
    this.cargando = true;

    try {
      // Buscar la ECA por clave SADER en la BD
      const response = await lastValueFrom(
        this._ecasService.Leer_Lista_PRONAT_ECASxCVESADER(claveSADER)
      );

      if (!response.status || !response.value || response.value.length === 0) {
        Swal.fire('Error', `No se encontró una ECA con la clave SADER: ${claveSADER}`, 'error');
        this.cargando = false;
        return;
      }

      const ecaEncontrada = response.value[0];

      // Confirmar asignación
      const confirmacion = await Swal.fire({
        title: 'Confirmar Asignación',
        html: `
          <div style="text-align: left;">
            <p><strong>ECA encontrada:</strong></p>
            <p><strong>Clave SADER:</strong> ${ecaEncontrada.cCveECA_SADER}</p>
            <p><strong>Nombre:</strong> ${ecaEncontrada.cNombreECA}</p>
            <p><strong>Estado:</strong> ${ecaEncontrada.cDescEntidadFederativa}</p>
            <p><strong>Municipio:</strong> ${ecaEncontrada.cDescMunicipio}</p>
            <hr>
            <p>¿Asignar esta ECA al productor?</p>
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, asignar',
        cancelButtonText: 'Cancelar'
      });

      if (!confirmacion.isConfirmed) {
        this.cargando = false;
        return;
      }

      // Obtener usuario actual
      const dataCadena = localStorage.getItem('usuario');
      const usuario = dataCadena ? JSON.parse(dataCadena) : null;
      const iCveUsuario = usuario?.iCveUsuario || 1;

      // Crear relación ECA-Productor
      const relacion: any = {
        iCveProductor: iCveProductor,
        iCveECA: ecaEncontrada.iCveECA,
        iCveUsuarioUltimaActualizacion: iCveUsuario,
        iCveEstatusOperacion: 9 // Activo
      };

      const asignacionResp = await lastValueFrom(
        this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacion)
      );

      if (asignacionResp.status) {
        await Swal.fire(
          'Éxito',
          `ECA ${ecaEncontrada.cCveECA_SADER} asignada correctamente`,
          'success'
        );
        // Recargar datos
        if (this.vistaActual === 'productores') {
          this.cargarDiagnosticoProductores();
        }
      } else {
        Swal.fire('Error', asignacionResp.msg || 'No se pudo asignar la ECA', 'error');
      }
    } catch (err: any) {
      this.mostrarError('Error al asignar ECA: ' + (err?.message || err));
    } finally {
      this.cargando = false;
    }
  }

  async asignarECA_OLD_BORRAR(iCveProductor: number, row?: any): Promise<void> {
    try {
      // Cargar lista de ECAs
      this.cargando = true;
      const response = await firstValueFrom(this.diagnosticoService.obtenerDiagnosticoECAs());
      this.cargando = false;

      if (!response.status || !response.value || response.value.length === 0) {
        this.mostrarError('No se encontraron ECAs disponibles');
        return;
      }

      const ecas = response.value;
      const options: any = {};
      ecas.forEach((e: any) => {
        const label = `${e.cNombreECA || 'Sin nombre'} - ${e.cDescEntidadFederativa || ''} (${e.numeroProductores || 0} prod.)`;
        options[e.iCveECA] = label;
      });

      const result = await Swal.fire({
        title: 'Asignar/Cambiar ECA',
        text: `Selecciona una ECA para el productor ${row?.cNombreCompleto || iCveProductor}. Solo puede estar en 1 ECA activa.`,
        input: 'select',
        inputOptions: options,
        inputPlaceholder: 'Selecciona una ECA',
        showCancelButton: true,
        confirmButtonText: 'Asignar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3085d6',
        inputValidator: (value) => {
          if (!value) {
            return 'Debes seleccionar una ECA';
          }
          return null;
        }
      });

      if (result.isConfirmed && result.value) {
        this.cargando = true;
        const dataCadena = localStorage.getItem('usuario');
        const usuario = dataCadena ? JSON.parse(dataCadena) : null;
        const iCveUsuarioRegistro = usuario?.iCveUsuario || 1;

        const payload = {
          iCveECA: parseInt(result.value),
          iCveProductor: iCveProductor,
          iCveUsuarioRegistro: iCveUsuarioRegistro,
          bActivo: true
        };

        const resp = await firstValueFrom(this._productorService.PRONAT_AsignarProductorAECA(payload));
        if (resp && resp.status) {
          await this.cargarDiagnosticoProductores();
          Swal.fire('Éxito', resp.msg || 'ECA asignada correctamente', 'success');
        } else {
          this.mostrarError(resp?.msg || 'No se pudo asignar la ECA');
        }
        this.cargando = false;
      }
    } catch (err: any) {
      this.cargando = false;
      this.mostrarError('Error al asignar ECA: ' + (err?.message || err));
    }
  }
}

