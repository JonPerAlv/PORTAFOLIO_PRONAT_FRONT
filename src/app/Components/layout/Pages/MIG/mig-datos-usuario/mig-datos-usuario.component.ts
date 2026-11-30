import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VUsuarioRolDetalleDTO } from 'src/app/Interfaces/vusuario-rol-detalle-dto';
import { UsuarioService } from 'src/app/Services/usuario.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { CambioPasswordDTO } from 'src/app/Interfaces/mig-cambio-password.interface';
import Swal from 'sweetalert2';
import { DatePipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { MIGUsuariosDTO } from 'src/app/Interfaces/migusuarios-dto';

@Component({
    selector: 'app-mig-datos-usuario',
    templateUrl: './mig-datos-usuario.component.html',
    styleUrls: ['./mig-datos-usuario.component.css'],
    providers: [DatePipe],
    standalone: false
})
export class MIGDatosUsuarioComponent implements OnInit {
  usuario: VUsuarioRolDetalleDTO | null = null;
  emailForm: FormGroup;
  passwordForm: FormGroup;
  isEditingEmail = false;
  isLoading = false;

  showCurrentPassword = false;
showNewPassword = false;
showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private _UtilidadService: UtilidadService,
    private datePipe: DatePipe
  ) { 
    // Inicialización de formularios
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email, Validators.pattern(/.*@.*\..*/)]]
    });

    this.passwordForm = this.fb.group({
      cPasswordActual: ['', Validators.required],
      cPasswordNuevo: ['', [Validators.required, Validators.minLength(8)]],
      cPasswordConfirmacion: ['', Validators.required]
    }, { validator: this.passwordMatchValidator });
  }

  async ngOnInit(): Promise<void> {
    await this.loadUsuario();
  }

  async loadUsuario(): Promise<void> {
    try {
      const usuarioUS = this._UtilidadService.obtenerSesionUsuarioStorage();
      if (!usuarioUS) return;

      const response = await firstValueFrom(this.usuarioService.detalle(usuarioUS.iCveUsuario));
      console.log(response)
      if (response && response.value) {
        this.usuario = response.value;
        this.emailForm.patchValue({
          email: response.value.cEmail || ''
        });

    
      }
    } catch (error) {
      console.error('Error al cargar usuario:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo cargar la información del usuario',
        confirmButtonColor: '#3085d6'
      });
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('cPasswordNuevo')?.value;
    const confirmPassword = form.get('cPasswordConfirmacion')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  toggleEmailEdit(): void {
    this.isEditingEmail = !this.isEditingEmail;
    if (!this.isEditingEmail) {
      this.emailForm.reset({ email: this.usuario?.cEmail || '' });
    }
  }

  async onSubmitEmail(): Promise<void> {
    if (this.emailForm.invalid || !this.usuario) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor ingrese un correo electrónico válido',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    this.isLoading = true;
    
    try {
      const updateData:MIGUsuariosDTO = {
        iCveUsuario: this.usuario.iCveUsuario,
        cEmail: this.emailForm.value.email
      };

      await firstValueFrom(this.usuarioService.MIG_Usuario_EditarEmail(updateData));
      
      // Actualizar datos en sesión
      if (this.usuario) {
        this.usuario.cEmail = this.emailForm.value.email;
        this._UtilidadService.guardarSesionUsuario(this.usuario);
      }
      
      await Swal.fire({
        icon: 'success',
        title: 'Éxito',
        text: 'Correo electrónico actualizado correctamente',
        confirmButtonColor: '#3085d6'
      });
      
      this.isEditingEmail = false;
    } catch (err: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.error?.message || 'Error al actualizar el correo electrónico',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.isLoading = false;
    }
  }

  async EditarPassword(): Promise<void> {
    if (this.passwordForm.invalid || !this.usuario) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor complete todos los campos correctamente',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    this.isLoading = true;
    
    try {
      const data: CambioPasswordDTO = {
        iCveUsuario: this.usuario.iCveUsuario,
        cPasswordActual: this.passwordForm.value.cPasswordActual,
        cPasswordNuevo: this.passwordForm.value.cPasswordNuevo,
        cPasswordConfirmacion: this.passwordForm.value.cPasswordConfirmacion
      };

      await firstValueFrom(this.usuarioService.cambiarPassword(data));
      
      await Swal.fire({
        icon: 'success',
        title: 'Éxito',
        text: 'Contraseña cambiada correctamente',
        confirmButtonColor: '#3085d6'
      });
      
      this.passwordForm.reset();
    } catch (err: any) {
      const status: number = err?.status;
      let texto: string;
      
      if (status === 401) {
        // Error de autenticación - puede ser token inválido o contraseña incorrecta
        texto = (err.error?.message || '') + ' Error de autenticación. Por favor intente nuevamente.';
      } else if (status === 400) {
        // Error de validación - probablemente contraseña actual incorrecta
        texto = err.error?.message || 'La contraseña actual es incorrecta';
      } else {
        texto = err.error?.message || 'Error al cambiar la contraseña';
      }
      
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: texto,
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.isLoading = false;
    }
  }

  // Helpers para acceder a los errores del formulario
  get emailErrors() {
    const emailControl = this.emailForm.get('email');
    return {
      required: emailControl?.hasError('required'),
      email: emailControl?.hasError('email'),
      pattern: emailControl?.hasError('pattern')
    };
  }

  get passwordErrors() {
    const passControl = this.passwordForm.get('cPasswordNuevo');
    return {
      required: passControl?.hasError('required'),
      minlength: passControl?.hasError('minlength')
    };
  }

  get passwordConfirmErrors() {
    return {
      mismatch: this.passwordForm?.hasError('mismatch')
    };
  }

  get currentPasswordErrors() {
    const currentPass = this.passwordForm.get('cPasswordActual');
    return {
      required: currentPass?.hasError('required')
    };
  }

  // Formateador de fecha en formato dd/mm/yyyy
  formatDate(date: Date | string | null | undefined): string {
    if (!date) return 'No disponible';
    return this.datePipe.transform(date, 'dd/MM/yyyy') || 'No disponible';
  }
}