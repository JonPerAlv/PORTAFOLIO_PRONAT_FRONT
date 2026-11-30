import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { Subscription } from 'rxjs';
import { MigracionesService, DiagnosticoProductorRelacionDTO, DiagnosticoProductorKPIsDTO, TecnicoActivoDTO, ECADelTecnicoDTO } from 'src/app/Services/migraciones.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { UnidadesService } from 'src/app/Services/unidades.service';

@Component({
  selector: 'app-pronat-diagnostico-productores',
  standalone: false,
  templateUrl: './pronat-diagnostico-productores.component.html',
  styleUrls: ['./pronat-diagnostico-productores.component.css']
})
export class PronatDiagnosticoProductoresComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = [
    'NombreProductor',
    'CURPProductor',
    'Estado',
    'Municipio',
    'TipoProblema',
    'DescripcionProblema',
    'Prioridad',
    'NombreTecnico',
    'ClaveECA',
    'Acciones'
  ];

  dataSource: MatTableDataSource<DiagnosticoProductorRelacionDTO> = new MatTableDataSource();
  totalRecords: number = 0;

  // KPIs
  productoresSinTecnico: number = 0;
  productoresSinECA: number = 0;
  productoresConTecnicoInactivo: number = 0;
  productoresECASinTecnico: number = 0;
  productoresDesvinculados: number = 0;
  totalProductoresActivos: number = 0;
  totalProblemasDetectados: number = 0;

  // Filtros
  estadoSeleccionado: number | undefined;
  tipoProblemaSeleccionado: number | undefined;
  filtroProductor: string = '';
  filtroTecnico: string = '';
  filtroECA: string = '';

  // Datos para selects
  listaEstados: any[] = [];
  listaTiposProblema = [
    { value: 1, label: 'Sin Técnico' },
    { value: 2, label: 'Técnico Inactivo' },
    { value: 3, label: 'Sin ECA' },
    { value: 4, label: 'ECA Sin Técnico' },
    { value: 5, label: 'Desvinculado' }
  ];

  // Loading y subscripciones
  loadingKPIs: boolean = false;
  loadingTable: boolean = false;
  private paginatorSubscription?: Subscription;
  private sortSubscription?: Subscription;

  constructor(
    private migracionesService: MigracionesService,
    private catalogosService: CatalogosService,
    private utilidadService: UtilidadService,
    private unidadesService: UnidadesService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.cargarEstados();
    this.cargarKPIs();
    this.cargarDiagnostico();
  }

  ngOnDestroy(): void {
    this.paginatorSubscription?.unsubscribe();
    this.sortSubscription?.unsubscribe();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Suscripción a cambios de paginación
    this.paginatorSubscription = this.paginator.page.subscribe(() => {
      this.cargarDiagnostico();
    });

    // Suscripción a cambios de ordenamiento
    this.sortSubscription = this.sort.sortChange.subscribe((sort: Sort) => {
      this.paginator.pageIndex = 0;
      this.cargarDiagnostico();
    });
  }

  cargarEstados(): void {
    this.unidadesService.Leer_CatEntidadFederativa().subscribe({
      next: (data) => {
        if (data.status) {
          this.listaEstados = data.value;
        }
      },
      error: (e) => {
        console.error('Error al cargar estados:', e);
        Swal.fire('Error', 'Error al cargar estados', 'error');
      }
    });
  }

  cargarKPIs(): void {
    this.loadingKPIs = true;
    this.migracionesService.DiagnosticoKPIs(this.estadoSeleccionado).subscribe({
      next: (data) => {
        if (data.status && data.value) {
          const kpis: DiagnosticoProductorKPIsDTO = data.value;
          this.productoresSinTecnico = kpis.ProductoresSinTecnico || 0;
          this.productoresSinECA = kpis.ProductoresSinECA || 0;
          this.productoresConTecnicoInactivo = kpis.ProductoresConTecnicoInactivo || 0;
          this.productoresECASinTecnico = kpis.ProductoresECASinTecnico || 0;
          this.productoresDesvinculados = kpis.ProductoresDesvinculados || 0;
          this.totalProductoresActivos = kpis.TotalProductoresActivos || 0;
          this.totalProblemasDetectados = this.productoresSinTecnico + this.productoresSinECA + 
            this.productoresConTecnicoInactivo + this.productoresECASinTecnico + this.productoresDesvinculados;
        }
        this.loadingKPIs = false;
      },
      error: (e) => {
        console.error('Error al cargar KPIs:', e);
        Swal.fire('Error', 'Error al cargar indicadores', 'error');
        this.loadingKPIs = false;
      }
    });
  }

  cargarDiagnostico(): void {
    this.loadingTable = true;

    const request = {
      iCveEntidadFederativa: this.estadoSeleccionado,
      iTipoProblema: this.tipoProblemaSeleccionado,
      cFiltroProductor: this.filtroProductor || undefined,
      cFiltroTecnico: this.filtroTecnico || undefined,
      cFiltroECA: this.filtroECA || undefined,
      iStartRow: this.paginator ? this.paginator.pageIndex * this.paginator.pageSize : 0,
      iPageSize: this.paginator ? this.paginator.pageSize : 25,
      cCampoOrden: this.sort?.active || 'Prioridad',
      bOrdenAscendente: this.sort?.direction === 'asc'
    };

    this.migracionesService.DiagnosticoProductores(request).subscribe({
      next: (data) => {
        if (data.status && data.value && data.value.length > 0) {
          this.dataSource.data = data.value;
          this.totalRecords = data.value[0].TotalRecords || 0;
        } else {
          this.dataSource.data = [];
          this.totalRecords = 0;
        }
        this.loadingTable = false;
      },
      error: (e) => {
        console.error('Error al cargar diagnóstico:', e);
        Swal.fire('Error', 'Error al cargar diagnóstico', 'error');
        this.loadingTable = false;
      }
    });
  }

  aplicarFiltros(): void {
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.cargarKPIs();
    this.cargarDiagnostico();
  }

  limpiarFiltros(): void {
    this.estadoSeleccionado = undefined;
    this.tipoProblemaSeleccionado = undefined;
    this.filtroProductor = '';
    this.filtroTecnico = '';
    this.filtroECA = '';
    this.aplicarFiltros();
  }

  getPrioridadTexto(prioridad: number): string {
    const textos: { [key: number]: string } = {
      1: 'Crítica',
      2: 'Alta',
      3: 'Media',
      4: 'Baja',
      5: 'Muy Baja'
    };
    return textos[prioridad] || 'Desconocida';
  }

  getPrioridadClass(prioridad: number): string {
    const classes: { [key: number]: string } = {
      1: 'prioridad-critica',
      2: 'prioridad-alta',
      3: 'prioridad-media',
      4: 'prioridad-baja',
      5: 'prioridad-muy-baja'
    };
    return classes[prioridad] || '';
  }

  // ========== ACCIONES RÁPIDAS ==========

  corregirProductorSinTecnico(productor: DiagnosticoProductorRelacionDTO): void {
    if (!productor.iCveECA) {
      // No tiene ECA, necesita seleccionar técnico manualmente
      this.seleccionarTecnicoManual(productor);
      return;
    }

    // Tiene ECA, autodetectar técnico
    Swal.fire({
      title: '¿Asignar técnico automáticamente?',
      html: `Se asignará automáticamente al productor <b>${productor.NombreProductor}</b> al técnico de su ECA <b>${productor.ClaveECA}</b>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, asignar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const request = {
          iCveProductor: productor.iCveProductor,
          iCveTecnicoDestino: null, // Autodetecta
          iCveUsuarioActualiza: this.utilidadService.obtenerSesionUsuarioStorage().iCveUsuario,
          cComentario: 'Corrección automática desde diagnóstico'
        };

        this.migracionesService.CorregirProductorSinTecnico(request).subscribe({
          next: (data) => {
            if (data.status && data.value?.Exitoso) {
              Swal.fire('¡Éxito!', data.value.Mensaje, 'success');
              this.cargarKPIs();
              this.cargarDiagnostico();
            } else {
              Swal.fire('Error', data.value?.Mensaje || 'No se pudo realizar la corrección', 'error');
            }
          },
          error: (e) => {
            console.error('Error al corregir:', e);
            Swal.fire('Error', 'Error al realizar la corrección', 'error');
          }
        });
      }
    });
  }

  seleccionarTecnicoManual(productor: DiagnosticoProductorRelacionDTO): void {
    // Cargar técnicos activos
    this.migracionesService.ListarTecnicosActivos(undefined, undefined).subscribe({
      next: (data) => {
        if (data.status && data.value) {
          const tecnicos: TecnicoActivoDTO[] = data.value;
          const options: { [key: string]: string } = {};
          tecnicos.forEach(t => {
            options[t.iCveTecnico.toString()] = `${t.NombreCompleto} (${t.Entidad})`;
          });

          Swal.fire({
            title: 'Seleccione Técnico',
            html: `Asignar productor <b>${productor.NombreProductor}</b> a:`,
            input: 'select',
            inputOptions: options,
            inputPlaceholder: 'Seleccione un técnico',
            showCancelButton: true,
            confirmButtonText: 'Asignar',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
              if (!value) {
                return 'Debe seleccionar un técnico';
              }
              return null;
            }
          }).then((result) => {
            if (result.isConfirmed) {
              const request = {
                iCveProductor: productor.iCveProductor,
                iCveTecnicoDestino: parseInt(result.value),
                iCveUsuarioActualiza: this.utilidadService.obtenerSesionUsuarioStorage().iCveUsuario,
                cComentario: 'Asignación manual desde diagnóstico'
              };

              this.migracionesService.CorregirProductorSinTecnico(request).subscribe({
                next: (data) => {
                  if (data.status && data.value?.Exitoso) {
                    Swal.fire('¡Éxito!', data.value.Mensaje, 'success');
                    this.cargarKPIs();
                    this.cargarDiagnostico();
                  } else {
                    Swal.fire('Error', data.value?.Mensaje || 'No se pudo realizar la asignación', 'error');
                  }
                },
                error: (e) => {
                  console.error('Error al asignar:', e);
                  Swal.fire('Error', 'Error al realizar la asignación', 'error');
                }
              });
            }
          });
        }
      },
      error: (e) => {
        console.error('Error al cargar técnicos:', e);
        Swal.fire('Error', 'Error al cargar técnicos disponibles', 'error');
      }
    });
  }

  corregirProductorDesvinculado(productor: DiagnosticoProductorRelacionDTO): void {
    Swal.fire({
      title: '¿Vincular al técnico de su ECA?',
      html: `El productor <b>${productor.NombreProductor}</b> será vinculado al técnico <b>${productor.NombreTecnicoECA}</b> que pertenece a su ECA <b>${productor.ClaveECA}</b>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, vincular',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const request = {
          iCveProductor: productor.iCveProductor,
          iCveUsuarioActualiza: this.utilidadService.obtenerSesionUsuarioStorage().iCveUsuario,
          cComentario: 'Corrección de desvinculamiento desde diagnóstico'
        };

        this.migracionesService.CorregirProductorDesvinculado(request).subscribe({
          next: (data) => {
            if (data.status && data.value?.Exitoso) {
              Swal.fire('¡Éxito!', data.value.Mensaje, 'success');
              this.cargarKPIs();
              this.cargarDiagnostico();
            } else {
              Swal.fire('Error', data.value?.Mensaje || 'No se pudo realizar la corrección', 'error');
            }
          },
          error: (e) => {
            console.error('Error al corregir:', e);
            Swal.fire('Error', 'Error al realizar la corrección', 'error');
          }
        });
      }
    });
  }

  asignarAECA(productor: DiagnosticoProductorRelacionDTO): void {
    if (!productor.iCveTecnico) {
      Swal.fire('Advertencia', 'Primero debe asignar un técnico al productor', 'warning');
      return;
    }

    // Cargar ECAs del técnico
    this.migracionesService.ListarECAsDelTecnico(productor.iCveTecnico).subscribe({
      next: (data) => {
        if (data.status && data.value && data.value.length > 0) {
          const ecas: ECADelTecnicoDTO[] = data.value;
          const options: { [key: string]: string } = {};
          ecas.forEach(e => {
            options[e.iCveECA.toString()] = `${e.cClaveECA} - ${e.cNombreECA} (${e.TotalProductores} productores)`;
          });

          Swal.fire({
            title: 'Seleccione ECA',
            html: `Asignar productor <b>${productor.NombreProductor}</b> a ECA de técnico <b>${productor.NombreTecnico}</b>:`,
            input: 'select',
            inputOptions: options,
            inputPlaceholder: 'Seleccione una ECA',
            showCancelButton: true,
            confirmButtonText: 'Asignar',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
              if (!value) {
                return 'Debe seleccionar una ECA';
              }
              return null;
            }
          }).then((result) => {
            if (result.isConfirmed) {
              const request = {
                iCveProductor: productor.iCveProductor,
                iCveTecnicoOrigen: productor.iCveTecnico,
                iCveTecnicoDestino: productor.iCveTecnico,
                iCveECADestino: parseInt(result.value),
                iCveUsuarioActualiza: this.utilidadService.obtenerSesionUsuarioStorage().iCveUsuario,
                cComentario: 'Asignación a ECA desde diagnóstico'
              };

              this.migracionesService.MigrarProductor(request).subscribe({
                next: (data) => {
                  if (data.status && data.value?.Exitoso) {
                    Swal.fire('¡Éxito!', data.value.Mensaje, 'success');
                    this.cargarKPIs();
                    this.cargarDiagnostico();
                  } else {
                    Swal.fire('Error', data.value?.Mensaje || 'No se pudo realizar la asignación', 'error');
                  }
                },
                error: (e) => {
                  console.error('Error al asignar:', e);
                  Swal.fire('Error', 'Error al realizar la asignación', 'error');
                }
              });
            }
          });
        } else {
          Swal.fire('Advertencia', 'El técnico no tiene ECAs activas disponibles', 'warning');
        }
      },
      error: (e) => {
        console.error('Error al cargar ECAs:', e);
        Swal.fire('Error', 'Error al cargar ECAs disponibles', 'error');
      }
    });
  }

  verDetalleProductor(productor: DiagnosticoProductorRelacionDTO): void {
    let html = `
      <div style="text-align: left;">
        <p><strong>Productor:</strong> ${productor.NombreProductor}</p>
        <p><strong>CURP:</strong> ${productor.CURPProductor}</p>
        <p><strong>Estado:</strong> ${productor.Estado}</p>
        <p><strong>Municipio:</strong> ${productor.Municipio}</p>
        <hr>
        <p><strong>Técnico Actual:</strong> ${productor.NombreTecnico || 'Sin asignar'}</p>
        <p><strong>Estatus Técnico:</strong> ${productor.TecnicoActivo ? 'Activo' : 'Inactivo'}</p>
        <p><strong>ECA:</strong> ${productor.ClaveECA || 'Sin ECA'}</p>
        ${productor.NombreTecnicoECA ? `<p><strong>Técnico de la ECA:</strong> ${productor.NombreTecnicoECA}</p>` : ''}
        <hr>
        <p><strong>Problema:</strong> ${productor.DescripcionProblema}</p>
        <p><strong>Prioridad:</strong> ${this.getPrioridadTexto(productor.Prioridad)}</p>
      </div>
    `;

    Swal.fire({
      title: 'Detalle del Productor',
      html: html,
      icon: 'info',
      confirmButtonText: 'Cerrar',
      width: '600px'
    });
  }

  exportarCSV(): void {
    Swal.fire({
      title: 'Exportando...',
      text: 'Generando archivo CSV con todos los registros filtrados',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const request = {
      iCveEntidadFederativa: this.estadoSeleccionado,
      iTipoProblema: this.tipoProblemaSeleccionado,
      cFiltroProductor: this.filtroProductor || undefined,
      cFiltroTecnico: this.filtroTecnico || undefined,
      cFiltroECA: this.filtroECA || undefined,
      iStartRow: 0,
      iPageSize: 999999, // Todos los registros
      cCampoOrden: 'Prioridad',
      bOrdenAscendente: true
    };

    this.migracionesService.DiagnosticoProductores(request).subscribe({
      next: (data) => {
        Swal.close();
        if (data.status && data.value && data.value.length > 0) {
          this.generarCSV(data.value);
        } else {
          Swal.fire('Sin datos', 'No hay registros para exportar', 'info');
        }
      },
      error: (e) => {
        console.error('Error al exportar:', e);
        Swal.fire('Error', 'Error al generar exportación', 'error');
      }
    });
  }

  private generarCSV(datos: DiagnosticoProductorRelacionDTO[]): void {
    const headers = [
      'Productor',
      'CURP',
      'Estado',
      'Municipio',
      'Tipo Problema',
      'Descripción',
      'Prioridad',
      'Técnico Actual',
      'ECA',
      'Técnico ECA'
    ];

    const rows = datos.map(d => [
      d.NombreProductor || '',
      d.CURPProductor || '',
      d.Estado || '',
      d.Municipio || '',
      d.TipoProblema,
      d.DescripcionProblema || '',
      this.getPrioridadTexto(d.Prioridad),
      d.NombreTecnico || 'Sin asignar',
      d.ClaveECA || 'Sin ECA',
      d.NombreTecnicoECA || ''
    ]);

    let csvContent = '\uFEFF'; // BOM para Excel
    csvContent += headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const fecha = new Date().toISOString().split('T')[0];
    link.setAttribute('href', url);
    link.setAttribute('download', `diagnostico_productores_${fecha}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    Swal.fire('¡Exportado!', `Se exportaron ${datos.length} registros`, 'success');
  }
}
