import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { MatGridListModule } from '@angular/material/grid-list';


import { Router } from '@angular/router';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { lastValueFrom } from 'rxjs';
@Component({
  selector: 'app-mig-guard-inicio',
  templateUrl: './mig-guard-inicio.component.html',
  styleUrls: ['./mig-guard-inicio.component.css'],

  providers: [
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatGridListModule,
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
})
export class MIGGuardInicioComponent implements AfterViewInit {

  permisos: any[] = [];


  constructor(
    private _UtilidadService: UtilidadService,
    private router: Router
  ) {
    this.permisos =
      this._UtilidadService.obtenerSesionListaPermisosRolStorage();
  }

  ValidarMenu(menu: string): boolean {
    return this.permisos.some((permiso) => permiso.cDescHerramienta == menu);
  }
  async ngOnInit() {

  }
 


  ngAfterViewInit() {
  }

}
