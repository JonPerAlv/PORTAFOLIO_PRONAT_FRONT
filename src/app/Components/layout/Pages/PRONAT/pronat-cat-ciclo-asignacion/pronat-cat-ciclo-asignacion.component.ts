import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatCicloAsignacionDTO } from 'src/app/Interfaces/pronat-cat-ciclo-asignacion-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-ciclo-asignacion',
    templateUrl: './pronat-cat-ciclo-asignacion.component.html',
    styleUrls: ['./pronat-cat-ciclo-asignacion.component.css'],
    standalone: false
})
export class PRONATCatCicloAsignacionComponent implements OnInit {
  ciclos: PRONATCatCicloAsignacionDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;
  meses = [
    { value: 1, name: 'Enero' },
    { value: 2, name: 'Febrero' },
    { value: 3, name: 'Marzo' },
    { value: 4, name: 'Abril' },
    { value: 5, name: 'Mayo' },
    { value: 6, name: 'Junio' },
    { value: 7, name: 'Julio' },
    { value: 8, name: 'Agosto' },
    { value: 9, name: 'Septiembre' },
    { value: 10, name: 'Octubre' },
    { value: 11, name: 'Noviembre' },
    { value: 12, name: 'Diciembre' }
  ];

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveCicloAsignacion: [null],
      iAnio: ['', [Validators.required, Validators.min(2000), Validators.max(2100)]],
      iMes: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarCiclos();
  }

  async cargarCiclos() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatCicloAsignacion().toPromise();
      if (response && response.value) {
        this.ciclos = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los ciclos de asignación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(ciclo?: PRONATCatCicloAsignacionDTO) {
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

  obtenerNombreMes(numeroMes: number): string {
    const mes = this.meses.find(m => m.value === numeroMes);
    return mes ? mes.name : 'Desconocido';
  }

  async guardarCiclo() {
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
    const ciclo: PRONATCatCicloAsignacionDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatCicloAsignacion(ciclo).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatCicloAsignacion(ciclo).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Ciclo de asignación actualizado correctamente' : 'Ciclo de asignación registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarCiclos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el ciclo de asignación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(ciclo: PRONATCatCicloAsignacionDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el ciclo ${this.obtenerNombreMes(ciclo.iMes)}/${ciclo.iAnio}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarCiclo(ciclo);
    }
  }

  async eliminarCiclo(ciclo: PRONATCatCicloAsignacionDTO) {
    this.cargando = true;
    try {
      const cicloActualizado: PRONATCatCicloAsignacionDTO = {
        iCveCicloAsignacion: ciclo.iCveCicloAsignacion,
        iAnio: ciclo.iAnio,
        iMes: ciclo.iMes,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatCicloAsignacion(cicloActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Ciclo de asignación eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarCiclos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el ciclo de asignación',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}