import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-categoria-cultivo',
    templateUrl: './pronat-cat-categoria-cultivo.component.html',
    styleUrls: ['./pronat-cat-categoria-cultivo.component.css'],
    standalone: false
})
export class PRONATCatCategoriaCultivoComponent implements OnInit {
  categorias: PRONATCatCategoriaCultivoDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveCategoriaCultivo: [null],
      cDescCategoriaCultivo: ['', Validators.required],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarCategorias();
  }

  async cargarCategorias() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatCategoriaCultivo().toPromise();
      if (response && response.value) {
        this.categorias = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar las categorías de cultivo',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  mostrarFormulario(categoria?: PRONATCatCategoriaCultivoDTO) {
    this.modoEdicion = !!categoria;
    this.form.reset({ bActivo: true });
    
    if (categoria) {
      this.form.patchValue(categoria);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  async guardarCategoria() {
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
    const categoria: PRONATCatCategoriaCultivoDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatCategoriaCultivo(categoria).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatCategoriaCultivo(categoria).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Categoría de cultivo actualizada correctamente' : 'Categoría de cultivo registrada correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarCategorias();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar la categoría de cultivo',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(categoria: PRONATCatCategoriaCultivoDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar la categoría "${categoria.cDescCategoriaCultivo}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarCategoria(categoria);
    }
  }

  async eliminarCategoria(categoria: PRONATCatCategoriaCultivoDTO) {
    this.cargando = true;
    try {
      const categoriaActualizada: PRONATCatCategoriaCultivoDTO = {
        iCveCategoriaCultivo: categoria.iCveCategoriaCultivo,
        cDescCategoriaCultivo: categoria.cDescCategoriaCultivo,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatCategoriaCultivo(categoriaActualizada).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Categoría de cultivo eliminada correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarCategorias();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar la categoría de cultivo',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}