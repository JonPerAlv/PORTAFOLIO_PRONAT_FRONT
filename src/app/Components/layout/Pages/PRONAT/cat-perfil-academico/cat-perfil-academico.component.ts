// cat-perfil-academico.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CatPerfilAcademicoDTO } from 'src/app/Interfaces/cat-perfil-academico-dto';
import { MIGService } from 'src/app/Services/mig.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-cat-perfil-academico',
    templateUrl: './cat-perfil-academico.component.html',
    styleUrls: ['./cat-perfil-academico.component.css'],
    standalone: false
})
export class CatPerfilAcademicoComponent implements OnInit {
  perfiles: CatPerfilAcademicoDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: MIGService
  ) {
    this.form = this.fb.group({
      iCvePerfilAcademico: [null],
      cDescPerfilAcademico: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarPerfiles();
  }

  async cargarPerfiles() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Cat_PerfilAcademico().toPromise();
      if (response && response.value) {
        this.perfiles = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los perfiles académicos',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(perfil?: CatPerfilAcademicoDTO) {
    this.modoEdicion = !!perfil;
    this.form.reset({ bActivo: true });
    
    if (perfil) {
      this.form.patchValue(perfil);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarPerfil() {
    if (this.form.invalid) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Complete todos los campos requeridos',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    this.cargando = true;
    const perfil: CatPerfilAcademicoDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.Editar_Cat_PerfilAcademico(perfil).toPromise();
      } else {
        response = await this.servicio.RegistroCat_PerfilAcademico(perfil).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Perfil académico actualizado correctamente' : 'Perfil académico registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarPerfiles();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el perfil académico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(perfil: CatPerfilAcademicoDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el perfil "${perfil.cDescPerfilAcademico}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarPerfil(perfil);
    }
  }

  async eliminarPerfil(id: CatPerfilAcademicoDTO) {
    this.cargando = true;
    try {
      const perfil: CatPerfilAcademicoDTO = {
        iCvePerfilAcademico: id.iCvePerfilAcademico,
        cDescPerfilAcademico:id.cDescPerfilAcademico,
        bActivo: false
      };

      const response = await this.servicio.Editar_Cat_PerfilAcademico(perfil).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Perfil académico eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarPerfiles();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el perfil académico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}