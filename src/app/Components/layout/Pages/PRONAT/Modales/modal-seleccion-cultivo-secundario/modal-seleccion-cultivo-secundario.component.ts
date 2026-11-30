import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';
import { PRONATTecnicoCultivoSecundarioDTO } from 'src/app/Interfaces/pronat-tecnico-cultivo-secundario-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
    selector: 'app-modal-seleccion-cultivo-secundario',
    templateUrl: './modal-seleccion-cultivo-secundario.component.html',
    styleUrls: ['./modal-seleccion-cultivo-secundario.component.css'],
    standalone: false
})
export class ModalSeleccionCultivoSecundarioComponent implements OnInit {
  loading = false;
  listaCategorias: any[] = [];
  listaCultivos: any[] = [];
  categoriaSeleccionada: number | null = null;
  cultivosSeleccionados: any[] = [];
  cultivosAsignados: any[] = [];
  cultivoSeleccionado: any = null;

  constructor(
    private _UtilidadService: UtilidadService,
    private _catalogosService: CatalogosService,
    private dialogRef: MatDialogRef<ModalSeleccionCultivoSecundarioComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { iCveTecnico: number, cultivosAsignados: any[] },
    private _tecnicosService: TecnicosService
  ) {}

  async ngOnInit() {
    this.cultivosAsignados = this.data.cultivosAsignados || [];
    this.loading = true;
    try {
      const categorias = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo());
      this.listaCategorias = categorias.value || [];
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar las categorías de cultivo', 'error');
    } finally {
      this.loading = false;
    }
  }

  async onCategoriaChange() {
    this.cultivoSeleccionado = null;
    if (!this.categoriaSeleccionada) {
      this.listaCultivos = [];
      return;
    }
    this.loading = true;
    try {
      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistema(this.categoriaSeleccionada));
      this.listaCultivos = cultivos.value || [];
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los cultivos', 'error');
    } finally {
      this.loading = false;
    }
  }

  isCultivoAsignado(cultivo: any): boolean {
    return this.cultivosAsignados.some(c => c.iCveCultivoSistema === cultivo.iCveCultivoSistema) ||
           this.cultivosSeleccionados.some(c => c.iCveCultivoSistema === cultivo.iCveCultivoSistema);
  }

  seleccionarUnicoCultivo(cultivo: any) {
    if (this.isCultivoAsignado(cultivo)) return;
    this.cultivosSeleccionados = [cultivo];
  }

  async guardar() {
    if (!this.cultivoSeleccionado) {
      Swal.fire('Atención', 'Seleccione un cultivo secundario', 'warning');
      return;
    }
    this.loading = true;
    try {
      let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
      let item: PRONATTecnicoCultivoSecundarioDTO = {
        iCveTecnico: this.data.iCveTecnico,
        iCveCultivoSistema: this.cultivoSeleccionado.iCveCultivoSistema,
        iCveCategoriaCultivo: this.categoriaSeleccionada,
        iCveUsuarioRegistro: usuario.iCveUsuario,
        iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
      };
      await firstValueFrom(this._tecnicosService.PRONAT_InsertTecnicoCultivoSecundario(item));
      Swal.fire('Éxito', 'Cultivo secundario asignado correctamente', 'success');
      this.dialogRef.close(true);
    } catch (error) {
      Swal.fire('Error', 'No se pudo asignar el cultivo secundario', 'error');
    } finally {
      this.loading = false;
    }
  }

  cancelar() {
    this.dialogRef.close(false);
  }
}
