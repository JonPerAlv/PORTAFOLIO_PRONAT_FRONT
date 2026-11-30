import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, switchMap, filter, take } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private lastActivity: number = Date.now();
  private readonly ACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutos sin actividad
  private readonly RENEWAL_CHECK_INTERVAL = 60 * 1000; // Verificar cada minuto
  private activityCheckInterval: any;

  constructor(private router: Router) {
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

  /**
   * Intercepta todas las peticiones HTTP
   */
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Agregar token a la petición si existe
    const token = this.getToken();
    
    if (token) {
      request = this.addToken(request, token);
    }

    return next.handle(request).pipe(
      tap((event: HttpEvent<any>) => {
        // Si la respuesta incluye un nuevo token, actualizarlo
        if (event instanceof HttpResponse) {
          const newToken = event.headers.get('X-New-Token');
          const tokenRenewed = event.headers.get('X-Token-Renewed');
          
          if (newToken && tokenRenewed === 'true') {
            console.log('🔄 Token renovado automáticamente');
            this.setToken(newToken);
          }
          
          const tokenExpired = event.headers.get('X-Token-Expired');
          if (tokenExpired === 'true') {
            console.warn('⚠️ Token expirado detectado');
            this.handleLogout('Token expirado');
          }
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Token expirado o inválido
          return this.handle401Error(request, next);
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Maneja errores 401 (No autorizado)
   */
  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      const token = this.getToken();
      
      if (token) {
        // Intentar renovar token si hay actividad reciente
        const timeSinceActivity = Date.now() - this.lastActivity;
        
        if (timeSinceActivity < 5 * 60 * 1000) { // Actividad en los últimos 5 minutos
          console.log('🔄 Intentando renovar token después de 401...');
          
          // Aquí podrías hacer una llamada al endpoint de renovación
          // Por ahora, simplemente marcamos para logout
          this.handleLogout('Sesión expirada');
        } else {
          this.handleLogout('Sesión expirada por inactividad');
        }
      } else {
        this.handleLogout('No hay sesión activa');
      }
    }

    return this.refreshTokenSubject.pipe(
      filter(token => token != null),
      take(1),
      switchMap(jwt => {
        return next.handle(this.addToken(request, jwt));
      })
    );
  }

  /**
   * Agrega el token JWT al header de la petición
   */
  private addToken(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  /**
   * Obtiene el token del localStorage
   */
  private getToken(): string | null {
    const sesionStr = localStorage.getItem('sesion');
    if (sesionStr) {
      try {
        const sesion = JSON.parse(sesionStr);
        return sesion.token || null;
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Guarda el token renovado en localStorage
   */
  private setToken(newToken: string): void {
    const sesionStr = localStorage.getItem('sesion');
    if (sesionStr) {
      try {
        const sesion = JSON.parse(sesionStr);
        sesion.token = newToken;
        localStorage.setItem('sesion', JSON.stringify(sesion));
      } catch (error) {
        console.error('Error al actualizar token:', error);
      }
    }
  }

  /**
   * Maneja el cierre de sesión
   */
  private handleLogout(reason: string): void {
    this.isRefreshing = false;
    
    // Limpiar interval
    if (this.activityCheckInterval) {
      clearInterval(this.activityCheckInterval);
    }
    
    // Limpiar localStorage
    localStorage.removeItem('sesion');
    
    // Redirigir al login
    console.log(`🚪 Cerrando sesión: ${reason}`);
    this.router.navigate(['/login']);
  }

  /**
   * Limpieza al destruir el servicio
   */
  ngOnDestroy(): void {
    if (this.activityCheckInterval) {
      clearInterval(this.activityCheckInterval);
    }
  }
}
