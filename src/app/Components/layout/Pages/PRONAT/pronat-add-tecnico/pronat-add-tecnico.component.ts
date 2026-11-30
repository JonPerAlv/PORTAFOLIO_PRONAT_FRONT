
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { Router } from '@angular/router';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { CatPerfilAcademicoDTO } from 'src/app/Interfaces/cat-perfil-academico-dto';
import { PRONATCatCargoTecnicoDTO } from 'src/app/Interfaces/pronat-cat-cargo-tecnico-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { PRONATCatGrupoIndigenaDTO } from 'src/app/Interfaces/pronat-cat-grupo-indigena-dto';
import { PRONATCatLenguaIndigenaDTO } from 'src/app/Interfaces/pronat-cat-lengua-indigena-dto';
import { VDatosTecnicoDTO } from 'src/app/Interfaces/v-datos-tecnico-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import { MIGService } from 'src/app/Services/mig.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-add-tecnico',
    templateUrl: './pronat-add-tecnico.component.html',
    styleUrl: './pronat-add-tecnico.component.css',
    providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class PRONATADDTecnicoComponent implements OnInit {
  tecnicoForm: FormGroup;
  loading: boolean = false;
  curpValida: boolean = true;

  // Catalog lists
  lista_CatCargoTecnico: PRONATCatCargoTecnicoDTO[] = [];
  lista_CatCategoriaCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  lista_CatCultivoSistema: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio: CatMunicipioDTO[] = [];
  lista_CatPerfilAcademico: CatPerfilAcademicoDTO[] = [];

  // Filtered lists
  lista_CatCultivoSistemaFiltrados: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];

    listaGrupoIndigena: PRONATCatGrupoIndigenaDTO[] = [];
    listaLenguaIndigena: PRONATCatLenguaIndigenaDTO[] = [];
  

  constructor(
    private fb: FormBuilder,
    private _utilidadService: UtilidadService,
    private _tecnicosService: TecnicosService,
    private _unidadesService: UnidadesService,
    private _migService: MIGService,
    private _catalogosService: CatalogosService,
    private router: Router,
    private analytics: AnalyticsService
  ) {}

 async ngOnInit() {
        const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    this.loading = true;
    await this.inicializarFormulario();
    this.setupFormListeners();
    this.loading = false;
  }

   async inicializarFormulario(): Promise<void> {
    this.tecnicoForm = this.fb.group({
      iCveTecnico: [null],
      cCURP: ['', [
        Validators.required, 
        (control) => this._utilidadService.ValidarCURP(control.value)
      ]],
      cNombre: ['', Validators.required],
      cPrimerApellido: ['', Validators.required],
      cSegundoApellido: [''],
      iCveTecnicoCargo: [null, Validators.required],
      iCveCategoriaCultivo: [null, Validators.required],
      iCveCultivoSistema: [null, Validators.required],
      iCveEntidadFederativa: [null, Validators.required],
      iCveMunicipio: [null, Validators.required],
      iCvePerfilAcademico: [null, Validators.required],
      iCveGrupoIndigena: [null],
      iCveLenguaIndigena: [null],
      cEmail: ['', [
        Validators.required,
        Validators.email,
        (control) => this._utilidadService.validaCorreoGMAIL(control.value)
      ]],
      cTelefono: ['', Validators.required],
      dFechaIngreso: [null, Validators.required]
    });

    try {
      const [
        entidades, 
        cargos, 
        categorias, 
        perfiles,
        lenguas,
        grupos,
      ] = await Promise.all([
        lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCargoTecnico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo()),
        lastValueFrom(this._migService.Leer_Cat_PerfilAcademico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatLenguaIndigena()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatGrupoIndigena())
 
      
      ]);

      this.lista_CatEntidadFederativa = entidades.value;
      this.lista_CatCargoTecnico = cargos.value;
      this.lista_CatCategoriaCultivo = categorias.value;
      this.lista_CatPerfilAcademico = perfiles.value;
      this.listaLenguaIndigena = lenguas.value || [];
      this.listaGrupoIndigena = grupos.value || [];

      
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar catálogos', 'error');
      console.error('Error loading catalogs:', error);
    }
  }

  private setupFormListeners(): void {
    // CURP validation
    this.tecnicoForm.get('cCURP')?.valueChanges.subscribe(curp => {
      
      this.curpValida = this._utilidadService.ValidarCURP(curp);
    });

    // Cultivo category change
    
    this.tecnicoForm.get('iCveCategoriaCultivo')?.valueChanges.subscribe(async () => {
      await this.cargarCultivosPorCategoria();
    });
    // State change
    this.tecnicoForm.get('iCveEntidadFederativa')?.valueChanges.subscribe(async () => {
      await this.cargarMunicipiosPorEstado();
    });
  }



  async cargarMunicipiosPorEstado(): Promise<void> {
    const estadoId = this.tecnicoForm.get('iCveEntidadFederativa')?.value;
    
    if (!estadoId) {
      this.lista_CatMunicipioFiltrados = [];
      this.tecnicoForm.get('iCveMunicipio')?.reset();
      return;
    }

    this.loading = true;
    
    try {


      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));


      this.lista_CatMunicipio = municipios.value;
      this.lista_CatMunicipioFiltrados = this.lista_CatMunicipio
      ;
      
      // Check if current municipality belongs to the new state
      const municipioActual = this.tecnicoForm.get('iCveMunicipio')?.value;
      if (municipioActual && !this.lista_CatMunicipioFiltrados.some(m => m.iCveMunicipio === municipioActual)) {
        this.tecnicoForm.get('iCveMunicipio')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.loading = false;
    }
  }

  async cargarCultivosPorCategoria(): Promise<void> {
    const categoriaId = this.tecnicoForm.get('iCveCategoriaCultivo')?.value;
    
    if (!categoriaId) {
      this.lista_CatCultivoSistemaFiltrados = [];
      this.tecnicoForm.get('iCveCultivoSistema')?.reset();
      return;
    }

    this.loading = true;
    
    try {


      const cultivos = await firstValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCultivoSistema(categoriaId));


      this.lista_CatCultivoSistema = cultivos.value;
      this.lista_CatCultivoSistemaFiltrados = this.lista_CatCultivoSistema
      ;
      
      // Check if current municipality belongs to the new state
      const cultivoActual = this.tecnicoForm.get('iCveCultivoSistema')?.value;
      if (cultivoActual && !this.lista_CatCultivoSistemaFiltrados.some(m => m.iCveCultivoSistema === cultivoActual)) {
        this.tecnicoForm.get('iCveCultivoSistema')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos', 'error');
      console.error('Error loading cultivos:', error);
    } finally {
      this.loading = false;
    }
  }



  marcarCamposComoTouched(): void {
    Object.values(this.tecnicoForm.controls).forEach(control => {
      control.markAsTouched();
    });

    if(!this.tecnicoForm.valid)
    {
      this.MostrarAlertaErrores()
    }
  }
  async MostrarAlertaErrores() {
    const result = await Swal.fire({
      title: 'Errores',
      text: 'No se puede continuar con el guardado porque presenta errores. Verifique los campos marcados en rojo.',
      icon: 'error',
      showCancelButton: true,
      showConfirmButton: false,
      cancelButtonColor: '#d33',
      cancelButtonText: 'Cerrar',
    });
  
    // Aquí puedes hacer algo después de que el usuario cierre la alerta si es necesario
  }
  
//algun cambio por que ya habia subido todo


async guardarDatos(): Promise<void> {
    this.marcarCamposComoTouched();
    
    if (this.tecnicoForm.invalid) {
        this._utilidadService.mostrarAlerta('Por favor complete todos los campos requeridos', 'warning');
        return;
    }

    if (!this.curpValida) {
        this._utilidadService.mostrarAlerta('La CURP no es válida (formato inválido)', 'error');
        return;
    }

    if (this._utilidadService.EsCurpMenor(this.tecnicoForm.value.cCURP)) {
        this._utilidadService.mostrarAlerta('La CURP no es válida (menor de edad)', 'error');
        return;
    }

    // Validación de consistencia entre nombres y CURP (parte modificada)
    const formValues = this.tecnicoForm.value;
    const curp = formValues.cCURP.toUpperCase();
    const primerApellido = formValues.cPrimerApellido.toUpperCase();
    const segundoApellido = formValues.cSegundoApellido?.toUpperCase() || '';
    const nombre = formValues.cNombre.toUpperCase();

    const getCurpLetters = (texto: string, tipo: 'primerApellido' | 'segundoApellido' | 'nombre') => {
        if (!texto) return 'X';

        const palabras = texto.split(' ');
        let primeraPalabra = palabras[0];

        const preposiciones = ['DA', 'DAS', 'DE', 'DEL', 'DER', 'DI', 'DIE', 'DD', 'Y', 'EL', 'LA', 'LOS', 'LAS', 'LE', 'LES', 'MAC', 'MC', 'VAN', 'VON'];
        if (preposiciones.includes(primeraPalabra) && palabras.length > 1) {
            primeraPalabra = palabras[1];
        }

        switch (tipo) {
            case 'primerApellido':
                const primeraLetra = primeraPalabra[0];
                const vocales = ['A', 'E', 'I', 'O', 'U'];
                for (let i = 1; i < primeraPalabra.length; i++) {
                    if (vocales.includes(primeraPalabra[i])) {
                        return primeraLetra + primeraPalabra[i];
                    }
                }
                return primeraLetra + 'X';

            case 'segundoApellido':
                return primeraPalabra[0];

            case 'nombre':
                const nombresIgnorar = ['MARIA', 'JOSE', 'MA', 'J'];
                if (nombresIgnorar.includes(primeraPalabra) && palabras.length > 1) {
                    return palabras[1][0];
                }
                return primeraPalabra[0];
        }
    };

    const letrasPrimerApellido = getCurpLetters(primerApellido, 'primerApellido');
    const letrasSegundoApellido = getCurpLetters(segundoApellido, 'segundoApellido');
    const letrasNombre = getCurpLetters(nombre, 'nombre');

    const inicialesCalculadas = letrasPrimerApellido + letrasSegundoApellido + letrasNombre;
    const curpIniciales = curp.substring(0, 4);

    if (curpIniciales !== inicialesCalculadas) {
        const confirmResult = await Swal.fire({
            title: 'Inconsistencia en los datos',
            html: `Los nombres y apellidos no coinciden con el formato oficial de la CURP.<br><br>
                   <strong>CURP proporcionada:</strong> ${curp}<br>
                   <strong>Primer Apellido (${letrasPrimerApellido}):</strong> ${primerApellido}<br>
                   <strong>Segundo Apellido (${letrasSegundoApellido}):</strong> ${segundoApellido || 'N/A'}<br>
                   <strong>Nombre (${letrasNombre}):</strong> ${nombre}<br><br>
                   Las primeras 4 letras de la CURP deberían ser: <strong>${inicialesCalculadas}</strong><br><br>
                   ¿Desea continuar con el guardado de todas formas?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, guardar igual',
            cancelButtonText: 'No, corregir'
        });

        if (!confirmResult.isConfirmed) {
            return;
        }
    }

    // El resto del código se mantiene EXACTAMENTE igual
    this.loading = true;

    try {
        let datosGuardadoTecnico: VDatosTecnicoDTO = this.tecnicoForm.value;
        let usuario = this._utilidadService.obtenerSesionUsuarioStorage();

        datosGuardadoTecnico.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
        datosGuardadoTecnico.cCURP = datosGuardadoTecnico.cCURP.toUpperCase();
        datosGuardadoTecnico.cEmail = datosGuardadoTecnico.cEmail.toUpperCase();

        const resultado = await firstValueFrom(
          this._tecnicosService.PRONAT_ADD_V_DatosTecnico(datosGuardadoTecnico)
        );

        if (resultado.value > 0) {
            this._utilidadService.MostrarMensajeAccionOK('Registro realizado correctamente');
            this._utilidadService.mostrarAlerta('Registro realizado correctamente', 'success');
        } else {
            this._utilidadService.mostrarAlerta(
                resultado?.msg || 'No se pudo realizar el registro',
                'error'
            );
        }
    } catch (error) {
        this._utilidadService.mostrarAlerta(
            error?.msg || 'Error al guardar los datos',
            'error'
        );
        console.error('Error saving data:', error);
    } finally {
        this.loading = false;
    }
}


  async cancelarEdicion(): Promise<void> {
    const result = await Swal.fire({
      title: 'Cancelación',
      text: '¿Está seguro que desea cancelar? Los cambios no guardados se perderán.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Continuar editando',
      cancelButtonText: 'Sí, cancelar',
    });

    if (result.dismiss === Swal.DismissReason.cancel) {
      // Reload original data
      //await this.cargarDatosTecnico();
    }
  }

}