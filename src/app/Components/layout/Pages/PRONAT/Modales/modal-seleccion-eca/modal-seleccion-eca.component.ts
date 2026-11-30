

// seleccion-eca-modal.component.ts
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DatosECADTO } from 'src/app/Interfaces/datos-ecadto';
import { PRONATService } from 'src/app/Services/pronat.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { PRONATTecnicoECADTO } from 'src/app/Interfaces/pronat-tecnico-eca-dto';
import { VDatosTecnicoDTO } from 'src/app/Interfaces/v-datos-tecnico-dto';
import { lastValueFrom } from 'rxjs';
import { ECASService } from 'src/app/Services/ecas.service';

@Component({
    selector: 'app-modal-seleccion-eca',
    templateUrl: './modal-seleccion-eca.component.html',
    styleUrl: './modal-seleccion-eca.component.css',
    standalone: false
})
export class ModalSeleccionECAComponent {
  listaECAsDisponibles: DatosECADTO[] = [];
  listaECAsFiltradas: DatosECADTO[] = [];
  textoBusqueda: string = '';
  cargando: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<ModalSeleccionECAComponent>,
    private _ecaService: ECASService,
    private _utilidadService: UtilidadService,
    @Inject(MAT_DIALOG_DATA) public data: { iCveTecnico: number, listaECAsAsignadas: DatosECADTO[] }
  ) {
    this.cargarECAsDisponibles();
  }

  async cargarECAsDisponibles(): Promise<void> {
  this.cargando = true;
  const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

  try {
    const filtro: VDatosTecnicoDTO = {
      iCveTecnico: usuario?.iCveTecnico,
      iCveEntidadFederativa: usuario?.iCveEntidadFederativa
    };

    const response = await lastValueFrom(
      this._ecaService.Leer_Lista_PRONAT_ECAS_Disponibles(filtro)
    );
this.listaECAsFiltradas = this.listaECAsDisponibles = response.value
  } catch (error) {
    console.error('Error al cargar ECAs disponibles', error);
    this._utilidadService.mostrarAlerta('Error al cargar las ECAs disponibles', 'error');
  } finally {
    this.cargando = false;
  }
}


  filtrarECAs(): void {
    if (!this.textoBusqueda) {
      this.listaECAsFiltradas = this.listaECAsDisponibles;
      return;
    }

    const texto = this.textoBusqueda.toLowerCase();
    this.listaECAsFiltradas = this.listaECAsDisponibles.filter(eca =>
      eca.cCveECA_SADER.toLowerCase().includes(texto) 
    );
  }

  asignarECA(eca: DatosECADTO): void {
    this.cargando = true;
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const relacion: PRONATTecnicoECADTO = {
      iCveTecnico: this.data.iCveTecnico,
      iCveECA: eca.iCveECA,
      iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
      bActivo: true
    };

    this._ecaService.PRONAT_AgregarRelacionECA(relacion).subscribe({
      next: (response) => {
        if (response.value > 0) {
          this._utilidadService.mostrarAlerta('ECA asignada correctamente', 'success');
          this.dialogRef.close(true); // Cerrar modal y notificar éxito
        } else {
          this._utilidadService.mostrarAlerta('No se pudo asignar la ECA:'+response.msg, 'error');
        }
      },
      error: (error) => {
        this._utilidadService.mostrarAlerta('Error al asignar la ECA:' +error.message, 'error');
        this.cargando = false;
      },
      complete: () => {
        this.cargando = false;
        this.dialogRef.close(true); // Cerrar modal y notificar éxito
      }
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}