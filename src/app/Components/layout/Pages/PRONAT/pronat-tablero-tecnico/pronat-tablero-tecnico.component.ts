import { Component, OnInit, OnDestroy } from '@angular/core';
import { firstValueFrom, Subject, Subscription, takeUntil } from 'rxjs';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';
import { VDatosTecnicoDTO } from 'src/app/Interfaces/v-datos-tecnico-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { DASHService } from 'src/app/Services/dash.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-tablero-tecnico',
    templateUrl: './pronat-tablero-tecnico.component.html',
    styleUrls: ['./pronat-tablero-tecnico.component.css'],
    standalone: false
})
export class PRONATTableroTecnicoComponent implements OnInit, OnDestroy {


  iTotalProductoresActivos: string = "0";
  iTotalECAS_Activas: string = "0";
  iTotalPrediosActivos: string = "0";
  iTotalInstrumentosAsignados: string = "0";
  iTotalProductoresVerificados: string = "0";
  iTotalTecnicosActivos: string = "0";
  usuario: any;

  private destroy$ = new Subject<void>();
  private sessionSubscription: Subscription;

  constructor(
    private _dashService: DASHService,
    private _utilidadService: UtilidadService
  ) {
    this.sessionSubscription = this._utilidadService.getNotificationObservable()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onSessionChange();
      });
  }

  async ngOnInit(): Promise<void> {
    // Limpiar datos anteriores antes de cargar nuevos
    this.resetDashboard();
    
    this.usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    console.log("Usuario:", this.usuario);
    await this.loadDashboard();
  }

  private resetDashboard(): void {
    this.iTotalProductoresActivos = "0";
    this.iTotalECAS_Activas = "0";
    this.iTotalPrediosActivos = "0";
    this.iTotalInstrumentosAsignados = "0";
    this.iTotalProductoresVerificados = "0";
    this.iTotalTecnicosActivos = "0";
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.sessionSubscription) {
      this.sessionSubscription.unsubscribe();
    }
  }

  private onSessionChange(): void {
    // Limpiar datos cuando se cierra sesión
    this.usuario = null;
    this.resetDashboard();
    
    // Recargar datos del nuevo usuario si existe
    const nuevoUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    if (nuevoUsuario) {
      this.usuario = nuevoUsuario;
      this.loadDashboard();
    }
  }

  async loadDashboard(): Promise<void> {
    console.log('🔍 1. Entrando a loadDashboard');
    console.log('🔍 2. Usuario:', this.usuario);
    
    try {
      console.log('🔍 3. Creando item...');
      let item: PRONATTecnicoDTO = {
        iCveTecnico: this.usuario.iCveTecnico,
        iCveEntidadFederativa: this.usuario.iCveEntidadFederativa,
        iCveUsuarioUltimaActualizacion: this.usuario.iCveUsuario
      }
      console.log('🔍 4. Item creado:', item);

      console.log('🔍 5. Llamando al servicio...');
      const dashboardTecnico = await firstValueFrom(
        this._dashService.PRONAT_ConteoDashInicio(item)
      );

      console.log('✅ 6. Dashboard Data recibida:', dashboardTecnico);
      

      if (dashboardTecnico.value) {
        this.iTotalProductoresActivos = this.formatNumber(dashboardTecnico.value.iTotalProductoresActivos);
        this.iTotalECAS_Activas = this.formatNumber(dashboardTecnico.value.iTotalECAS_Activas);
        this.iTotalPrediosActivos = this.formatNumber(dashboardTecnico.value.iTotalPrediosActivos);
        this.iTotalInstrumentosAsignados = this.formatNumber(dashboardTecnico.value.iTotalInstrumentosAsignados);
        this.iTotalProductoresVerificados = this.formatNumber(dashboardTecnico.value.iTotalProductoresVerificados);
        this.iTotalTecnicosActivos = this.formatNumber(dashboardTecnico.value.iTotalTecnicosActivos);


      }

    } catch (error) {
      console.error('Error loading dashboard:', error);
      this.showErrorAlert();
    }
  }

  private formatNumber(value: string | number): string {
    const num = typeof value === 'string' ? parseInt(value, 10) : value;
    return num.toLocaleString('es-MX');
  }

  private showErrorAlert(): void {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'No se pudo obtener la información para cargar el dashboard',
      confirmButtonColor: '#3085d6',
      confirmButtonText: 'Reintentar',
      showCancelButton: true,
      cancelButtonText: 'Cerrar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loadDashboard();
      }
    });
  }
}