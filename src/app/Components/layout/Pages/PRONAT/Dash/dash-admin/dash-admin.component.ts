import { Component, OnInit } from '@angular/core';
import { ChartDataset, ChartOptions } from 'chart.js';
import { EChartsOption } from 'echarts';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
    selector: 'app-dash-admin',
    templateUrl: './dash-admin.component.html',
    styleUrls: ['./dash-admin.component.css'],
    standalone: false
})
export class DASHAdminComponent implements OnInit {

  usuario: any;
  selectedTab: 'region' | 'entidad' | 'cuadrante' = 'entidad';

  showAdvertencia: boolean = false; // Nueva variable
  advertenciaMensaje: string = 'Los conteos de productores son en base a los predios activos y no a productores';

  constructor(private _UtilidadService: UtilidadService) { }

  ngOnInit() {
    let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    this.usuario = usuario;
   

    if (usuario.iCveRol === 9 || usuario.iCveRol === 10 || usuario.iCveRol === 11) {
      this.showAdvertencia = true;
    }
  }
}
