import { Component, OnInit, EventEmitter, Output, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InstrumentosService, CrearInstrumentoProgramacionDTO } from 'src/app/Services/instrumentos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-instrumentos-form',
  standalone: false,
  templateUrl: './instrumentos-form.component.html',
  styleUrl: './instrumentos-form.component.css'
})
export class InstrumentosFormComponent implements OnInit {
  @Input() embedded: boolean = false;
  @Output() creado: EventEmitter<void> = new EventEmitter<void>();
  @Output() cancelarEvent: EventEmitter<void> = new EventEmitter<void>();
  form: FormGroup;
  cultivosSistema: PRONATCatCultivoSistemaDTO[] = [];
  cargando = false;
  anios: number[] = [];
  meses = [
    { id: 1, nombre: 'Enero' },
    { id: 2, nombre: 'Febrero' },
    { id: 3, nombre: 'Marzo' },
    { id: 4, nombre: 'Abril' },
    { id: 5, nombre: 'Mayo' },
    { id: 6, nombre: 'Junio' },
    { id: 7, nombre: 'Julio' },
    { id: 8, nombre: 'Agosto' },
    { id: 9, nombre: 'Septiembre' },
    { id: 10, nombre: 'Octubre' },
    { id: 11, nombre: 'Noviembre' },
    { id: 12, nombre: 'Diciembre' }
  ];

  constructor(
    private fb: FormBuilder,
    private instrumentosService: InstrumentosService,
    private catalogosService: CatalogosService,
    private router: Router
  ) {
    // Generar años (año actual y próximos 2 años)
    const anioActual = new Date().getFullYear();
    for (let i = 0; i <= 2; i++) {
      this.anios.push(anioActual + i);
    }

    this.form = this.fb.group({
      iCveCultivoSistema: [null, Validators.required],
      iAnio: [anioActual, Validators.required],
      iMes: [new Date().getMonth() + 1, Validators.required]
    });
  }

  ngOnInit(): void {
    this.cargarCatalogosCultivos();
  }

  async cargarCatalogosCultivos() {
    try {
      const response = await this.catalogosService.Leer_Lista_PRONAT_CatCultivoSistemaCompleto().toPromise();
      if (response && response.value) {
        this.cultivosSistema = response.value.filter((c: PRONATCatCultivoSistemaDTO) => c.bActivo);
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar catálogos',
        confirmButtonColor: '#3085d6'
      });
    }
  }

  async guardar() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      return;
    }

    const confirmacion = await Swal.fire({
      title: '¿Confirmar creación?',
      text: '¿Desea crear este instrumento de programación?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, crear',
      cancelButtonText: 'Cancelar'
    });

    if (!confirmacion.isConfirmed) return;

    this.cargando = true;
    try {
      const datos: CrearInstrumentoProgramacionDTO = {
        ...this.form.value,
        bActivo: true,
        iCveUsuarioRegistro: 1 // TODO: Obtener del usuario logueado
      };

      const response = await this.instrumentosService.CrearInstrumentoProgramacion(datos).toPromise();

      if (response?.value) {
        await Swal.fire({
          icon: 'success',
          title: 'Creado',
          text: 'Instrumento de programación creado correctamente',
          timer: 1500,
          showConfirmButton: false
        });
        if (this.embedded) {
          this.creado.emit();
        } else {
          this.router.navigate(['/InstrumentosList']);
        }
      } else {
        throw new Error(response?.msg || 'Error desconocido');
      }
    } catch (error: any) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al crear el instrumento',
        confirmButtonColor: '#3085d6'
      });
    } finally {
      this.cargando = false;
    }
  }

  cancelar() {
    if (this.embedded) {
      this.cancelarEvent.emit();
    } else {
      this.router.navigate(['/InstrumentosList']);
    }
  }
}
