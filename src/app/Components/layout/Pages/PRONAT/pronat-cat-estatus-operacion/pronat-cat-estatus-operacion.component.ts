import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatEstatusOperacionDTO } from 'src/app/Interfaces/pronat-cat-estatus-operacion-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-estatus-operacion',
    templateUrl: './pronat-cat-estatus-operacion.component.html',
    styleUrls: ['./pronat-cat-estatus-operacion.component.css'],
    standalone: false
})
export class PRONATCatEstatusOperacionComponent implements OnInit {
  estatusOperacion: PRONATCatEstatusOperacionDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveEstatusOperacion: [null],
      cTipoEstatusOperacion: ['', Validators.required],
      cDescEstatusOperacion: [''],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarEstatusOperacion();
  }

  async cargarEstatusOperacion() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatEstatusOperacionCompleto().toPromise();
      if (response && response.value) {
        this.estatusOperacion = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los estatus de operación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(estatus?: PRONATCatEstatusOperacionDTO) {
    this.modoEdicion = !!estatus;
    this.form.reset({ bActivo: true });
    
    if (estatus) {
      this.form.patchValue(estatus);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarEstatusOperacion() {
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
    const estatus: PRONATCatEstatusOperacionDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatEstatusOperacion(estatus).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatEstatusOperacion(estatus).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Estatus de operación actualizado correctamente' : 'Estatus de operación registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarEstatusOperacion();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el estatus de operación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(estatus: PRONATCatEstatusOperacionDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el estatus de operación "${estatus.cTipoEstatusOperacion}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarEstatusOperacion(estatus);
    }
  }

  async eliminarEstatusOperacion(estatus: PRONATCatEstatusOperacionDTO) {
    this.cargando = true;
    try {
      const estatusActualizado: PRONATCatEstatusOperacionDTO = {
        iCveEstatusOperacion: estatus.iCveEstatusOperacion,
        cTipoEstatusOperacion: estatus.cTipoEstatusOperacion,
        cDescEstatusOperacion: estatus.cDescEstatusOperacion,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatEstatusOperacion(estatusActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Estatus de operación eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarEstatusOperacion();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el estatus de operación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}