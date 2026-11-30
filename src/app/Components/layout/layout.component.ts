import { MatMenuTrigger } from '@angular/material/menu';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatSidenav } from '@angular/material/sidenav';

import { Router } from '@angular/router';
import { lastValueFrom, Observable, Subject, Subscription, takeUntil } from 'rxjs';

import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { SecurityService } from 'src/app/Services/security.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { UsuarioService } from 'src/app/Services/usuario.service';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css'],
  encapsulation: ViewEncapsulation.None,
  standalone: false
})
export class LayoutComponent implements OnInit, OnDestroy {

  isMobile = false;
  private destroyed = new Subject<void>();





  gfg: boolean = true;

  sidebarVisible: boolean = true;
  cUsuario: string = '';
  cDescRol: string = '';
  cDescEntidadFederativa: string = '';
  mostrarUnidad: boolean = false;

  private subscription: Subscription;
  permisos: any[] = [];

  isSidenavOpen = false;
  @ViewChild('sidenav') sidenav: MatSidenav;
  usuario: any;

  toggleSidenav() {
    this.isSidenavOpen = !this.isSidenavOpen;
    this.sidenav.toggle();
  }

  maxInactivityTime: number = 30 * 60 * 1000; // 15 minutos en milisegundos
  inactivityTimer: any;


  constructor(
    private router: Router,
    private _UtilidadService: UtilidadService,
    private _UnidadesService: UnidadesService,
    private _SecurityService: SecurityService,
    private _UsuarioService: UsuarioService,
    breakpointObserver: BreakpointObserver,
    private http: HttpClient
  ) {
    this.permisos =
      this._UtilidadService.obtenerSesionListaPermisosRolStorage();

    this.subscription = this._UtilidadService
      .getNotificationObservable()
      .subscribe(() => {
        // Cuando se notifica cierre/entrada a login, no reinvocamos ngOnInit completo
        // para evitar loops de navegación. Limpiamos estados y caches locales.
        this.onSesionClearNotification();
      });
    breakpointObserver.observe([
      Breakpoints.Handset,
      Breakpoints.TabletPortrait,
      Breakpoints.Small
    ]).pipe(takeUntil(this.destroyed))
      .subscribe(result => {
        this.isMobile = result.matches;
      });
  }




  async ngOnInit(): Promise<void> {

    this.usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    this.resetearTemporizadorInactividad();

    const usuario = await this._UtilidadService.obtenerSesionUsuarioStorage();


    if (!usuario) {
      await this.router.navigate(['/login']);
      return;
    }
    this.cUsuario = usuario.cUsuario;
    this.cDescRol = usuario.cDescRol;
    this.cDescEntidadFederativa = usuario.cDescEntidadFederativa

    let permisos = this._UtilidadService.obtenerSesionListaPermisosRolStorage();

    // Cargar versión desde assets/version.json
    try {
      this.http.get<any>('assets/version.json').subscribe(
        (v) => {
          this.appVersion = v?.version || '';
        },
        (err) => {
          console.warn('No se pudo leer assets/version.json', err);
        }
      );
    } catch (e) {
      console.warn('Error cargando versión', e);
    }
  }

  /** Limpiar estados locales cuando se recibe la notificación global de sesión */
  private onSesionClearNotification(): void {
    try {
      this.usuario = null;
      this.cUsuario = '';
      this.cDescRol = '';
      this.cDescEntidadFederativa = '';
      this.permisos = [];
      // Cerrar menu lateral si está abierto
      if (this.sidenav && this.sidenav.opened) {
        this.sidenav.close();
      }
      // limpiar temporizador de inactividad
      clearTimeout(this.inactivityTimer);
    } catch (e) {
      console.warn('Error limpiando estado en LayoutComponent tras logout', e);
    }
  }



  async cerrarSesion() {
    if (this.menuTrigger?.menuOpen) {
      this.menuTrigger.closeMenu();
    }
    this._SecurityService.LogOff();
    this._UtilidadService.cerrarSesion();
  }


  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
    this.subscription.unsubscribe();
    clearTimeout(this.inactivityTimer);
  }


  @HostListener('document:click', ['$event'])
  @HostListener('document:keypress', ['$event'])
  handleUserActivity(event: Event) {
    this.resetearTemporizadorInactividad();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const menuElement = document.querySelector('.mobile-menu');
    const menuButton = document.querySelector('.mobile-menu button');

    // Si el clic fue fuera del menú y no en el botón del menú
    if (this.menuTrigger?.menuOpen &&
      !menuElement?.contains(target) &&
      target !== menuButton) {
      this.menuTrigger.closeMenu();
    }
  }

  @HostListener('document:mousemove')
  @HostListener('document:scroll')
  resetearTemporizadorInactividad() {
    const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    const rolesSinInactividad = ['0', '3', '4', '6'];
    if (usuario && !rolesSinInactividad.includes(usuario.iCveRol)) {
      this.iniciarTemporizadorInactividad();
    }
  }

  iniciarTemporizadorInactividad() {
    clearTimeout(this.inactivityTimer);

    const TIEMPO_ADVERTENCIA = 60000; // 1 minuto antes
    const tiempoHastaAdvertencia = this.maxInactivityTime - TIEMPO_ADVERTENCIA;

    this.inactivityTimer = setTimeout(() => {
      this.mostrarAdvertenciaInactividad();
      this.inactivityTimer = setTimeout(() => {
        this.manejarInactividad();
      }, TIEMPO_ADVERTENCIA);
    }, tiempoHastaAdvertencia);
  }

  mostrarAdvertenciaInactividad() {
    this._UtilidadService.mostrarAlerta('Debe realizar una actividad para continuar con la sesión, de lo contrario se cerrará automaticamente en un minuto', '!');
  }

  async manejarInactividad() {
    const rutaActual = this.router.url.toString();
    if (!['/login', '/', ''].includes(rutaActual)) {
      this._UtilidadService.mostrarAlerta('Cierre de sesión por inactividad', '!');
      await this._UtilidadService.eliminarSesionUsuario();
      await this._UtilidadService.cierrePopUps();
      await this._UtilidadService.cierreSwal();
      await this._SecurityService.LogOff();
      this.router.navigate(['/']);
    }
  }


  ValidarMenu(menu: string): boolean {
    return this.permisos.some((permiso) => permiso.cDescHerramienta == menu);
  }

  ValidarMenuAdmin(menu: string): boolean {
    let resultado: boolean = false;
    const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();

    let bPermiso: boolean = false
    bPermiso = this.permisos.some((permiso) => permiso.cDescHerramienta == menu);
    if (bPermiso && (usuario.iCveRol === 0) || (usuario.iCveRol === 6)) {
      resultado = true;
    }
    return resultado
  }

  ValidarSubMenu(subMenu: string): boolean {
    return this.permisos.some((permiso) => permiso.cRuta == subMenu);
  }


  closeCallback(obj: any) {

  }

  UsuariosAdmin(): boolean {
    const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    return usuario?.iCveRol === '0';
  }


  @ViewChild('menuTrigger') menuTrigger!: MatMenuTrigger;

  appVersion: string = '';

  closeMobileMenu() {
    if (this.menuTrigger) {
      this.menuTrigger.closeMenu();
    }
  }
}


