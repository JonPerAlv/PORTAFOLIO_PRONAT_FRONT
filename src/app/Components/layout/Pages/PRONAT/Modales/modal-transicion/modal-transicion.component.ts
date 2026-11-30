import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { PRONATLeerTransicionActivoXProductorDTO } from 'src/app/Interfaces/pronat-leer-transicion-activo-xproductor-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';

@Component({
    selector: 'app-modal-transicion',
    templateUrl: './modal-transicion.component.html',
    styleUrls: ['./modal-transicion.component.css'],
    standalone: false
})
export class ModalTransicionComponent implements OnInit {
  transicionForm: FormGroup;
  tituloAccion: string = "Agregar";
  botonAccion: string = "Guardar";
  loading: boolean = false;

  // Listas para combos
  listaCiclosProductivos: any[] = [];
  listaProgramas: any[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogActual: MatDialogRef<ModalTransicionComponent>,
    @Inject(MAT_DIALOG_DATA) public datos: any,
    private _utilidadService: UtilidadService,
    private _productoresService: ProductoresService,
    private _catalogosService: CatalogosService
  ) {
    this.transicionForm = this.fb.group({
      iCveRegistro: [null],
      iCveProductor: [null, Validators.required],
      iCveCicloProductivo: [null, Validators.required],
      cDescCicloProductivo: [''],
      iCveProgramaPertenencia: [null, Validators.required],
      cDescProgramaPertenencia: [''],
      fSuperficieTransicion: [null, [Validators.required, Validators.min(0.01)]],
      iCveUsuarioUltimaActualizacion: [null],
      dFechaUltimaActualizacion: [null],
      bActivo: [true]
    });

    if (this.datos.transicion) {
      this.tituloAccion = "Editar";
      this.botonAccion = "Actualizar";
    }
  }

  async ngOnInit() {
    try {
      // Cargar listas primero
      await this.cargarListas();
      
      // Si es edición, cargar datos de la transición
      if (this.datos.transicion) {
        this.cargarDatosTransicion(this.datos.transicion);
      } else {
        this.transicionForm.get('iCveProductor')?.setValue(this.datos.iCveProductor);
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos', 'error');
      this.dialogActual.close();
    }
  }

  async cargarListas(): Promise<void> {
    this.loading = true;
    try {
      // Cargar ciclos productivos
      const ciclos = await firstValueFrom(
        this._catalogosService.Leer_Lista_PRONAT_CatCicloProductivo()
      );
      this.listaCiclosProductivos = ciclos.value;

      // Cargar programas
      const programas = await firstValueFrom(
        this._catalogosService.Leer_Lista_PRONAT_CatProgramaPertenencia()
      );
      this.listaProgramas = programas.value;
    } catch (error) {
      console.error('Error cargando listas:', error);
      throw error;
    } finally {
      this.loading = false;
    }
  }

  cargarDatosTransicion(transicion: PRONATLeerTransicionActivoXProductorDTO): void {
    this.transicionForm.patchValue({
      iCveRegistro: transicion.iCveRegistro,
      iCveProductor: transicion.iCveProductor,
      iCveCicloProductivo: transicion.iCveCicloProductivo,
      cDescCicloProductivo: transicion.cDescCicloProductivo,
      iCveProgramaPertenencia: transicion.iCveProgramaPertenencia,
      cDescProgramaPertenencia: transicion.cDescProgramaPertenencia,
      fSuperficieTransicion: transicion.fSuperficieTransicion,
      bActivo: transicion.bActivo ?? true // ← AGREGADO
    });
  }

  async guardarTransicion(): Promise<void> {
    this.loading = true;
    if (this.transicionForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      this.loading = false;
      return;
    }

    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const transicionData = this.transicionForm.getRawValue();
      transicionData.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;

      //console.log(this.datos.transicion)
      let resultado: any;
      if (this.datos.transicion) {
        // Actualizar
        resultado = await firstValueFrom(
          this._productoresService.PRONAT_EditarTransicionXProductor(transicionData)
        );
      } else {
        // Crear
        resultado = await firstValueFrom(
          this._productoresService.PRONAT_CrearTransicionXProductor(transicionData)
        );
      }

      if (resultado && resultado.value) {
        this._utilidadService.mostrarAlerta('Transición guardada correctamente', 'success');
        this.dialogActual.close('guardado');
      } else {
        this._utilidadService.mostrarAlerta('No se pudo guardar la transición:'+resultado.msg, 'error');
      }
    } catch (error) {
      console.error('Error al guardar transición:', error);
      this._utilidadService.mostrarAlerta('Error al guardar la transición', 'error');
    } finally {
      this.loading = false;
    }
  }
}