import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-cat-cultivo-sistema',
    templateUrl: './pronat-cat-cultivo-sistema.component.html',
    styleUrls: ['./pronat-cat-cultivo-sistema.component.css'],
    standalone: false
})
export class PRONATCatCultivoSistemaComponent implements OnInit {
  cultivosSistema: PRONATCatCultivoSistemaDTO[] = [];
  categoriasCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  form: FormGroup;
  mostrarDialog = false;
  modoEdicion = false;
  cargando = false;

  constructor(
    private fb: FormBuilder,
    private servicio: CatalogosService
  ) {
    this.form = this.fb.group({
      iCveCultivoSistema: [null],
      iCveCategoriaCultivo: ['', Validators.required],
      cDescCultivoSistema: ['', Validators.required],
      cClave: [''],
      bActivo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarCategoriasCultivo();
    this.cargarCultivosSistema();
  }

  async cargarCultivosSistema() {
    this.cargando = true;
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatCultivoSistemaCompleto().toPromise();
      if (response && response.value) {
        this.cultivosSistema = response.value;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los cultivos por sistema',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async cargarCategoriasCultivo() {
    try {
      const response = await this.servicio.Leer_Lista_PRONAT_CatCategoriaCultivo().toPromise();
      if (response && response.value) {
        this.categoriasCultivo = response.value.filter(c => c.bActivo);
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar las categorías de cultivo',
        confirmButtonColor: '#3085d6'
      });
    }
  }

  mostrarFormulario(cultivo?: PRONATCatCultivoSistemaDTO) {
    this.modoEdicion = !!cultivo;
    this.form.reset({ bActivo: true });
    
    if (cultivo) {
      this.form.patchValue(cultivo);
    }
    
    this.mostrarDialog = true;
  }

  cerrarModal() {
    this.mostrarDialog = false;
  }

  obtenerNombreCategoria(idCategoria: number): string {
    if (!idCategoria || !this.categoriasCultivo) return 'Desconocido';
    const categoria = this.categoriasCultivo.find(c => c.iCveCategoriaCultivo === idCategoria);
    return categoria ? categoria.cDescCategoriaCultivo : 'Desconocido';
  }

  async guardarCultivoSistema() {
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
    const cultivo: PRONATCatCultivoSistemaDTO = this.form.value;

    try {
      let response;
      if (this.modoEdicion) {
        response = await this.servicio.PRONAT_Editar_CatCultivoSistema(cultivo).toPromise();
      } else {
        response = await this.servicio.PRONAT_Registro_CatCultivoSistema(cultivo).toPromise();
      }

      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || (this.modoEdicion ? 'Cultivo por sistema actualizado correctamente' : 'Cultivo por sistema registrado correctamente'),
          confirmButtonColor: '#3085d6'
        });
        this.cerrarModal();
        await this.cargarCultivosSistema();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al guardar el cultivo por sistema',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  async confirmarEliminar(cultivo: PRONATCatCultivoSistemaDTO) {
    const result = await Swal.fire({
      title: '¿Está seguro?',
      text: `¿Desea eliminar el cultivo por sistema "${cultivo.cDescCultivoSistema}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await this.eliminarCultivoSistema(cultivo);
    }
  }

  async eliminarCultivoSistema(cultivo: PRONATCatCultivoSistemaDTO) {
    this.cargando = true;
    try {
      const cultivoActualizado: PRONATCatCultivoSistemaDTO = {
        iCveCultivoSistema: cultivo.iCveCultivoSistema,
        iCveCategoriaCultivo: cultivo.iCveCategoriaCultivo,
        cDescCultivoSistema: cultivo.cDescCultivoSistema,
        cClave: cultivo.cClave,
        bActivo: false
      };

      const response = await this.servicio.PRONAT_Editar_CatCultivoSistema(cultivoActualizado).toPromise();
      
      if (response && response.status) {
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.msg || 'Cultivo por sistema eliminado correctamente',
          confirmButtonColor: '#3085d6'
        });
        await this.cargarCultivosSistema();
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el cultivo por sistema',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }
}