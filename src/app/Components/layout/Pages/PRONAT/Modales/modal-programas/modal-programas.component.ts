import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { PRONATProductorProgramasDTO } from 'src/app/Interfaces/pronat-productor-programas-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { ProgramasService } from 'src/app/Services/programas.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';


@Component({
    selector: 'app-modal-programas',
    templateUrl: './modal-programas.component.html',
    styleUrl: './modal-programas.component.css',
    providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class ModalProgramasComponent implements OnInit {
  programaForm: FormGroup;
  tituloAccion: string = "Agregar";
  botonAccion: string = "Guardar";
  loading: boolean = false;

  // Listas para combos
  listaCiclosProductivos: any[] = [];
  listaProgramas: any[] = [];
  PermisosEdicion: any;

  constructor(
    private fb: FormBuilder,
    private dialogActual: MatDialogRef<ModalProgramasComponent>,
    @Inject(MAT_DIALOG_DATA) public datos: any,
    private _utilidadService: UtilidadService,
    private _programasService: ProgramasService,
    private _catalogosService: CatalogosService
  ) {
    this.programaForm = this.fb.group({
      iCveRegistro: [null],
      iCveProductor: [null, Validators.required],
      dFechaInicio: [null, Validators.required],
      dFechaFin: [null],
      iCveProgramaPertenencia: [null, Validators.required],
      iCveUsuarioUltimaActualizacion: [null],
      dFechaUltimaActualizacion: [null],
      bActivo: [true]
    });

    if (this.datos.programa) {
      this.tituloAccion = "Editar";
      this.botonAccion = "Actualizar";
    }
  }

  async ngOnInit() {

    this.PermisosEdicion=this._utilidadService.obtenerPermisoDePagina('PRONAT_DatosProductor').bActualizacion


    //console.log(this.datos);
      this.programaForm.get('bActivo')?.valueChanges.subscribe((activo) => {
    const fechaFinControl = this.programaForm.get('dFechaFin');
    if (!activo) {
      fechaFinControl?.setValidators([Validators.required]);
    } else {
      fechaFinControl?.clearValidators();
      fechaFinControl?.setValue(null); // opcional: limpiar valor
    }
    fechaFinControl?.updateValueAndValidity();
  });

    try {
      // Cargar listas primero
      await this.cargarListas();
      
      // Si es edición, cargar datos de la Programa
      if (this.datos.programa) {
        this.cargarDatosprograma(this.datos.programa);
      } else {
        this.programaForm.get('iCveProductor')?.setValue(this.datos.iCveProductor);
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar los datos', 'error');
      this.dialogActual.close();
    }
  }

  async cargarListas(): Promise<void> {
    this.loading = true;
    try {
    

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

  cargarDatosprograma(programa: PRONATProductorProgramasDTO): void {
    this.programaForm.patchValue({
      iCveRegistro: programa.iCveRegistro,
      iCveProductor: programa.iCveProductor,
      dFechaInicio: programa.dFechaInicio,
      dFechaFin: programa.dFechaFin,
      iCveProgramaPertenencia: programa.iCveProgramaPertenencia,
      bActivo: programa.bActivo ?? true // ← AGREGADO
    });
  }

  async guardarprograma(): Promise<void> {
    this.loading = true;
    if (this.programaForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      this.loading = false;
      return;
    }

    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const programaData: PRONATProductorProgramasDTO = this.programaForm.getRawValue();
      programaData.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
programaData.iCveProductor = this.datos.iCveProductor;

      //console.log(programaData)
      let resultado: any;
      if (this.datos.programa) {
        // Actualizar
        resultado = await firstValueFrom(
          this._programasService.PRONAT_EditarprogramaXProductor(programaData)
        );
      } else {
        // Crear
        resultado = await firstValueFrom(
          this._programasService.PRONAT_CrearprogramaXProductor(programaData)
        );
      }

      if (resultado && resultado.value) {
        this._utilidadService.mostrarAlerta('Programa guardado correctamente', 'success');
        this.dialogActual.close('guardado');
      } else {
        this._utilidadService.mostrarAlerta('No se pudo guardar el Programa:'+resultado.msg, 'error');
      }
    } catch (error) {
      console.error('Error al guardar Programa:', error);
      this._utilidadService.mostrarAlerta('Error al guardar el Programa', 'error');
    } finally {
      this.loading = false;
    }
  }
}