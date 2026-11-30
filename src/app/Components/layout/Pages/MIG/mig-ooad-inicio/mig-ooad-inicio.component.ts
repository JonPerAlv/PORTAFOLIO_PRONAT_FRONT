import { Component } from '@angular/core';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
    selector: 'app-mig-ooad-inicio',
    templateUrl: './mig-ooad-inicio.component.html',
    styleUrls: ['./mig-ooad-inicio.component.css'],
    standalone: false
})
export class MIGOOADInicioComponent {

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
