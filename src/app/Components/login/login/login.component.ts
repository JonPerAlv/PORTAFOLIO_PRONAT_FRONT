import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from 'src/app/Services/usuario.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { MIGUsuariosLoginDTO } from 'src/app/Interfaces/migusuarios-login-dto';
import { MIGService } from 'src/app/Services/mig.service';
import { SecurityService } from 'src/app/Services/security.service';
import { AnalyticsService } from 'src/app/Services/analytics.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css'],
    standalone: false
})
export class LoginComponent implements OnInit {
  formularioLogin!: FormGroup;
  ocultarPassword = true;
  mostrarLoading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private usuarioServicio: UsuarioService,
    private _UtilidadService: UtilidadService,
    private migService: MIGService,
    private _SecurityService: SecurityService,
    private analytics: AnalyticsService
  ) {
    this.formularioLogin = this.fb.group({
      cUsuario: ['', Validators.required],
      cPassword: ['', Validators.required],
    });
  }

  async ngOnInit(): Promise<void> {
    await this.verificarConexion();

    const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    if (this._SecurityService.IsAuthorized && usuario) {
      this.router.navigate(['/pages/Inicio']);
    }
  }

  async verificarConexion(): Promise<void> {
    
    try {
      const apiConexion = await this.migService.verificarConexionAPI().toPromise();
      if (apiConexion?.status) {
        const bdConexion = await this.migService.verificarConexionBD().toPromise();
        if (!bdConexion?.status || bdConexion?.value !== 1) {
          this.router.navigate(['sinServicio']);
        }
      } else {
        this.router.navigate(['sinServicio']);
      }
    } catch (error) {
      console.error('Error en verificar conexión:', error);
      this.router.navigate(['sinServicio']);
    }
  }

  async iniciarSesion(): Promise<void> {
        this.analytics.trackEvent('login_attempt', 'authentication', 'Form submission');

    this.mostrarLoading = true;
  
    const request: MIGUsuariosLoginDTO = {
      cUsuario: this.formularioLogin.value.cUsuario,
      cPassword: this.formularioLogin.value.cPassword,
    };
  
    try {
      await this._UtilidadService.eliminarSesionUsuario();
      await this._UtilidadService.eliminarSesionListaPermisosRol();
      this._SecurityService.LogOff();  // aquí no es await
  
      this.usuarioServicio.iniciarSesion(request).subscribe({
        next: async (data) => {
          if (data.status && data.value) {
  
            if (!data.value.token) {
              this._UtilidadService.mostrarAlerta('No se recibió un token válido', 'Error!');
              this.mostrarLoading = false;
              return;
            }
  
            // Guarda todo antes de navegar
            await this._UtilidadService.guardarSesionUsuario(data.value);
            await this._SecurityService.SetAuthData(data.value.token);  // Asegura que este sea await
  
            this.usuarioServicio.LeerRolPermisos(data.value.iCveRol).subscribe({
              next: async (data2) => {
                if (data2.status && data2.value) {
                  await this._UtilidadService.guardarSesionPermisosRol(data2.value);
                      this.analytics.trackEvent('login_success', 'authentication', 'Form submission');

                  this.router.navigate(['pages']);
                } else {
                  this._UtilidadService.mostrarAlerta('No hay registros de Rol asignados a la Cve ingresada', 'Error!');
                }
                this.mostrarLoading = false;
              },
              error: (error) => {
                console.log(error);
                this._UtilidadService.mostrarAlerta('Error al leer Permisos de Rol', 'Error Roles!');
                this.mostrarLoading = false;
              }
            });
  
          } else {
            this._UtilidadService.mostrarAlerta(data.msg, 'Error!');
            this.mostrarLoading = false;
          }
        },
        error: (error) => {
          console.log(error);
          this._UtilidadService.mostrarAlerta('Error de conexión con el servidor', 'Error de RED');
          this.mostrarLoading = false;
        }
      });
    } catch (error) {
      console.error(error);
      this.mostrarLoading = false;
    }
  }
   onError(error: string) {
    this.analytics.trackError(error);
  }
}
