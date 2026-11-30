
 import { Component, OnInit } from '@angular/core';
 import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
 import { TecnicosService } from 'src/app/Services/tecnicos.service';
 
 @Component({
    selector: 'app-pronat-tec-dash',
    templateUrl: './pronat-tec-dash.component.html',
    styleUrl: './pronat-tec-dash.component.css',
    standalone: false
})
 export class PRONATTECDASHComponent implements OnInit {
   loading = true;
   data: any;
   iCveTecnico: number;
 
   constructor(
     private _tecnicosService: TecnicosService,
     private _UtilidadService: UtilidadService,
     private route: ActivatedRoute
   ) { }
 
   ngOnInit(): void {
    let usuario=this._UtilidadService.obtenerSesionUsuarioStorage();
    this.iCveTecnico = usuario.iCveTecnico;
   // console.log('ID Técnico:', this.iCveTecnico); // Debug
    this.loadData();
  }
 
  async loadData(): Promise<void> {
    this.loading = true;
    
    try {
      const respuesta = await this._tecnicosService.PRONAT_Tecnico_DASH_Overview(this.iCveTecnico).toPromise();
      
      //console.log('Respuesta completa:', respuesta); // Debug completo
      
      if (respuesta && respuesta.value) {
        this.data = respuesta.value;
       // console.log('Datos asignados:', this.data); // Debug detallado
        
        // Convertir strings de fecha a objetos Date (opcional pero recomendado)
        if (this.data.dFechaUltimaVerificacion) {
          this.data.dFechaUltimaVerificacion = new Date(this.data.dFechaUltimaVerificacion);
        }
        if (this.data.dFechaUltimaAsignacion) {
          this.data.dFechaUltimaAsignacion = new Date(this.data.dFechaUltimaAsignacion);
        }
      } else {
        console.warn('La respuesta no contiene datos válidos:', respuesta);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      this.loading = false;
    }
  }
 
   getProgressColor(value: number): string {
     if (value < 30) return 'danger';
     if (value < 70) return 'warning';
     return 'success';
   }
 }
