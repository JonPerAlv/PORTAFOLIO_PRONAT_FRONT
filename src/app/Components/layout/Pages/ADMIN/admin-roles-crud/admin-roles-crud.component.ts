import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { AdminService } from 'src/app/Services/admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-roles-crud',
  standalone: false,
  templateUrl: './admin-roles-crud.component.html',
  styleUrl: './admin-roles-crud.component.css'
})
export class AdminRolesCrudComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<any>([]);
  columnasTabla: string[] = ['iCveRol', 'cDescRol', 'estatus', 'totalUsuarios', 'dFechaRegistro', 'acciones'];
  
  cargando: boolean = false;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  cargarRoles(): void {
    this.cargando = true;
    this.adminService.obtenerRoles().subscribe({
      next: (response) => {
        if (response.status) {
          this.dataSource.data = response.value;
        }
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        Swal.fire('Error', 'No se pudieron cargar los roles', 'error');
      }
    });
  }

  nuevoRol(): void {
    Swal.fire({
      title: 'Crear Nuevo Rol',
      html: `
        <input id="nombre" class="swal2-input" placeholder="Nombre del rol">
        <select id="estatus" class="swal2-select">
          <option value="1">Activo</option>
          <option value="0">Inactivo</option>
        </select>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const nombre = (document.getElementById('nombre') as HTMLInputElement).value;
        const estatus = (document.getElementById('estatus') as HTMLSelectElement).value;
        
        if (!nombre) {
          Swal.showValidationMessage('El nombre del rol es requerido');
          return false;
        }
        
        return { cDescRol: nombre, iCveEstatus: parseInt(estatus) };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const iCveUsuario = JSON.parse(sessionStorage.getItem('usuario') || '{}').iCveUsuario;
        this.adminService.crearRol(result.value, iCveUsuario).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Éxito', 'Rol creado correctamente', 'success');
              this.cargarRoles();
            } else {
              Swal.fire('Error', response.msg, 'error');
            }
          }
        });
      }
    });
  }

  editarRol(rol: any): void {
    Swal.fire({
      title: 'Editar Rol',
      html: `
        <input id="nombre" class="swal2-input" placeholder="Nombre" value="${rol.cDescRol}">
        <select id="estatus" class="swal2-select">
          <option value="1" ${rol.iCveEstatus === 1 ? 'selected' : ''}>Activo</option>
          <option value="0" ${rol.iCveEstatus === 0 ? 'selected' : ''}>Inactivo</option>
        </select>
      `,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        return {
          iCveRol: rol.iCveRol,
          cDescRol: (document.getElementById('nombre') as HTMLInputElement).value,
          iCveEstatus: parseInt((document.getElementById('estatus') as HTMLSelectElement).value)
        };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.editarRol(result.value).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Éxito', 'Rol actualizado', 'success');
              this.cargarRoles();
            }
          }
        });
      }
    });
  }

  eliminarRol(rol: any): void {
    if (rol.totalUsuarios > 0) {
      Swal.fire('No permitido', 'No se puede eliminar un rol que tiene usuarios asignados', 'warning');
      return;
    }

    if (rol.iCveRol === 0) {
      Swal.fire('No permitido', 'No se puede eliminar el rol de Administrador', 'warning');
      return;
    }

    Swal.fire({
      title: '¿Eliminar rol?',
      text: `Se eliminará el rol "${rol.cDescRol}"`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33'
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.editarRol({ iCveRol: rol.iCveRol, iCveEstatus: 0, cDescRol: rol.cDescRol }).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Eliminado', 'Rol eliminado correctamente', 'success');
              this.cargarRoles();
            } else {
              Swal.fire('Error', response.msg, 'error');
            }
          }
        });
      }
    });
  }

  gestionarPermisos(rol: any): void {
    // Obtener permisos del rol
    this.adminService.obtenerPermisosPorRol(rol.iCveRol).subscribe({
      next: (response) => {
        if (response.status && response.value) {
          this.mostrarModalPermisos(rol, response.value);
        } else {
          Swal.fire('Error', response.msg || 'No se pudieron cargar los permisos', 'error');
        }
      },
      error: (error) => {
        console.error('Error al cargar permisos:', error);
        Swal.fire('Error', 'Error al cargar los permisos del rol', 'error');
      }
    });
  }

  private mostrarModalPermisos(rol: any, permisos: any[]): void {
    // Construir HTML de la tabla de permisos
    let permisosHtml = `
      <div style="max-height: 400px; overflow-y: auto;">
        <table class="table table-sm table-bordered">
          <thead class="thead-light">
            <tr>
              <th>Herramienta</th>
              <th>Página</th>
              <th>Acceso</th>
              <th>Insertar</th>
              <th>Actualizar</th>
              <th>Eliminar</th>
            </tr>
          </thead>
          <tbody>
    `;

    permisos.forEach(permiso => {
      permisosHtml += `
        <tr>
          <td>${permiso.cDescHerramienta || 'N/A'}</td>
          <td>${permiso.cDescPagina || 'N/A'}</td>
          <td><i class="material-icons ${permiso.bAcceso ? 'text-success' : 'text-danger'}">${permiso.bAcceso ? 'check_circle' : 'cancel'}</i></td>
          <td><i class="material-icons ${permiso.bInsertar ? 'text-success' : 'text-danger'}">${permiso.bInsertar ? 'check_circle' : 'cancel'}</i></td>
          <td><i class="material-icons ${permiso.bActualizar ? 'text-success' : 'text-danger'}">${permiso.bActualizar ? 'check_circle' : 'cancel'}</i></td>
          <td><i class="material-icons ${permiso.bEliminar ? 'text-success' : 'text-danger'}">${permiso.bEliminar ? 'check_circle' : 'cancel'}</i></td>
        </tr>
      `;
    });

    permisosHtml += `
          </tbody>
        </table>
      </div>
    `;

    Swal.fire({
      title: `Permisos del Rol: ${rol.cDescRol}`,
      html: permisosHtml,
      icon: 'info',
      width: '800px',
      confirmButtonText: 'Cerrar',
      customClass: {
        popup: 'permisos-modal'
      }
    });
  }
}
