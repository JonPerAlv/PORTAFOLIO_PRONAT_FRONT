import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatRegionDTO } from 'src/app/Interfaces/pronat-cat-region-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-region',
    templateUrl: './pronat-cat-region.component.html',
    styleUrls: ['./pronat-cat-region.component.css'],
    standalone: false
})
export class PRONATCatRegionComponent implements OnInit {
  regiones: PRONATCatRegionDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveRegion: [null],
      cDescRegion: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarRegiones();
  }

  async cargarRegiones() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatRegion().toPromise();
      if (response && response.value) {
        this.regiones = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar las regiones',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(region?: PRONATCatRegionDTO) {
    this.modoEdicion = !!region;
    this.form.reset({ bActivo: true });
    
    if (region) {
      this.form.patchValue(region);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarRegion() {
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
    const region: PRONATCatRegionDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatRegion(region).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatRegion(region).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Región actualizada correctamente' : 'Región registrada correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarRegiones();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar la región',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(region: PRONATCatRegionDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar la región "${region.cDescRegion}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarRegion(region);
    }
  }

  async eliminarRegion(region: PRONATCatRegionDTO) {
    this.cargando = true;
    try {
      const regionActualizada: PRONATCatRegionDTO = {
        iCveRegion: region.iCveRegion,
        cDescRegion: region.cDescRegion,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatRegion(regionActualizada).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Región eliminada correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarRegiones();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar la región',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}