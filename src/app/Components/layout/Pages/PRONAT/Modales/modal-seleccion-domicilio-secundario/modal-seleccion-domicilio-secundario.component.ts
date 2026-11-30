import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';
import { UnidadesService } from 'src/app/Services/unidades.service';

@Component({
    selector: 'app-modal-seleccion-domicilio-secundario',
    templateUrl: './modal-seleccion-domicilio-secundario.component.html',
    styleUrls: ['./modal-seleccion-domicilio-secundario.component.css'],
    standalone: false
})
export class ModalSeleccionDomicilioSecundarioComponent implements OnInit {
  loading = false;
  listaEntidades: any[] = [];
  listaMunicipios: any[] = [];
  entidadSeleccionada: number | null = null;
  municipioSeleccionado: any = null;
  domiciliosAsignados: any[] = [];

  constructor(
    private dialogRef: MatDialogRef<ModalSeleccionDomicilioSecundarioComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { iCveTecnico: number, domiciliosAsignados: any[] },
    private _tecnicosService: TecnicosService,
    private _utilidadService: UtilidadService,
    private _unidadesService: UnidadesService
  ) {}

  async ngOnInit() {
    this.domiciliosAsignados = this.data.domiciliosAsignados || [];
    this.loading = true;
    try {
      const entidades = await firstValueFrom(this._unidadesService.Leer_CatEntidadFederativa());
      this.listaEntidades = entidades.value || [];
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar las entidades federativas', 'error');
    } finally {
      this.loading = false;
    }
  }

  async onEntidadChange() {
    this.municipioSeleccionado = null;
    if (!this.entidadSeleccionada) {
      this.listaMunicipios = [];
      return;
    }
    this.loading = true;
    try {
      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(this.entidadSeleccionada));
      this.listaMunicipios = municipios.value || [];
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los municipios', 'error');
    } finally {
      this.loading = false;
    }
  }

  isDomicilioAsignado(municipio: any): boolean {
    return this.domiciliosAsignados.some(d =>
      d.iCveEntidadFederativa === this.entidadSeleccionada &&
      d.iCveMunicipio === municipio.iCveMunicipio
    );
  }

  async guardar() {
    if (!this.entidadSeleccionada || !this.municipioSeleccionado) {
      Swal.fire('Atención', 'Seleccione entidad y municipio', 'warning');
      return;
    }
    this.loading = true;
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const item = {
        iCveTecnico: this.data.iCveTecnico,
        iCveEntidadFederativa: this.entidadSeleccionada,
        iCveMunicipio: this.municipioSeleccionado.iCveMunicipio,
        iCveUsuarioRegistro: usuario.iCveUsuario,
        iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
      };
      await firstValueFrom(this._tecnicosService.PRONAT_InsertTecnicoEntidadMunicipioSecundario(item));
      Swal.fire('Éxito', 'Domicilio secundario asignado correctamente', 'success');
      this.dialogRef.close(true);
    } catch (error) {
      Swal.fire('Error', 'No se pudo asignar el domicilio secundario', 'error');
    } finally {
      this.loading = false;
    }
  }

  cancelar() {
    this.dialogRef.close(false);
  }
}
