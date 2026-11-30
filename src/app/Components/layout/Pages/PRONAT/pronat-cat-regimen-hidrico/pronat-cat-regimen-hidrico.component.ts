import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatRegimenHidricoDTO } from 'src/app/Interfaces/pronat-cat-regimen-hidrico-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-regimen-hidrico',
    templateUrl: './pronat-cat-regimen-hidrico.component.html',
    styleUrls: ['./pronat-cat-regimen-hidrico.component.css'],
    standalone: false
})
export class PRONATCatRegimenHidricoComponent implements OnInit {
  regimenesHidricos: PRONATCatRegimenHidricoDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService,
  ) {
    this.form = this.fb.group({
      iCveRegimenHidrico: [null],
      cDescRegimenHidrico: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarRegimenesHidricos();
  }

  async cargarRegimenesHidricos() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatRegimenHidrico().toPromise();
      if (response && response.value) {
        this.regimenesHidricos = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los regímenes hídricos',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(regimen?: PRONATCatRegimenHidricoDTO) {
    this.modoEdicion = !!regimen;
    this.form.reset({ bActivo: true });
    
    if (regimen) {
      this.form.patchValue(regimen);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarRegimenHidrico() {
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
    const regimen: PRONATCatRegimenHidricoDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatRegimenHidrico(regimen).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatRegimenHidrico(regimen).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Régimen hídrico actualizado correctamente' : 'Régimen hídrico registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarRegimenesHidricos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el régimen hídrico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(regimen: PRONATCatRegimenHidricoDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el régimen hídrico "${regimen.cDescRegimenHidrico}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarRegimenHidrico(regimen);
    }
  }

  async eliminarRegimenHidrico(regimen: PRONATCatRegimenHidricoDTO) {
    this.cargando = true;
    try {
      const regimenActualizado: PRONATCatRegimenHidricoDTO = {
        iCveRegimenHidrico: regimen.iCveRegimenHidrico,
        cDescRegimenHidrico: regimen.cDescRegimenHidrico,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatRegimenHidrico(regimenActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Régimen hídrico eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarRegimenesHidricos();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el régimen hídrico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}