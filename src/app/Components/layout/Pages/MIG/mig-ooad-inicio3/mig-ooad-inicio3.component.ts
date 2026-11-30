import { Component } from '@angular/core';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
    selector: 'app-mig-ooad-inicio3',
    templateUrl: './mig-ooad-inicio3.component.html',
    styleUrls: ['./mig-ooad-inicio3.component.css'],
    standalone: false
})
export class MIGOOADInicio3Component {

  permisos: any[] = [];


  constructor(
    private _UtilidadService: UtilidadService,
  ) {
    this.permisos =
      this._UtilidadService.obtenerSesionListaPermisosRolStorage();
  }

  async ngOnInit(): Promise<void> {
    const usuario = await this._UtilidadService.obtenerSesionUsuarioStorage();


  }

  guardarDatos(): void {
    // TODO: Implementar guardado real cuando esté disponible
    this._UtilidadService.mostrarAlerta('Acción Guardar (pendiente de implementar)', 'Info');
  }



}
