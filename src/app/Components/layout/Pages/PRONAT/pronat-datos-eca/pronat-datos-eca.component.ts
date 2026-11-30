import { Component, OnInit, Inject, Optional } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ECASService } from 'src/app/Services/ecas.service';
import { lastValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { UnidadesService } from 'src/app/Services/unidades.service';

@Component({
    selector: 'app-pronat-datos-eca',
    templateUrl: './pronat-datos-eca.component.html',
    styleUrl: './pronat-datos-eca.component.css',
    standalone: false
})
export class PRONATDatosECAComponent implements OnInit {
  ecaForm: FormGroup;
  estados: CatEntidadFederativaDTO[] = [];
  municipios: CatMunicipioDTO[] = [];

  constructor(
    private fb: FormBuilder,
    private _UnidadesService: UnidadesService,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData?: any,
    private _ecasService?: ECASService,
    @Optional() private dialogRef?: MatDialogRef<PRONATDatosECAComponent>
  ) {
    this.ecaForm = this.fb.group({
      cCveECA_SADER: ['', Validators.required],
      cCveECA_PRONAT: ['', Validators.required],
      iCveEntidadFederativa: ['', Validators.required],
      iCveMunicipio: ['', Validators.required],
      fLatitud: ['', Validators.required],
      fLongitud: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.cargarEstados();
    // Si se abrió como modal con un número, cargar detalles en modo solo lectura
    if (this.dialogData && this.dialogData.numero && this._ecasService) {
      const filtro: any = { iCveECA: this.dialogData.numero };
      this._ecasService.PRONAT_ObteneDetallesECA(filtro).subscribe({
        next: (resp: any) => {
          if (resp && resp.status && resp.value) {
            const val = Array.isArray(resp.value) ? resp.value[0] : resp.value;
            if (val) {
              this.ecaForm.patchValue({
                cCveECA_SADER: val.cCveECA_SADER || '',
                cCveECA_PRONAT: val.cCveECA_PRONAT || '',
                iCveEntidadFederativa: val.iCveEntidadFederativa || '',
                iCveMunicipio: val.iCveMunicipio || '',
                fLatitud: val.fLatitud || '',
                fLongitud: val.fLongitud || ''
              });
              // Dejar el formulario en solo lectura
              this.ecaForm.disable();
            }
          }
        },
        error: (err) => {
          console.error('Error al obtener detalles ECA:', err);
        }
      });
    }
  }

  cargarEstados() {
    this._UnidadesService.Leer_CatEntidadFederativa().subscribe(estados => this.estados = estados.value);
  }

  cargarMunicipios() {
    const estadoId = this.ecaForm.get('iCveEntidadFederativa')?.value;
    if (estadoId) {
      this._UnidadesService.Leer_CatMunicipios(estadoId).subscribe(municipios => {
        this.municipios = municipios.value;
      });
    }
  }

  guardarECA() {
    if (this.ecaForm.valid) {
      // this.ecaService.PRONAT_Registro_ECA(this.ecaForm.value).subscribe({
      //   next: (response) => this.mostrarMensajeExito(),
      //   error: (err) => this.mostrarError()
      // });
    }
  }
  mostrarError() {
    throw new Error('Method not implemented.');
  }
  mostrarMensajeExito() {
    throw new Error('Method not implemented.');
  }
}