import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Insumos } from 'src/app/Components/layout/Utilidades/constants/catalogos.constants';
import { IEtapaPreacticaDTO } from 'src/app/Interfaces/etapa-practica-dto';
import { CatPracticaDTO } from 'src/app/Interfaces/pronat-cat-practica-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
  selector: 'app-modal-agregar-practica',
  templateUrl: './modal-agregar-practica.component.html',
  styleUrl: './modal-agregar-practica.component.css',
  standalone: false
})
export class ModalAgregarPracticaComponent {
  agregarPracticaForm: FormGroup;
  datosPracticaEdit: IEtapaPreacticaDTO;
  tituloModal: string = "Agregar";
  tituloBoton: string = "Agregar";

  constructor(private fb: FormBuilder, @Inject(MAT_DIALOG_DATA) public datos: any, private dialogActual: MatDialogRef<ModalAgregarPracticaComponent>,
    private _utilidadService: UtilidadService) {


    this.agregarPracticaForm = this.fb.group({
      iIdPractica: ['', Validators.required],
      iIdTipoManejo: ['', Validators.required],
      iIdInsumo: ['', Validators.required],
      cOtrosInsumos: [{ value: '', disabled: true },],
      iCantidadAplicada: ['', [Validators.required, this._utilidadService.decimalRangeValidator(0, 2000)]],
      iIdUnidad: ['', Validators.required],
      iJornalServicio: ['', [Validators.required, this._utilidadService.decimalRangeValidator(0, 100)]],
      iIdMes: ['', Validators.required],
    });

    this.agregarPracticaForm.get('iIdInsumo').valueChanges.subscribe(idInsumo => {
      this.habilitarOtrosInsumos(idInsumo);
    });


    this.datosPracticaEdit = this.datos.datosPractica.practicaEdit;
    if (this.datosPracticaEdit != undefined) {
      this.tituloBoton = "Actualizar";
      this.tituloModal = "Editar"
      this.agregarPracticaForm.patchValue(this.datosPracticaEdit);
    }
  }

  habilitarOtrosInsumos(idInsumo: number): void {
    const otrosInsumos = this.agregarPracticaForm.get('cOtrosInsumos');
    const cantidadCtrl = this.agregarPracticaForm.get('iCantidadAplicada');
    if (idInsumo == Number(Insumos.OtrosInsumos)) {
      otrosInsumos.enable();
      otrosInsumos.addValidators([Validators.required, Validators.maxLength(30)]);
      otrosInsumos.updateValueAndValidity();
    } else {
      otrosInsumos.disable();
      otrosInsumos.setValue("");
      otrosInsumos.clearValidators();
      otrosInsumos.updateValueAndValidity();
    }

    if (this.datosPracticaEdit == undefined)
      if (idInsumo == Number(Insumos.NA)) {
        cantidadCtrl.patchValue(0);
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

    let practica: IEtapaPreacticaDTO = {
      etapa: this.datos.datosPractica.etapa,
      practica: this.datos.datosPractica.practicas.find(p => p.iIdPractica == formValues.iIdPractica),
      insumo: this.datos.datosPractica.insumos.find(i => i.iIdInsumo == formValues.iIdInsumo),
      mes: this.datos.datosPractica.meses.find(m => m.iIdMes == Number(formValues.iIdMes)),
      unidad: this.datos.datosPractica.unidades.find(u => u.iIdUnidad == formValues.iIdUnidad),
      tipoManejo: this.datos.datosPractica.tiposManejo.find(t => t.iIdTipoManejo == formValues.iIdTipoManejo),
      iCantidadAplicada: formValues.iCantidadAplicada,
      iIdEtapa: this.datos.datosPractica.etapa.iIdEtapa,
      iIdEtapaPractica: this.datosPracticaEdit != undefined ? this.datosPracticaEdit.iIdEtapaPractica : this.datos.datosPractica.nextId,
      iIdInsumo: formValues.iIdInsumo,
      iIdMes: formValues.iIdMes,
      iIdPractica: formValues.iIdPractica,
      iIdTipoManejo: formValues.iIdTipoManejo,
      iIdUnidad: formValues.iIdUnidad,
      iJornalServicio: formValues.iJornalServicio,
      cOtrosInsumos: formValues.cOtrosInsumos,
      iIdInstrumentoMaiz: this.datos.datosPractica.idInstrumentoMaiz
    }

    this.dialogActual.close(practica);
  }

}
