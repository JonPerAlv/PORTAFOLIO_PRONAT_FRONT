import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatProgramaPertenenciaDTO } from 'src/app/Interfaces/pronat-cat-programa-pertenencia-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-programa-pertenencia',
    templateUrl: './pronat-cat-programa-pertenencia.component.html',
    styleUrls: ['./pronat-cat-programa-pertenencia.component.css'],
    standalone: false
})
export class PRONATCatProgramaPertenenciaComponent implements OnInit {
  programasPertenencia: PRONATCatProgramaPertenenciaDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveProgramaPertenencia: [null],
      cDescProgramaPertenencia: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarProgramasPertenencia();
  }

  async cargarProgramasPertenencia() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatProgramaPertenencia().toPromise();
      if (response && response.value) {
        this.programasPertenencia = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los programas de pertenencia',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(programa?: PRONATCatProgramaPertenenciaDTO) {
    this.modoEdicion = !!programa;
    this.form.reset({ bActivo: true });
    
    if (programa) {
      this.form.patchValue(programa);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarProgramaPertenencia() {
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
    const programa: PRONATCatProgramaPertenenciaDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatProgramaPertenencia(programa).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatProgramaPertenencia(programa).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Programa de pertenencia actualizado correctamente' : 'Programa de pertenencia registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarProgramasPertenencia();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el programa de pertenencia',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(programa: PRONATCatProgramaPertenenciaDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el programa de pertenencia "${programa.cDescProgramaPertenencia}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarProgramaPertenencia(programa);
    }
  }

  async eliminarProgramaPertenencia(programa: PRONATCatProgramaPertenenciaDTO) {
    this.cargando = true;
    try {
      const programaActualizado: PRONATCatProgramaPertenenciaDTO = {
        iCveProgramaPertenencia: programa.iCveProgramaPertenencia,
        cDescProgramaPertenencia: programa.cDescProgramaPertenencia,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatProgramaPertenencia(programaActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Programa de pertenencia eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarProgramasPertenencia();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el programa de pertenencia',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}