import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ListNAInsumosFrijol, ListOtrosInsumosFrijol } from 'src/app/Components/layout/Utilidades/constants/catalogos.constants';
import { EtapaPracticaFrijolDTO, InsumoFrijolDTO } from 'src/app/Interfaces/pronat-catalogs-instrumento-frijol-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
  selector: 'app-modal-agregar-practica-frijol',
  templateUrl: './modal-agregar-practica-frijol.component.html',
  styleUrl: './modal-agregar-practica-frijol.component.css',
  standalone: false
})
export class ModalAgregarPracticaFrijolComponent {

  agregarPracticaForm: FormGroup;
  datosPracticaEdit: EtapaPracticaFrijolDTO;
  tituloModal: string = "Agregar";
  tituloBoton: string = "Agregar";
  lista_CatInsumo: InsumoFrijolDTO[] = [];

  constructor(private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public datos: any,
    private dialogActual: MatDialogRef<ModalAgregarPracticaFrijolComponent>,
    private _utilidadService: UtilidadService) {

    this.agregarPracticaForm = this.fb.group({
      iIdPractica: ['', Validators.required],
      iIdInsumo: [{ value: '', disabled: true }, Validators.required],
      iIdTipoManejo: ['', Validators.required],
      cOtrosInsumos: [{ value: '', disabled: true }],
      iCantidadAplicada: ['', [Validators.required, this._utilidadService.decimalRangeValidator(0, 2000)]],
      iIdUnidad: ['', Validators.required],
      iJornalServicio: ['', [Validators.required, this._utilidadService.decimalRangeValidator(0, 100)]],
      iIdMes: ['', Validators.required],
    });

    this.agregarPracticaForm.get('iIdPractica').valueChanges.subscribe(idPractica => {
      this.habilitarInsumos(idPractica);
    });

    this.agregarPracticaForm.get('iIdInsumo').valueChanges.subscribe(idInsumo => {
      this.habilitarOtrosInsumos(idInsumo);
    });



    this.datosPracticaEdit = this.datos.datosPractica.practicaEdit;
    if (this.datosPracticaEdit != undefined) {
      this.tituloBoton = "Actualizar";
      this.tituloModal = "Editar"
      this.agregarPracticaForm.patchValue(this.datosPracticaEdit);
      this.agregarPracticaForm.get('iIdInsumo').patchValue(this.datosPracticaEdit.iIdInsumo);
    }

  }


  habilitarInsumos(idPractica: number): void {
    const listInsumos = this.agregarPracticaForm.get('iIdInsumo');
    if (listInsumos != undefined) {
      listInsumos.enable();
      this.lista_CatInsumo = this.datos.datosPractica.insumos.filter(i => i.iIdPracticaFrijol == idPractica);
      if (this.lista_CatInsumo != undefined && this.lista_CatInsumo.length > 0) {
        listInsumos.patchValue(this.lista_CatInsumo[0].iIdInsumo);
      }

    }

  }


  habilitarOtrosInsumos(idInsumo: number): void {
    const otrosInsumos = this.agregarPracticaForm.get('cOtrosInsumos');
    const cantidadCtrl = this.agregarPracticaForm.get('iCantidadAplicada');
    if (ListOtrosInsumosFrijol.includes(idInsumo)) {
      otrosInsumos.enable();
      otrosInsumos.addValidators([Validators.required, Validators.maxLength(100)]);
      otrosInsumos.updateValueAndValidity();
    } else {
      otrosInsumos.disable();
      otrosInsumos.setValue("");
      otrosInsumos.clearValidators();
      otrosInsumos.updateValueAndValidity();
    }

    if (this.datosPracticaEdit == undefined)
      if (ListNAInsumosFrijol.includes(idInsumo)) {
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

    let practica: EtapaPracticaFrijolDTO = {
      etapa: this.datos.datosPractica.etapa,
      practica: this.datos.datosPractica.practicas.find(p => p.iIdPractica == formValues.iIdPractica),
      insumo: this.datos.datosPractica.insumos.find(i => i.iIdInsumo == formValues.iIdInsumo),
      mes: this.datos.datosPractica.meses.find(m => m.iIdMes == Number(formValues.iIdMes)),
      unidad: this.datos.datosPractica.unidades.find(u => u.iIdUnidad == formValues.iIdUnidad),
      tipoManejo: this.datos.datosPractica.tiposManejo.find(t => t.iIdTipoManejo == formValues.iIdTipoManejo),
      iCantidadAplicada: formValues.iCantidadAplicada,
      iIdEtapa: this.datos.datosPractica.etapa.iIdEtapa,
      iIdEtapaPracticaFrijol: this.datosPracticaEdit != undefined ? this.datosPracticaEdit.iIdEtapaPracticaFrijol : this.datos.datosPractica.nextId,
      iIdInsumo: formValues.iIdInsumo,
      iIdMes: formValues.iIdMes,
      iIdPractica: formValues.iIdPractica,
      iIdTipoManejo: formValues.iIdTipoManejo,
      iIdUnidad: formValues.iIdUnidad,
      iJornalServicio: formValues.iJornalServicio,
      cOtrosInsumos: formValues.cOtrosInsumos,
      iIdInstrumentoFrijol: this.datos.datosPractica.idInstrumentoFrijol
    }

    this.dialogActual.close(practica);
  }

}
