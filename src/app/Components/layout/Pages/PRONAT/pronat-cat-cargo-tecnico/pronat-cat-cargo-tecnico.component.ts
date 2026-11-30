

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatCargoTecnicoDTO } from 'src/app/Interfaces/pronat-cat-cargo-tecnico-dto';
import { MIGService } from 'src/app/Services/mig.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-cargo-tecnico',
    templateUrl: './pronat-cat-cargo-tecnico.component.html',
    styleUrls: ['./pronat-cat-cargo-tecnico.component.css'],
    standalone: false
})
export class PRONATCatCargoTecnicoComponent implements OnInit {
  cargos: PRONATCatCargoTecnicoDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveCargoTecnico: [null],
      cDescCargoTecnico: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarCargos();
  }

  async cargarCargos() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatCargoTecnico().toPromise();
      if (response && response.value) {
        this.cargos = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los cargos técnicos',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(cargo?: PRONATCatCargoTecnicoDTO) {
    this.modoEdicion = !!cargo;
    this.form.reset({ bActivo: true });
    
    if (cargo) {
      this.form.patchValue(cargo);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarCargo() {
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
    const cargo: PRONATCatCargoTecnicoDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatCargoTecnico(cargo).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatCargoTecnico(cargo).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Cargo técnico actualizado correctamente' : 'Cargo técnico registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarCargos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el cargo técnico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(cargo: PRONATCatCargoTecnicoDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el cargo "${cargo.cDescCargoTecnico}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarCargo(cargo);
    }
  }

  async eliminarCargo(cargo: PRONATCatCargoTecnicoDTO) {
    this.cargando = true;
    try {
      const cargoActualizado: PRONATCatCargoTecnicoDTO = {
        iCveCargoTecnico: cargo.iCveCargoTecnico,
        cDescCargoTecnico: cargo.cDescCargoTecnico,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatCargoTecnico(cargoActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Cargo técnico eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarCargos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el cargo técnico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}