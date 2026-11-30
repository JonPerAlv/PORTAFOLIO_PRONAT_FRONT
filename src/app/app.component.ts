// import { Component, OnDestroy, OnInit } from '@angular/core';
// import { Subscription } from 'rxjs';
// import { SecurityService } from './Services/security.service';
// import { MIGService } from './Services/mig.service';

// @Component({
//   selector: 'app-root',
//   templateUrl: './app.component.html',
//   styleUrls: ['./app.component.css'],
// })
// export class AppComponent implements OnInit, OnDestroy {
//   IsAuthenticated = false;
//   private subsAuth$: Subscription;

//   title = 'PRONAT';
//   isLogged: boolean = false;

//   constructor(
//     private _SecurityService: SecurityService,
//     private _MIGService: MIGService
//   ) {
//     this.IsAuthenticated = this._SecurityService.IsAuthorized;

//     this.subsAuth$ = this._SecurityService.authChallenge$.subscribe(
//       (isAuth) => {
//         this.IsAuthenticated = isAuth;
//       }
//     );
//   }

//   ngOnDestroy() {
//     if (this.subsAuth$) {
//       this.subsAuth$.unsubscribe();
//     }
//   }

//   ngOnInit() {
//     this._MIGService.initVersionCheck();
//   }
// }
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { NavigationEnd, NavigationStart, Router, RouteReuseStrategy } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SecurityService } from './Services/security.service';
import { MIGService } from './Services/mig.service';
import { UtilidadService } from './Reutilizable/utilidad.service';

declare let gtag: Function;

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    standalone: false
})
export class AppComponent implements OnInit, OnDestroy {
  IsAuthenticated = false;
  private subsAuth$: Subscription;

  title = 'PRONAT';
  isLogged: boolean = false;

  constructor(
    private _SecurityService: SecurityService,
    private _MIGService: MIGService,
    private router: Router,
    private routeReuseStrategy: RouteReuseStrategy,
    private utilidadService: UtilidadService
  ) {
    this.IsAuthenticated = this._SecurityService.IsAuthorized;

    // Configuración del rastreo de rutas
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      gtag('config', 'G-LYYRD1FTEH', {
        'page_path': event.urlAfterRedirects,
        'page_title': this.getPageTitle(event.urlAfterRedirects)
      });
    });

    // Limpiar cache de rutas cuando se navega al login (entrada directa o redirección)
    this.router.events.pipe(
      filter(event => event instanceof NavigationStart)
    ).subscribe((event: NavigationStart) => {
      const nav = event as NavigationStart;
      if (nav.url && nav.url.startsWith('/login')) {
        // Notificar a componentes que se entre a login (limpiar caches locales)
        try {
          this.utilidadService.notify();
        } catch (e) {
          console.warn('No se pudo notificar entrada a login', e);
        }

        // Limpiar cache de rutas si la estrategia lo soporta
        try {
          const anyStrategy: any = this.routeReuseStrategy as any;
          if (anyStrategy && typeof anyStrategy.clear === 'function') {
            anyStrategy.clear();
          }
        } catch (e) {
          console.warn('No se pudo limpiar RouteReuseStrategy cache', e);
        }
      }
    });

    this.subsAuth$ = this._SecurityService.authChallenge$.subscribe(
      (isAuth) => {
        this.IsAuthenticated = isAuth;
        // Rastrear eventos de autenticación
        if (isAuth) {
          gtag('event', 'login', {
            'event_category': 'authentication',
            'event_label': 'Successful login'
          });
        }
      }
    );
  }

  private getPageTitle(url: string): string {
    const route = url.split('/')[1] || 'home';
    return `PRONAT - ${route.charAt(0).toUpperCase() + route.slice(1)}`;
  }

  ngOnDestroy() {
    if (this.subsAuth$) {
      this.subsAuth$.unsubscribe();
    }
  }

  ngOnInit() {
    this._MIGService.initVersionCheck();
  }
}