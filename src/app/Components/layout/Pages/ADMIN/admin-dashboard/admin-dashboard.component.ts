import { Component, OnInit } from '@angular/core';
import { AdminService } from 'src/app/Services/admin.service';
import Swal from 'sweetalert2';

interface EstadisticasAdmin {
  totalUsuarios: number;
  usuariosActivos: number;
  usuariosInactivos: number;
  usuariosDeshabilitados: number;
  totalRoles: number;
  fechaConsulta: Date;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  estadisticas: EstadisticasAdmin | null = null;
  cargando: boolean = false;
  usuarioActual: any = null;

  constructor(
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.verificarPermisoAdmin();
    this.cargarEstadisticas();
  }

  verificarPermisoAdmin(): void {
    const usuarioSession = sessionStorage.getItem('usuario');
    if (usuarioSession) {
      this.usuarioActual = JSON.parse(usuarioSession);
      
      // Verificar que sea administrador (iCveRol = 0)
      if (this.usuarioActual.iCveRol !== 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Acceso Restringido',
          text: 'Solo los administradores pueden acceder a este módulo',
          confirmButtonText: 'Entendido'
        });
      }
    }
  }

  cargarEstadisticas(): void {
    this.cargando = true;
    this.adminService.obtenerEstadisticasBD().subscribe({
      next: (response) => {
        if (response.status) {
          this.estadisticas = response.value;
        } else {
          this.mostrarError('No se pudieron cargar las estadísticas');
        }
        this.cargando = false;
      },
      error: (error) => {
        this.mostrarError('Error al cargar estadísticas: ' + error.message);
        this.cargando = false;
      }
    });
  }

  verificarEstadoSQL(): void {
    Swal.fire({
      title: 'Verificando Estado',
      text: 'Consultando estado de SQL Server...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
        this.adminService.verificarEstadoSQL().subscribe({
          next: (response) => {
            Swal.close();
            if (response.status) {
              Swal.fire({
                icon: 'success',
                title: 'SQL Server Activo',
                html: `
                  <strong>Estado:</strong> ${response.value.estado || 'Running'}<br>
                  <strong>Versión:</strong> ${response.value.version || 'N/A'}<br>
                  <strong>Conexiones Activas:</strong> ${response.value.conexiones || 0}
                `
              });
            } else {
              this.mostrarError('No se pudo verificar el estado de SQL Server');
            }
          },
          error: (error) => {
            Swal.close();
            this.mostrarError('Error al verificar estado: ' + error.message);
          }
        });
      }
    });
  }

  calcularPorcentajeActivos(): number {
    if (!this.estadisticas || this.estadisticas.totalUsuarios === 0) return 0;
    return Math.round((this.estadisticas.usuariosActivos / this.estadisticas.totalUsuarios) * 100);
  }

  private mostrarError(mensaje: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: mensaje
    });
  }
}
