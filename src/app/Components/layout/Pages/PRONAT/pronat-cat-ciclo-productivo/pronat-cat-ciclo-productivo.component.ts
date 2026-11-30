import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatCicloProductivoDTO } from 'src/app/Interfaces/pronat-cat-ciclo-productivo-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-ciclo-productivo',
    templateUrl: './pronat-cat-ciclo-productivo.component.html',
    styleUrls: ['./pronat-cat-ciclo-productivo.component.css'],
    standalone: false
})
export class PRONATCatCicloProductivoComponent implements OnInit {
  ciclosProductivos: PRONATCatCicloProductivoDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveCicloProductivo: [null],
      cDescCicloProductivo: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarCiclosProductivos();
  }

  async cargarCiclosProductivos() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatCicloProductivo().toPromise();
      if (response && response.value) {
        this.ciclosProductivos = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los ciclos productivos',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(ciclo?: PRONATCatCicloProductivoDTO) {
    this.modoEdicion = !!ciclo;
    this.form.reset({ bActivo: true });
    
    if (ciclo) {
      this.form.patchValue(ciclo);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarCicloProductivo() {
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
    const ciclo: PRONATCatCicloProductivoDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatCicloProductivo(ciclo).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatCicloProductivo(ciclo).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Ciclo productivo actualizado correctamente' : 'Ciclo productivo registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarCiclosProductivos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el ciclo productivo',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(ciclo: PRONATCatCicloProductivoDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el ciclo productivo "${ciclo.cDescCicloProductivo}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarCicloProductivo(ciclo);
    }
  }

  async eliminarCicloProductivo(ciclo: PRONATCatCicloProductivoDTO) {
    this.cargando = true;
    try {
      const cicloActualizado: PRONATCatCicloProductivoDTO = {
        iCveCicloProductivo: ciclo.iCveCicloProductivo,
        cDescCicloProductivo: ciclo.cDescCicloProductivo,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatCicloProductivo(cicloActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Ciclo productivo eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarCiclosProductivos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el ciclo productivo',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}