import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { InstrumentosService, InstrumentoProgramacionListaDTO, CrearInstrumentoProgramacionDTO, InstrumentoAsignacionDetalleDTO } from 'src/app/Services/instrumentos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-instrumentos-list',
  standalone: false,
  templateUrl: './instrumentos-list.component.html',
  styleUrl: './instrumentos-list.component.css',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class InstrumentosListComponent implements OnInit, AfterViewInit {
  // Tabla principal con Material
  dataSource = new MatTableDataSource<InstrumentoProgramacionListaDTO>();
  displayedColumns: string[] = ['expand', 'iCveInstrumentoProgramacion', 'cDescCultivoSistema', 'cDescCategoriaCultivo', 
    'iAnio', 'iMes', 'inicial', 'enProceso', 'concluido', 'total', 'dFechaRegistro', 'bActivo', 'acciones'];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  // Control de expansión
  expandedElement: InstrumentoProgramacionListaDTO | null = null;
  detalleAsignaciones: InstrumentoAsignacionDetalleDTO[] = [];
  cargandoDetalle = false;

  // Paginación detalle
  dataSourceDetalle = new MatTableDataSource<InstrumentoAsignacionDetalleDTO>();
  displayedColumnsDetalle: string[] = ['numAsignacion', 'cNombreProductor', 'cNombreTecnico', 
    'cNombreECA', 'cEstado', 'cMunicipio', 'cDescEstatusAsignacion', 'acciones'];
  @ViewChild('paginatorDetalle') paginatorDetalle!: MatPaginator;
  @ViewChild('sortDetalle') sortDetalle!: MatSort;

  instrumentos: InstrumentoProgramacionListaDTO[] = [];
  cultivosSistema: PRONATCatCultivoSistemaDTO[] = [];
  showForm = false;
  formCrear: FormGroup;
  cargandoForm = false;
  editing = false;
  editarId: number | null = null;
  
  cargando = false;
  filtroTexto = '';
  filtroCultivo: number | undefined = undefined;
  filtroAnio: number | undefined = undefined;
  filtroSoloActivos = false;
  
  aniosDisponibles: number[] = [];
  aniosForm: number[] = [];
  mesesForm = [
    { id: 1, nombre: 'Enero' },
    { id: 2, nombre: 'Febrero' },
    { id: 3, nombre: 'Marzo' },
    { id: 4, nombre: 'Abril' },
    { id: 5, nombre: 'Mayo' },
    { id: 6, nombre: 'Junio' },
    { id: 7, nombre: 'Julio' },
    { id: 8, nombre: 'Agosto' },
    { id: 9, nombre: 'Septiembre' },
    { id: 10, nombre: 'Octubre' },
    { id: 11, nombre: 'Noviembre' },
    { id: 12, nombre: 'Diciembre' }
  ];

  constructor(
    private instrumentosService: InstrumentosService,
    private catalogosService: CatalogosService,
    private fb: FormBuilder
  ) {
    // Generar años disponibles (últimos 5 años)
    const anioActual = new Date().getFullYear();
    for (let i = 0; i < 5; i++) {
      this.aniosDisponibles.push(anioActual - i);
    }
    
    // Generar años para el formulario (año actual y próximos 2 años)
    for (let i = 0; i <= 2; i++) {
      this.aniosForm.push(anioActual + i);
    }

    // Inicializar formulario
    this.formCrear = this.fb.group({
      iCveCultivoSistema: [null, Validators.required],
      iAnio: [anioActual, Validators.required],
      iMes: [new Date().getMonth() + 1, Validators.required],
      iLimiteAsignaciones: [null],
      dFechaLimiteCaptura: [null]
    });
  }

  ngOnInit(): void {
    this.cargarCatalogosCultivos();
    this.cargarInstrumentos();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // ==================== EXPANSIÓN DE FILAS ====================

  async toggleRow(instrumento: InstrumentoProgramacionListaDTO) {
    if (this.expandedElement === instrumento) {
      // Colapsar
      this.expandedElement = null;
      this.detalleAsignaciones = [];
    } else {
      // Expandir y cargar detalle
      this.expandedElement = instrumento;
      await this.cargarDetalleAsignaciones(instrumento.iCveInstrumentoProgramacion);
    }
  }

  async cargarDetalleAsignaciones(iCveInstrumentoProgramacion: number) {
    this.cargandoDetalle = true;
    try {
      const response = await this.instrumentosService.ObtenerDetalleAsignacionesInstrumento(
        iCveInstrumentoProgramacion
      ).toPromise();

      if (response && response.value) {
        this.detalleAsignaciones = response.value;
        this.dataSourceDetalle.data = this.detalleAsignaciones;
        
        // Configurar paginador y sort para la tabla de detalle
        setTimeout(() => {
          if (this.paginatorDetalle) {
            this.dataSourceDetalle.paginator = this.paginatorDetalle;
          }
          if (this.sortDetalle) {
            this.dataSourceDetalle.sort = this.sortDetalle;
          }
        });
      }
    } catch (error) {
      console.error('Error al cargar detalle:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo cargar el detalle de asignaciones',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargandoDetalle = false;
    }
  }

  getRowNumber(index: number, paginator: MatPaginator | null): number {
    if (!paginator) return index + 1;
    const pageIndex = paginator.pageIndex;
    const pageSize = paginator.pageSize;
    return pageIndex * pageSize + index + 1;
  }

  // ==================== EXPORTAR CSV ====================

  async exportarInstrumentosCSV() {
    try {
      const headers = [
        'ID',
        'Cultivo/Sistema',
        'Categoría',
        'Año',
        'Mes',
        'Total Asignaciones',
        'Inicial',
        'En Proceso',
        'Concluido',
        'Cancelado',
        'Estado',
        'Fecha Registro'
      ];

      const rows = this.dataSource.filteredData.map(item => [
        item.iCveInstrumentoProgramacion,
        `"${item.cDescCultivoSistema || ''}"`,
        `"${item.cDescCategoriaCultivo || ''}"`,
        item.iAnio,
        item.iMes,
        item.iTotalAsignaciones,
        item.iContadorInicial,
        item.iContadorEnProceso,
        item.iContadorConcluido,
        item.iContadorCancelado,
        item.bActivo ? 'Activo' : 'Inactivo',
        new Date(item.dFechaRegistro).toLocaleDateString('es-MX')
      ].join(','));

      const csvContent = `${headers.join(',')}\n${rows.join('\n')}`;
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `instrumentos_programacion_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await Swal.fire({
        icon: 'success',
        title: 'Exportado',
        text: 'Los instrumentos se han exportado correctamente',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      console.error('Error al exportar:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo exportar el archivo CSV',
        confirmButtonColor: '#3085d6'
      });
    }
  }

  async exportarDetalleCSV(instrumento: InstrumentoProgramacionListaDTO) {
    try {
      // Cargar detalle si no está cargado
      if (this.expandedElement !== instrumento) {
        await this.cargarDetalleAsignaciones(instrumento.iCveInstrumentoProgramacion);
      }

      if (this.detalleAsignaciones.length === 0) {
        await Swal.fire({
          icon: 'info',
          title: 'Sin datos',
          text: 'Este instrumento no tiene asignaciones para exportar',
          confirmButtonColor: '#3085d6'
        });
        return;
      }

      const headers = [
        'Num',
        'Productor',
        'CURP Productor',
        'Cultivo Productor',
        'Técnico',
        'CURP Técnico',
        'ECA',
        'Clave ECA',
        'Estado',
        'Municipio',
        'Localidad',
        'Superficie',
        'Estatus Asignación',
        'Fecha Registro'
      ];

      const rows = this.detalleAsignaciones.map((row, index) => [
        index + 1,
        `"${row.cNombreProductor || ''}"`,
        row.cCURPProductor || '',
        `"${row.cCultivoProductor || ''}"`,
        `"${row.cNombreTecnico || ''}"`,
        row.cCURPTecnico || '',
        `"${row.cNombreECA || ''}"`,
        row.cCveECA_SADER || '',
        `"${row.cEstado || ''}"`,
        `"${row.cMunicipio || ''}"`,
        `"${row.cLocalidad_Comunidad || ''}"`,
        row.fSuperficie || '',
        `"${row.cDescEstatusAsignacion || ''}"`,
        new Date(row.dFechaRegistro).toLocaleDateString('es-MX')
      ].join(','));

      const csvContent = `${headers.join(',')}\n${rows.join('\n')}`;
      const bom = '\uFEFF';
      const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `detalle_instrumento_${instrumento.iCveInstrumentoProgramacion}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await Swal.fire({
        icon: 'success',
        title: 'Exportado',
        text: 'El detalle se ha exportado correctamente',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      console.error('Error al exportar detalle:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo exportar el detalle',
        confirmButtonColor: '#3085d6'
      });
    }
  }

  // ==================== FORMULARIO CREAR ====================

  abrirCrear() {
    this.editing = false;
    this.editarId = null;
    this.formCrear.reset({
      iCveCultivoSistema: null,
      iAnio: new Date().getFullYear(),
      iMes: new Date().getMonth() + 1,
      iLimiteAsignaciones: null,
      dFechaLimiteCaptura: null
    });
    this.showForm = true;
  }

  abrirEditar(item: InstrumentoProgramacionListaDTO) {
    this.editing = true;
    this.editarId = item.iCveInstrumentoProgramacion;
    this.formCrear.reset({
      iCveCultivoSistema: item.iCveCultivoSistema,
      iAnio: item.iAnio,
      iMes: item.iMes,
      iLimiteAsignaciones: (item as any).iLimiteAsignaciones ?? null,
      dFechaLimiteCaptura: (item as any).dFechaLimiteCaptura ? this.formatDateForInput((item as any).dFechaLimiteCaptura) : null
    });
    this.showForm = true;
  }

  private formatDateForInput(d: any): string {
    const fecha = new Date(d);
    if (isNaN(fecha.getTime())) return '';
    const y = fecha.getFullYear();
    const m = ('0' + (fecha.getMonth() + 1)).slice(-2);
    const day = ('0' + fecha.getDate()).slice(-2);
    return `${y}-${m}-${day}`;
  }

  cerrarModal() {
    this.showForm = false;
  }

  async guardarInstrumento() {
    if (this.formCrear.invalid) {
      Object.keys(this.formCrear.controls).forEach(key => {
        this.formCrear.get(key)?.markAsTouched();
      });
      return;
    }

    // Si no se especificó límite, alertar que quedará abierto en la confirmación
    const limite = this.formCrear.get('iLimiteAsignaciones')?.value;
    const fechaLimite = this.formCrear.get('dFechaLimiteCaptura')?.value;
    let textoConfirm = this.editing ? '¿Desea actualizar este instrumento de programación?' : '¿Desea crear este instrumento de programación?';
    if (limite === null || limite === undefined || limite === '') {
      textoConfirm += '\n\nNota: No se especificó un límite de asignaciones. El instrumento quedará abierto.';
    }
    if (!fechaLimite) {
      textoConfirm += '\n\nNota: No se definió fecha límite de captura. La captura quedará abierta hasta que se desactive el instrumento.';
    }

    const confirmacion = await Swal.fire({
      title: this.editing ? '¿Confirmar actualización?' : '¿Confirmar creación?',
      text: textoConfirm,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: this.editing ? 'Sí, actualizar' : 'Sí, crear',
      cancelButtonText: 'Cancelar'
    });

    if (!confirmacion.isConfirmed) return;

    this.cargandoForm = true;
    try {
      if (this.editing && this.editarId) {
        const payload: any = {
          iCveInstrumentoProgramacion: this.editarId,
          ...this.formCrear.value,
          iCveUsuarioActualizacion: 1 // TODO: Obtener del usuario logueado
        };

        const response = await this.instrumentosService.ActualizarInstrumentoProgramacion(payload).toPromise();
        if (response?.status) {
          await Swal.fire({ icon: 'success', title: 'Actualizado', text: 'Instrumento actualizado correctamente', timer: 1500, showConfirmButton: false });
          this.showForm = false;
          await this.cargarInstrumentos();
        } else {
          throw new Error(response?.msg || 'Error desconocido');
        }
      } else {
        const datos: CrearInstrumentoProgramacionDTO = {
          ...this.formCrear.value,
          bActivo: true,
          iCveUsuarioRegistro: 1 // TODO: Obtener del usuario logueado
        };

        const response = await this.instrumentosService.CrearInstrumentoProgramacion(datos).toPromise();

        if (response?.value) {
          await Swal.fire({ icon: 'success', title: 'Creado', text: 'Instrumento de programación creado correctamente', timer: 1500, showConfirmButton: false });
          this.showForm = false;
          await this.cargarInstrumentos();
        } else {
          throw new Error(response?.msg || 'Error desconocido');
        }
      }
    } catch (error: any) {
      await Swal.fire({ icon: 'error', title: 'Error', text: error.message || 'Error al guardar el instrumento', confirmButtonColor: '#3085d6' });
    } finally {
      this.cargandoForm = false;
      this.editing = false;
      this.editarId = null;
    }
  }

  async cargarCatalogosCultivos() {
    try {
      const response = await this.catalogosService.Leer_Lista_PRONAT_CatCultivoSistemaCompleto().toPromise();
      if (response && response.value) {
        this.cultivosSistema = response.value;
      }
    } catch (error) {
      console.error('Error al cargar cultivos:', error);
    }
  }

  async cargarInstrumentos() {
    this.cargando = true;
    try {
      const response = await this.instrumentosService.ListarInstrumentosProgramacion(
        this.filtroCultivo,
        this.filtroAnio,
        this.filtroSoloActivos
      ).toPromise();
      
      if (response && response.value) {
        this.instrumentos = response.value;
        this.dataSource.data = this.instrumentos;
        
        // Reasignar paginator y sort después de cargar datos
        setTimeout(() => {
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
          if (this.sort) {
            this.dataSource.sort = this.sort;
          }
        });
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los instrumentos de programación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  /**
   * Calcula el porcentaje de asignaciones activas vs total para mostrar en progress
   */
  getAsignacionProgress(item: InstrumentoProgramacionListaDTO): number {
    const total = item.iTotalAsignaciones || 0;
    if (total === 0) return 0;
    const activos = (item.iContadorInicial || 0) + (item.iContadorEnProceso || 0) + (item.iContadorConcluido || 0);
    return Math.min(100, Math.round((activos / total) * 100));
  }

  /**
   * Calcula el porcentaje de un estatus específico respecto al total
   */
  getStatusProgress(item: InstrumentoProgramacionListaDTO, status: 'inicial' | 'enProceso' | 'concluido'): number {
    const total = item.iTotalAsignaciones || 0;
    if (total === 0) return 0;
    let count = 0;
    if (status === 'inicial') count = item.iContadorInicial || 0;
    if (status === 'enProceso') count = item.iContadorEnProceso || 0;
    if (status === 'concluido') count = item.iContadorConcluido || 0;
    return Math.min(100, Math.round((count / total) * 100));
  }

  /**
   * Retorna clase CSS según estatus para colores semáforo
   */
  getStatusClass(status: 'inicial' | 'enProceso' | 'concluido'): string {
    if (status === 'inicial') return 'progress-inicial'; // rojo
    if (status === 'enProceso') return 'progress-enproceso'; // amarillo
    return 'progress-concluido'; // verde
  }

  /**
   * Retorna el icono apropiado según el porcentaje de progreso
   */
  getProgressIcon(item: InstrumentoProgramacionListaDTO): string {
    const progress = this.getAsignacionProgress(item);
    if (progress === 0) return 'pending';
    if (progress < 30) return 'schedule';
    if (progress < 70) return 'trending_up';
    if (progress < 100) return 'task_alt';
    return 'check_circle';
  }

  aplicarFiltros() {
    const filterValue = this.filtroTexto.trim().toLowerCase();
    this.dataSource.filter = filterValue;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  limpiarFiltros() {
    this.filtroTexto = '';
    this.filtroCultivo = undefined;
    this.filtroAnio = undefined;
    this.filtroSoloActivos = true;
    this.cargarInstrumentos();
  }

  async cambiarEstado(instrumento: InstrumentoProgramacionListaDTO) {
    const resultado = await Swal.fire({
      title: '¿Confirmar cambio?',
      text: `¿Desea ${instrumento.bActivo ? 'desactivar' : 'activar'} este instrumento?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, cambiar',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      try {
        const response = await this.instrumentosService.ActualizarEstadoInstrumento({
          iCveInstrumentoProgramacion: instrumento.iCveInstrumentoProgramacion,
          bActivo: !instrumento.bActivo,
          iCveUsuarioActualizacion: 1 // TODO: Obtener del usuario logueado
        }).toPromise();

        if (response?.status) {
          await Swal.fire({
            icon: 'success',
            title: 'Actualizado',
            text: 'Estado actualizado correctamente',
            timer: 1500,
            showConfirmButton: false
          });
          this.cargarInstrumentos();
        }
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al actualizar el estado',
          confirmButtonColor: '#3085d6'
        });
      }
    }
  }

  getNombreMes(mes: number): string {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return meses[mes - 1] || '';
  }
}
