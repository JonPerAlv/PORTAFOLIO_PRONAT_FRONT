import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { UnidadesService } from 'src/app/Services/unidades.service';

@Component({
    selector: 'app-inicio',
    templateUrl: './inicio.component.html',
    styleUrls: ['./inicio.component.css'],
    standalone: false
})


export class InicioComponent implements OnInit {

  constructor(
    private router: Router,
    private _utilidadServicio: UtilidadService,

  ) { 

    
  }

  ngOnInit() {
    const usuario = this._utilidadServicio.obtenerSesionUsuarioStorage();
    if (usuario === null) {
      this.router.navigate(['/login']);
    }
    else {
      if (usuario.iCveTecnico > 0 && usuario.iCveTecnico !== null && usuario !==undefined) {
        this.router.navigate(['pages/MIG_TecnicoInicio']);
      }
      else {
        if (usuario.iCveEntidadFederativa === null) {
          this.router.navigate(['pages/MIG_NCInicio']);
        }
        else {
          this.router.navigate(['pages/MIG_EEInicio']);
        }
      }
    }
  }
}

