import { Component, OnInit } from '@angular/core';
import { InstrumentosService, InstrumentoProgramacionListaDTO } from 'src/app/Services/instrumentos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import Swal from 'sweetalert2';

interface ReporteEstadistico {
  totalInstrumentos: number;
  totalAsignaciones: number;
  instrumentosActivos: number;
  instrumentosInactivos: number;
  promedioAsignaciones: number;
  cultivoMasUsado: string;
}

interface ReportePorCultivo {
  cultivo: string;
  totalInstrumentos: number;
  totalAsignaciones: number;
  activos: number;
  inactivos: number;
}

@Component({
  selector: 'app-instrumentos-reportes',
  standalone: false,
  templateUrl: './instrumentos-reportes.component.html',
  styleUrl: './instrumentos-reportes.component.css'
})
export class InstrumentosReportesComponent implements OnInit {
  instrumentos: InstrumentoProgramacionListaDTO[] = [];
  cultivosSistema: PRONATCatCultivoSistemaDTO[] = [];
  
  cargando = false;
  reporteGeneral: ReporteEstadistico = {
    totalInstrumentos: 0,
    totalAsignaciones: 0,
    instrumentosActivos: 0,
    instrumentosInactivos: 0,
    promedioAsignaciones: 0,
    cultivoMasUsado: 'N/A'
  };
  
  reportesPorCultivo: ReportePorCultivo[] = [];
  filtroAnio: number | undefined = undefined;
  aniosDisponibles: number[] = [];

  constructor(
    private instrumentosService: InstrumentosService,
    private catalogosService: CatalogosService
  ) {
    // Generar años disponibles (últimos 5 años)
    const anioActual = new Date().getFullYear();
    for (let i = 0; i < 5; i++) {
      this.aniosDisponibles.push(anioActual - i);
    }
    this.filtroAnio = anioActual;
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  async cargarDatos() {
    this.cargando = true;
    try {
      await Promise.all([
        this.cargarCultivos(),
        this.cargarInstrumentos()
      ]);
      this.generarReportes();
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los datos para reportes',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async cargarCultivos() {
    const response = await this.catalogosService.Leer_Lista_PRONAT_CatCultivoSistemaCompleto().toPromise();
    if (response && response.value) {
      this.cultivosSistema = response.value;
    }
  }

  async cargarInstrumentos() {
    const response = await this.instrumentosService.ListarInstrumentosProgramacion(
      undefined,
      this.filtroAnio,
      false // Incluir todos (activos e inactivos)
    ).toPromise();
    
    if (response && response.value) {
      this.instrumentos = response.value;
    }
  }

  generarReportes() {
    // Reporte general
    this.reporteGeneral.totalInstrumentos = this.instrumentos.length;
    this.reporteGeneral.totalAsignaciones = this.instrumentos.reduce((sum, i) => sum + i.iTotalAsignaciones, 0);
    this.reporteGeneral.instrumentosActivos = this.instrumentos.filter(i => i.bActivo).length;
    this.reporteGeneral.instrumentosInactivos = this.instrumentos.filter(i => !i.bActivo).length;
    this.reporteGeneral.promedioAsignaciones = this.reporteGeneral.totalInstrumentos > 0 
      ? this.reporteGeneral.totalAsignaciones / this.reporteGeneral.totalInstrumentos 
      : 0;

    // Cultivo más usado
    const cultivosCounts = new Map<string, number>();
    this.instrumentos.forEach(i => {
      const cultivo = i.cDescCultivoSistema || 'Sin especificar';
      cultivosCounts.set(cultivo, (cultivosCounts.get(cultivo) || 0) + 1);
    });
    
    if (cultivosCounts.size > 0) {
      const [cultivoMax] = Array.from(cultivosCounts.entries())
        .sort((a, b) => b[1] - a[1]);
      this.reporteGeneral.cultivoMasUsado = cultivoMax[0];
    }

    // Reporte por cultivo
    this.reportesPorCultivo = [];
    const cultivosAgrupados = new Map<string, InstrumentoProgramacionListaDTO[]>();
    
    this.instrumentos.forEach(i => {
      const cultivo = i.cDescCultivoSistema || 'Sin especificar';
      if (!cultivosAgrupados.has(cultivo)) {
        cultivosAgrupados.set(cultivo, []);
      }
      cultivosAgrupados.get(cultivo)!.push(i);
    });

    cultivosAgrupados.forEach((instrumentos, cultivo) => {
      this.reportesPorCultivo.push({
        cultivo,
        totalInstrumentos: instrumentos.length,
        totalAsignaciones: instrumentos.reduce((sum, i) => sum + i.iTotalAsignaciones, 0),
        activos: instrumentos.filter(i => i.bActivo).length,
        inactivos: instrumentos.filter(i => !i.bActivo).length
      });
    });

    // Ordenar por total de asignaciones (descendente)
    this.reportesPorCultivo.sort((a, b) => b.totalAsignaciones - a.totalAsignaciones);
  }

  exportarPDF() {
    Swal.fire({
      icon: 'info',
      title: 'Próximamente',
      text: 'Funcionalidad de exportación a PDF en desarrollo',
      confirmButtonColor: '#3498db'
    });
  }

  exportarExcel() {
    Swal.fire({
      icon: 'info',
      title: 'Próximamente',
      text: 'Funcionalidad de exportación a Excel en desarrollo',
      confirmButtonColor: '#3498db'
    });
  }
}
