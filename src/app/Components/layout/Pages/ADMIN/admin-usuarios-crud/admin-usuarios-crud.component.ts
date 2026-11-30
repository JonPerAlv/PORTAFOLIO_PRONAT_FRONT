import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { AdminService } from 'src/app/Services/admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-usuarios-crud',
  standalone: false,
  templateUrl: './admin-usuarios-crud.component.html',
  styleUrl: './admin-usuarios-crud.component.css'
})
export class AdminUsuariosCrudComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<any>([]);
  columnasTabla: string[] = ['cUsuario', 'cEmail', 'rol', 'estatus', 'dFechaRegistro', 'acciones'];
  
  cargando: boolean = false;
  roles: any[] = [];
  filtros = {
    busqueda: '',
    iCveRol: null,
    iCveEstatus: null
  };

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.cargarRoles();
    this.cargarUsuarios();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  cargarRoles(): void {
    this.adminService.obtenerRoles().subscribe({
      next: (response) => {
        if (response.status) {
          this.roles = response.value;
        }
      }
    });
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.adminService.reporteUsuarios({}).subscribe({
      next: (response) => {
        if (response.status) {
          this.dataSource.data = response.value;
        }
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error');
      }
    });
  }

  aplicarFiltros(): void {
    let datos = this.dataSource.data;
    
    // Filtro de búsqueda
    if (this.filtros.busqueda) {
      const busqueda = this.filtros.busqueda.toLowerCase();
      datos = datos.filter(u => 
        u.cUsuario?.toLowerCase().includes(busqueda) ||
        u.cEmail?.toLowerCase().includes(busqueda)
      );
    }

    // Filtro por rol
    if (this.filtros.iCveRol !== null) {
      datos = datos.filter(u => u.iCveRol === this.filtros.iCveRol);
    }

    // Filtro por estatus
    if (this.filtros.iCveEstatus !== null) {
      datos = datos.filter(u => u.iCveEstatus === this.filtros.iCveEstatus);
    }

    this.dataSource.data = datos;
  }

  nuevoUsuario(): void {
    Swal.fire({
      title: 'Crear Nuevo Usuario',
      html: `
        <input id="usuario" class="swal2-input" placeholder="Nombre de usuario">
        <input id="email" type="email" class="swal2-input" placeholder="Correo electrónico">
        <input id="password" type="password" class="swal2-input" placeholder="Contraseña">
        <select id="rol" class="swal2-select">
          ${this.roles.map(r => `<option value="${r.iCveRol}">${r.cDescRol}</option>`).join('')}
        </select>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const usuario = (document.getElementById('usuario') as HTMLInputElement).value;
        const email = (document.getElementById('email') as HTMLInputElement).value;
        const password = (document.getElementById('password') as HTMLInputElement).value;
        const rol = (document.getElementById('rol') as HTMLSelectElement).value;
        
        if (!usuario || !email || !password) {
          Swal.showValidationMessage('Todos los campos son requeridos');
          return false;
        }
        
        return { cUsuario: usuario, cEmail: email, cPassword: password, iCveRol: parseInt(rol) };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.crearUsuario(result.value).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Éxito', 'Usuario creado correctamente', 'success');
              this.cargarUsuarios();
            } else {
              Swal.fire('Error', response.msg, 'error');
            }
          }
        });
      }
    });
  }

  editarUsuario(usuario: any): void {
    Swal.fire({
      title: 'Editar Usuario',
      html: `
        <input id="email" type="email" class="swal2-input" placeholder="Correo" value="${usuario.cEmail}">
        <select id="rol" class="swal2-select">
          ${this.roles.map(r => `<option value="${r.iCveRol}" ${r.iCveRol === usuario.iCveRol ? 'selected' : ''}>${r.cDescRol}</option>`).join('')}
        </select>
      `,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        return {
          iCveUsuario: usuario.iCveUsuario,
          cEmail: (document.getElementById('email') as HTMLInputElement).value,
          iCveRol: parseInt((document.getElementById('rol') as HTMLSelectElement).value),
          iCveUsuarioModifica: JSON.parse(sessionStorage.getItem('usuario') || '{}').iCveUsuario
        };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.editarUsuario(result.value).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Éxito', 'Usuario actualizado', 'success');
              this.cargarUsuarios();
            }
          }
        });
      }
    });
  }

  cambiarPassword(usuario: any): void {
    Swal.fire({
      title: 'Cambiar Contraseña',
      html: '<input id="password" type="password" class="swal2-input" placeholder="Nueva contraseña">',
      showCancelButton: true,
      confirmButtonText: 'Cambiar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const password = (document.getElementById('password') as HTMLInputElement).value;
        if (!password) {
          Swal.showValidationMessage('La contraseña es requerida');
          return false;
        }
        return {
          iCveUsuario: usuario.iCveUsuario,
          cNuevaPassword: password,
          iCveUsuarioAdmin: JSON.parse(sessionStorage.getItem('usuario') || '{}').iCveUsuario
        };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.cambiarPasswordAdmin(result.value).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Éxito', 'Contraseña actualizada', 'success');
            }
          }
        });
      }
    });
  }

  toggleEstatus(usuario: any): void {
    const nuevoEstatus = usuario.iCveEstatus === 1 ? 0 : 1;
    const accion = nuevoEstatus === 1 ? 'activar' : 'desactivar';
    
    Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} usuario?`,
      text: `Se ${accion}á el usuario ${usuario.cUsuario}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.editarUsuario({
          iCveUsuario: usuario.iCveUsuario,
          iCveEstatus: nuevoEstatus,
          iCveUsuarioModifica: JSON.parse(sessionStorage.getItem('usuario') || '{}').iCveUsuario
        }).subscribe({
          next: (response) => {
            if (response.status) {
              Swal.fire('Éxito', `Usuario ${accion}do correctamente`, 'success');
              this.cargarUsuarios();
            }
          }
        });
      }
    });
  }
}
