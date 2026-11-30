import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IEtapaPreacticaDTO } from 'src/app/Interfaces/etapa-practica-dto';
import { InstrumentoLechePracticasDTO } from 'src/app/Interfaces/practica-leche-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
  selector: 'app-modal-agregar-practica-leche',
  templateUrl: './modal-agregar-practica-leche.component.html',
  styleUrls: ['./modal-agregar-practica-leche.component.css'],
  standalone: false
})
export class ModalAgregarPracticaLecheComponent {

  agregarPracticaForm: FormGroup;
  datosPracticaEdit: InstrumentoLechePracticasDTO;
  tituloModal: string = "Agregar";
  tituloBoton: string = "Agregar";

  constructor(private fb: FormBuilder, @Inject(MAT_DIALOG_DATA) public datos: any, private dialogActual: MatDialogRef<ModalAgregarPracticaLecheComponent>,
    private _utilidadService: UtilidadService) {
    this.agregarPracticaForm = this.fb.group({
      iIdPractica: ['',],
      iIdMes: ['',],
    });

    this.datosPracticaEdit = this.datos.datosPractica.practicaEdit;
    if (this.datosPracticaEdit != undefined) {
      this.tituloBoton = "Actualizar";
      this.tituloModal = "Editar"
      this.agregarPracticaForm.patchValue(this.datosPracticaEdit);
    }
  }

  cancelar(): void {

    this.dialogActual.close();
  }

  agregarPractica() {
    if (this.agregarPracticaForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      return;
    }

    const formValues = this.agregarPracticaForm.value;

    let practica: InstrumentoLechePracticasDTO = {
      iIdIntrumentoLechePractica: this.datosPracticaEdit != undefined ? this.datosPracticaEdit.iIdIntrumentoLechePractica : this.datos.datosPractica.nextId,
      iIdInstrumentoLeche: this.datos.datosPractica.iIdInstrumentoLeche,
      iIdPracticaNavigation: this.datos.datosPractica.practicas.find(p => p.iIdPracticaLeche == formValues.iIdPractica),
      iIdMesNavigation: this.datos.datosPractica.meses.find(m => m.iIdMes == Number(formValues.iIdMes)),
      iIdPractica: formValues.iIdPractica,
      iIdMes: formValues.iIdMes,
      
    }

    this.dialogActual.close(practica);
  }
}
