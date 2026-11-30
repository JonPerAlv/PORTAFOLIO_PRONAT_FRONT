import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { InstrumentosService, InstrumentoAsignadoDTO, FiltroInstrumentosAsignadosDTO } from 'src/app/Services/instrumentos.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';
import { PRONATProductorDTO } from 'src/app/Interfaces/pronat-productor-dto';
import { PRONATECADTO } from 'src/app/Interfaces/pronat-eca-dto';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-instrumentos-asignaciones',
  standalone: false,
  templateUrl: './instrumentos-asignaciones.component.html',
  styleUrls: ['./instrumentos-asignaciones.component.css']
})
export class InstrumentosAsignacionesComponent implements OnInit, AfterViewInit {
  asignaciones: InstrumentoAsignadoDTO[] = [];
  dataSource: MatTableDataSource<InstrumentoAsignadoDTO> = new MatTableDataSource<InstrumentoAsignadoDTO>([]);
  displayedColumns: string[] = ['iCveInstrumentoAsignacion','cNombreCompleto','cCURP','cDescCultivoSistema','periodo','cNombreTecnico','cNombreECA','predio','bActivo','dFechaRegistro'];
  tecnicos: PRONATTecnicoDTO[] = [];
  productores: PRONATProductorDTO[] = [];
  ecas: PRONATECADTO[] = [];
  
  cargando = false;
  filtroTexto = '';
  filtroProductor: number | undefined = undefined;
  filtroTecnico: number | undefined = undefined;
  filtroEca: number | undefined = undefined;
  filtroSoloActivos = true;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private instrumentosService: InstrumentosService,
    private tecnicosService: TecnicosService,
    private productoresService: ProductoresService,
    private ecasService: ECASService
  ) {}

  ngOnInit(): void {
    this.cargarAsignaciones();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  async cargarAsignaciones() {
    this.cargando = true;
    try {
      const filtros: FiltroInstrumentosAsignadosDTO = {
        iCveProductor: this.filtroProductor,
        iCveTecnico: this.filtroTecnico,
        iCveEca: this.filtroEca,
        bSoloActivos: this.filtroSoloActivos
      };

      const response = await this.instrumentosService.ConsultarInstrumentosAsignados(filtros).toPromise();
      
      if (response && response.value) {
        this.asignaciones = response.value;
        this.dataSource.data = this.asignaciones;
        if (this.paginator) {
          this.paginator.firstPage();
        }
        this.aplicarFiltros();
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar las asignaciones de instrumentos',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  aplicarFiltros() {
    const filtro = (this.filtroTexto || '').trim().toLowerCase();
    this.dataSource.filterPredicate = (data: InstrumentoAsignadoDTO, filter: string) => {
      if (!filter) return true;
      return (
        (data.cNombreCompleto || '').toLowerCase().includes(filter) ||
        (data.cCURP || '').toLowerCase().includes(filter) ||
        (data.cDescCultivoSistema || '').toLowerCase().includes(filter) ||
        (data.cNombreTecnico || '').toLowerCase().includes(filter)
      );
    };
    this.dataSource.filter = filtro;
  }

  limpiarFiltros() {
    this.filtroTexto = '';
    this.filtroProductor = undefined;
    this.filtroTecnico = undefined;
    this.filtroEca = undefined;
    this.filtroSoloActivos = true;
    this.cargarAsignaciones();
  }

  get totalActivas(): number {
    return this.asignaciones.filter(a => a.bActivo).length;
  }

  get totalInactivas(): number {
    return this.asignaciones.filter(a => !a.bActivo).length;
  }

  getNombreMes(mes: number): string {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return meses[mes - 1] || '';
  }

  exportarExcel() {
    Swal.fire({
      icon: 'info',
      title: 'Próximamente',
      text: 'Funcionalidad de exportación en desarrollo',
      confirmButtonColor: '#3498db'
    });
  }
}
