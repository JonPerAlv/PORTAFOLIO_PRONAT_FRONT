import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IInstrumentoMielMeliponinaEspecieDTO } from 'src/app/Interfaces/pronat-catalogs-instrumento-miel-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
  selector: 'app-modal-agregar-detalle-especie',
  templateUrl: './modal-agregar-detalle-especie.component.html',
  styleUrl: './modal-agregar-detalle-especie.component.css',
  standalone: false
})
export class ModalAgregarDetalleEspecieComponent {

  agregarEspecieForm: FormGroup;
  datosEspecieEdit: IInstrumentoMielMeliponinaEspecieDTO;
  tituloModal: string = "Agregar";
  tituloBoton: string = "Agregar";

  constructor(private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public datos: any,
    private dialogActual: MatDialogRef<ModalAgregarDetalleEspecieComponent>,
    private _utilidadService: UtilidadService) {

    this.agregarEspecieForm = this.fb.group({
      cNombreEspecie: ['', [Validators.required, Validators.maxLength(150)]],
      iIdCaja: ['', Validators.required],
      cTipoCaja: [{ value: '', disabled: true }],
      iColoniasEspecie: ['', Validators.required],
      iIdPrimerColonia: ['', Validators.required],

    });


    this.agregarEspecieForm.get('iIdCaja').valueChanges.subscribe(idCaja => {
      this.habilitarTipoCaja(idCaja);
    });

    this.datosEspecieEdit = this.datos.datosDetalleEspecie.especieEdit;
    if (this.datosEspecieEdit != undefined) {
      this.tituloBoton = "Actualizar";
      this.tituloModal = "Editar"
      this.agregarEspecieForm.patchValue(this.datosEspecieEdit);
    }

  }

  cancelar(): void {
    this.dialogActual.close();
  }

  habilitarTipoCaja(idCaja: number): void {
    const tipoCaja = this.agregarEspecieForm.get('cTipoCaja');
    if (idCaja === 4) { // Otros 
      tipoCaja.enable();
      tipoCaja.addValidators(Validators.required);
      tipoCaja.addValidators(Validators.maxLength(150));
      tipoCaja.updateValueAndValidity();
    } else {
      tipoCaja.disable();
      tipoCaja.setValue("");
    }
  }

  agregarEspecie() {
    if (this.agregarEspecieForm.invalid) {
      this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
      return;
    }

    const formValues = this.agregarEspecieForm.value;

    let detalleEspecie: IInstrumentoMielMeliponinaEspecieDTO = {
      iIdMielMeliponinaEspecie: this.datosEspecieEdit != undefined ? this.datosEspecieEdit.iIdMielMeliponinaEspecie : this.datos.datosDetalleEspecie.nextId,
      iIdMielMeliponina: this.datos.datosDetalleEspecie.iIdMielMeliponina,
      iIdEspecie: this.datos.datosDetalleEspecie.especie.iIdEspeciesMeliponinos,
      cNombreEspecie: formValues.cNombreEspecie,
      iIdCaja: formValues.iIdCaja,
      cTipoCaja: formValues.cTipoCaja,
      iColoniasEspecie: formValues.iColoniasEspecie,
      iIdPrimerColonia: formValues.iIdPrimerColonia,
      primerColonia: this.datos.datosDetalleEspecie.primerColonia.find(p => p.iIdPrimerColonia == formValues.iIdPrimerColonia),
      tipoCaja: this.datos.datosDetalleEspecie.cajas.find(t => t.iIdTipoCaja == formValues.iIdCaja),

    }

    this.dialogActual.close(detalleEspecie);
  }

  

}
