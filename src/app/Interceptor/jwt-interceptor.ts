import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { SecurityService } from '../Services/security.service';
import { Router } from '@angular/router';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  private lastActivity: number = Date.now();
  private readonly ACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutos sin actividad
  private readonly RENEWAL_CHECK_INTERVAL = 60 * 1000; // Verificar cada minuto
  private activityCheckInterval: any;

  constructor(
    private securityService: SecurityService,
    private router: Router
  ) {
    this.initActivityMonitor();
  }

  /**
   * Inicializa el monitor de actividad del usuario
   */
  private initActivityMonitor(): void {
    // Registrar actividad del usuario
    ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
      document.addEventListener(event, () => this.updateActivity(), true);
    });

    // Verificar inactividad periódicamente
    this.activityCheckInterval = setInterval(() => {
      this.checkInactivity();
    }, this.RENEWAL_CHECK_INTERVAL);
  }

  /**
   * Actualiza el timestamp de última actividad
   */
  private updateActivity(): void {
    this.lastActivity = Date.now();
  }

  /**
   * Verifica si el usuario ha estado inactivo
   */
  private checkInactivity(): void {
    const inactive = Date.now() - this.lastActivity;
    
    if (inactive > this.ACTIVITY_TIMEOUT) {
      // Usuario inactivo por más de 15 minutos
      this.handleLogout('Sesión expirada por inactividad');
    }
  }

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    // Lista de rutas a excluir
    const excludedUrls: string[] = [
      'assets/', // para assets/version.json
      '/login',
      '/api/MIG/VerificarConexionAPI',
      '/api/MIG/VerificarConexionBD',
      '/api/Usuario/IniciarSesion'
    ];

    // Si la URL contiene alguna de las rutas excluidas, se omite el interceptor
    const shouldSkip = excludedUrls.some(url => request.url.includes(url));

    if (shouldSkip) {
      return next.handle(request);
    }

    const token: string | null = this.securityService.GetToken();

    let req = request;

    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      console.error('Token no encontrado o inválido');
    }

    return next.handle(req).pipe(
      tap((event: HttpEvent<any>) => {
        // Si la respuesta incluye un nuevo token, actualizarlo
        if (event instanceof HttpResponse) {
          const newToken = event.headers.get('X-New-Token');
          const tokenRenewed = event.headers.get('X-Token-Renewed');
          
          if (newToken && tokenRenewed === 'true') {
            console.log('🔄 Token renovado automáticamente');
            this.updateToken(newToken);
          }
          
          const tokenExpired = event.headers.get('X-Token-Expired');
          if (tokenExpired === 'true') {
            console.warn('⚠️ Token expirado detectado por el servidor');
            this.handleLogout('Token expirado');
          }
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          const token = this.securityService.GetToken();
          
          if (!token) {
            // No hay token - cerrar sesión
            console.error('❌ 401 - Sin token de autenticación');
            this.handleLogout('No hay sesión activa');
          } else if (this.isTokenExpired(token)) {
            // Token expirado - cerrar sesión
            console.error('❌ 401 - Token expirado');
            this.handleLogout('Sesión expirada');
          } else {
            // Token válido pero el servidor rechazó la operación
            // Esto puede deberse a: contraseña incorrecta, permisos insuficientes, etc.
            console.warn('⚠️ 401 con token válido – error de autorización de la operación');
            
            // Verificar la expiración del token para debugging
            try {
              const payloadB64 = token.split('.')[1];
              const payload = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')));
              const expiresAt = new Date(payload.exp * 1000);
              console.log('Token expira en:', expiresAt.toLocaleString());
              console.log('Tiempo restante:', Math.round((payload.exp * 1000 - Date.now()) / 1000), 'segundos');
            } catch (e) {
              console.error('No se pudo decodificar el token para debugging');
            }
          }
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Verifica si un JWT está expirado decodificando su payload.
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payloadB64 = token.split('.')[1];
      if (!payloadB64) return true;
      const payload = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')));
      if (!payload.exp) return false; // Si no tiene exp, asumir que no expira
      
      // payload.exp está en segundos (epoch time), Date.now() está en milisegundos
      // Dejar margen de 30 segundos antes de la expiración real
      const expirationTime = payload.exp * 1000; // Convertir a milisegundos
      const currentTime = Date.now();
      const margin = 30000; // 30 segundos en milisegundos
      
      return currentTime >= (expirationTime - margin);
    } catch (error) {
      console.error('Error al verificar expiración del token:', error);
      return true; // Si no se puede decodificar, asumir expirado
    }
  }

  /**
   * Actualiza el token en los storages correctos
   */
  private updateToken(newToken: string): void {
    // Actualizar sessionStorage vía SecurityService
    this.securityService.SetAuthData(newToken);
    // Actualizar el objeto usuario en localStorage
    const usuarioStr = localStorage.getItem('usuario');
    if (usuarioStr) {
      try {
        const usuario = JSON.parse(usuarioStr);
        usuario.token = newToken;
        localStorage.setItem('usuario', JSON.stringify(usuario));
        localStorage.setItem('TOKEN_JWT', JSON.stringify(newToken));
        console.log('✅ Token renovado y actualizado en storage');
      } catch (error) {
        console.error('❌ Error al actualizar token:', error);
      }
    }
  }

  /**
   * Maneja el cierre de sesión
   */
  private handleLogout(reason: string): void {
    // Limpiar interval
    if (this.activityCheckInterval) {
      clearInterval(this.activityCheckInterval);
    }

    // Limpiar todas las claves de sesión que usa la app
    localStorage.removeItem('usuario');
    localStorage.removeItem('TOKEN_JWT');
    localStorage.removeItem('ListaPermisosRol');
    this.securityService.LogOff(); // borra sessionStorage('authData') e 'IsAuthorized'

    console.log(`🚪 Cerrando sesión: ${reason}`);
    this.router.navigate(['/login']);
  }
}
