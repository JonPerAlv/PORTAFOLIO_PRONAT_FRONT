import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import { CatPerfilAcademicoDTO } from 'src/app/Interfaces/cat-perfil-academico-dto';
import { PRONATCatCargoTecnicoDTO } from 'src/app/Interfaces/pronat-cat-cargo-tecnico-dto';
import { PRONATCatCategoriaCultivoDTO } from 'src/app/Interfaces/pronat-cat-categoria-cultivo-dto';
import { PRONATCatCultivoSistemaDTO } from 'src/app/Interfaces/pronat-cat-cultivo-sistema-dto';
import { PRONATCatGrupoIndigenaDTO } from 'src/app/Interfaces/pronat-cat-grupo-indigena-dto';
import { PRONATCatLenguaIndigenaDTO } from 'src/app/Interfaces/pronat-cat-lengua-indigena-dto';
import { PRONATTecnicoECADTO } from 'src/app/Interfaces/pronat-tecnico-eca-dto';
import { VDatosTecnicoDTO } from 'src/app/Interfaces/v-datos-tecnico-dto';
import { MY_DATE_FORMATS } from 'src/app/Reutilizable/date-format';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { MIGService } from 'src/app/Services/mig.service';
import { PRONATService } from 'src/app/Services/pronat.service';
import { CatalogosService } from 'src/app/Services/catalogos.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import Swal from 'sweetalert2';
import { ModalSeleccionECAComponent } from '../Modales/modal-seleccion-eca/modal-seleccion-eca.component';
import { VDatosECADTO } from 'src/app/Interfaces/v-datos-eca-dto';
import { AnalyticsService } from 'src/app/Services/analytics.service';
import { Router } from '@angular/router';
import { AuthGuard } from 'src/app/Guard/auth-guard';
import { ModalSeleccionCultivoSecundarioComponent } from '../Modales/modal-seleccion-cultivo-secundario/modal-seleccion-cultivo-secundario.component';
import { ModalSeleccionDomicilioSecundarioComponent } from '../Modales/modal-seleccion-domicilio-secundario/modal-seleccion-domicilio-secundario.component';
import { PRONATTecnicoCultivoSecundarioDTO } from 'src/app/Interfaces/pronat-tecnico-cultivo-secundario-dto';

@Component({
    selector: 'app-pronat-datos-tecnico',
    templateUrl: './pronat-datos-tecnico.component.html',
    styleUrls: ['./pronat-datos-tecnico.component.css'],
    providers: [
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class PRONATDatosTecnicoComponent implements OnInit {

  tecnicoForm: FormGroup;
  loading: boolean = false;
  curpValida: boolean = true;

  // Catalog lists
  lista_CatCargoTecnico: PRONATCatCargoTecnicoDTO[] = [];
  lista_CatCategoriaCultivo: PRONATCatCategoriaCultivoDTO[] = [];
  lista_CatCultivoSistema: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatEntidadFederativa: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio: CatMunicipioDTO[] = [];

  lista_CatEntidadFederativa_Part: CatEntidadFederativaDTO[] = [];
  lista_CatMunicipio_Part: CatMunicipioDTO[] = [];

  lista_CatPerfilAcademico: CatPerfilAcademicoDTO[] = [];
  listaECA: VDatosECADTO[] = [];
  // Filtered lists
  lista_CatCultivoSistemaFiltrados: PRONATCatCultivoSistemaDTO[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];
  lista_CatMunicipioFiltrados_Part: CatMunicipioDTO[] = [];


  listaGrupoIndigena: PRONATCatGrupoIndigenaDTO[] = [];
  listaLenguaIndigena: PRONATCatLenguaIndigenaDTO[] = [];

  iCveMunicipioOrigen: number | null = null;
  permisospagina: any;
  PermisosEdicion: boolean = false;
  esRolAdmin: boolean = false; // roles 0 o 6

  // Nuevas propiedades para domicilios y cultivos secundarios
  listaDomiciliosSecundarios: any[] = [];
  listaCultivosSecundarios: any[] = [];

  constructor(
    private fb: FormBuilder,
    private _utilidadService: UtilidadService,
    private _pronatService: PRONATService,
    private _catalogosService: CatalogosService,
    private _ecasService: ECASService,
    private _tecnicosService: TecnicosService,
    private _unidadesService: UnidadesService,
    private _migService: MIGService,
    private dialog: MatDialog,
    private analytics: AnalyticsService,
    private router: Router,
    private guard: AuthGuard
  ) { }

  async ngOnInit() {
    const rutaActual = this.router.url;
    this.analytics.trackPageView(rutaActual, 'Acceso');

    // Permitir carga por navigation state (desde lista de técnicos)
    let iCveTecnicoNavegacion = null;
    if (history.state && history.state.numero) {
      iCveTecnicoNavegacion = history.state.numero;
    }

    this.PermisosEdicion = this._utilidadService.obtenerPermisoDePagina(rutaActual).bActualizacion;

    this.loading = true;
    await this.inicializarFormulario(iCveTecnicoNavegacion);
    await this.cargarDatosTecnico(iCveTecnicoNavegacion);
    this.setupFormListeners();

    // Cargar cultivos secundarios y domicilios secundarios al iniciar
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const idTecnico = iCveTecnicoNavegacion || usuario.iCveTecnico;
      const cultivos = await firstValueFrom(this._tecnicosService.PRONAT_GetTecnicoCultivosSecundarios(idTecnico));
      this.listaCultivosSecundarios = cultivos.value || [];
      const domiciliossecundarios = await firstValueFrom(this._tecnicosService.PRONAT_GetTecnicoEntidadesMunicipiosSecundarios(idTecnico));
      this.listaDomiciliosSecundarios = domiciliossecundarios.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar cultivos secundarios', 'error');
    }

    this.loading = false;

    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    this.esRolAdmin = !!usuario && (usuario.iCveRol === 0 || usuario.iCveRol === 6);

    // Roles 0 y 6: sin restricciones, pueden modificar todo
    if (this.esRolAdmin) {
      // No aplicar ninguna restricción de catálogos ni deshabilitar campos
      return;
    }

    // Filtra catálogo para roles 1/2
    if (usuario.iCveRol === 1 || usuario.iCveRol === 2) {
      this.lista_CatEntidadFederativa = this.lista_CatEntidadFederativa.filter(entidad => entidad.iCveEntidadFederativa === usuario.iCveEntidadFederativa);
    }

    // Bloquear modificación de EF para no-admin (distinto de 0/6)
    // Si es alta y sin valor aún, prefija EF del usuario si existe para evitar un campo deshabilitado vacío
    if (!this.tecnicoForm.get('iCveTecnico')?.value && !this.tecnicoForm.get('iCveEntidadFederativa')?.value && usuario?.iCveEntidadFederativa) {
      this.tecnicoForm.get('iCveEntidadFederativa')?.setValue(usuario.iCveEntidadFederativa);
    }
    this.tecnicoForm.get('iCveEntidadFederativa')?.disable();
  }

  async inicializarFormulario(iCveTecnicoNavegacion?: number): Promise<void> {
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
      iCveEntidadFederativa_Part: [null, Validators.required],
      iCveMunicipio_Part: [null, Validators.required],
      cLocalidad: [''],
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

    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const idTecnico = iCveTecnicoNavegacion || usuario.iCveTecnico;

    try {
      const [
        entidades,
        cargos,
        categorias,
        perfiles,
        lenguas,
        grupos,
        ecas
      ] = await Promise.all([
        lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCargoTecnico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatCategoriaCultivo()),
        lastValueFrom(this._migService.Leer_Cat_PerfilAcademico()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatLenguaIndigena()),
        lastValueFrom(this._catalogosService.Leer_Lista_PRONAT_CatGrupoIndigena()),
        lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(idTecnico))
      ]);

      this.lista_CatEntidadFederativa = entidades.value;
      this.lista_CatEntidadFederativa_Part = entidades.value;
      this.lista_CatCargoTecnico = cargos.value;
      this.lista_CatCategoriaCultivo = categorias.value;
      this.lista_CatPerfilAcademico = perfiles.value;
      this.listaLenguaIndigena = lenguas.value || [];
      this.listaGrupoIndigena = grupos.value || [];
      this.listaECA = ecas.value.filter(eca => eca.iCveEstatusOperacion === 1 && eca.bActivo) || [];
      //console.log('Lista de ECAs cargada:', this.listaECA);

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

    this.tecnicoForm.get('iCveEntidadFederativa_Part')?.valueChanges.subscribe(async () => {
      await this.cargarMunicipiosPorEstado_Part();
    });
  }

  // Modifica para aceptar parámetro opcional
  async cargarDatosTecnico(iCveTecnicoNavegacion?: number): Promise<void> {
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const idTecnico = iCveTecnicoNavegacion || usuario.iCveTecnico;
      const datosTecnico = await firstValueFrom(
        this._tecnicosService.Leer_V_DatosTecnico(idTecnico)
      );

      this.tecnicoForm.patchValue(datosTecnico.value);
      this.curpValida = this._utilidadService.ValidarCURP(datosTecnico.value.cCURP);

      this.iCveMunicipioOrigen = datosTecnico.value.iCveMunicipio;
      // Load dependent data after patching form
      if (datosTecnico.value.iCveEntidadFederativa) {
        await this.cargarMunicipiosPorEstado();
      }

      if (datosTecnico.value.iCveEntidadFederativa_Part) {
        await this.cargarMunicipiosPorEstado_Part();
      }

      if (datosTecnico.value.iCveCategoriaCultivo) {
        await this.cargarCultivosPorCategoria();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar datos del técnico', 'error');
      console.error('Error loading technician data:', error);
    }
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

  async cargarMunicipiosPorEstado_Part(): Promise<void> {
    const estadoId = this.tecnicoForm.get('iCveEntidadFederativa_Part')?.value;

    if (!estadoId) {
      this.lista_CatMunicipioFiltrados_Part = [];
      this.tecnicoForm.get('iCveMunicipio_Part')?.reset();
      return;
    }

    this.loading = true;

    try {
      const municipios = await firstValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
      this.lista_CatMunicipio_Part = municipios.value;
      this.lista_CatMunicipioFiltrados_Part = this.lista_CatMunicipio
        ;
      // Check if current municipality belongs to the new state
      const municipioActual = this.tecnicoForm.get('iCveMunicipio_Part')?.value;
      if (municipioActual && !this.lista_CatMunicipioFiltrados_Part.some(m => m.iCveMunicipio === municipioActual)) {
        this.tecnicoForm.get('iCveMunicipio_Part')?.reset();
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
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

    if (!this.tecnicoForm.valid) {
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


  async guardarDatos(): Promise<void> {
    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    // Evento de intento de edición
    this.analytics.trackEvent(
      'Editar datos técnico',
      'Edición',
      `Usuario: ${usuario.cUsuario}`
    );

    // Evento de cambio de municipio con más detalles
    if (this.iCveMunicipioOrigen !== this.tecnicoForm.get('iCveMunicipio')?.value) {
      const nuevoMunicipio = this.tecnicoForm.get('iCveMunicipio')?.value;

      this.analytics.trackEvent(
        'Cambio de municipio',
        'Modificación',
        `Usuario: ${usuario.cUsuario} | Municipio: ${nuevoMunicipio}`,
        1  // Valor cuantificable
      );
    }

    this.marcarCamposComoTouched();

    if (this.tecnicoForm.invalid) {
      await this.MostrarAlertaErrores();
      this.focusFirstInvalidControl();
      return;
    }

    const formValues = this.tecnicoForm.value;
    const curp = formValues.cCURP?.toUpperCase() || '';

    if (!this.curpValida) {
      this._utilidadService.mostrarAlerta('La CURP no es válida (formato inválido)', 'error');
      return;
    }

    if (this._utilidadService.EsCurpMenor(curp)) {
      this._utilidadService.mostrarAlerta('La CURP no es válida (menor de edad)', 'error');
      return;
    }

    // Validación de consistencia entre nombres y CURP (igual que en la función de referencia)
    const primerApellido = formValues.cPrimerApellido?.toUpperCase() || '';
    const segundoApellido = formValues.cSegundoApellido?.toUpperCase() || '';
    const nombre = formValues.cNombre?.toUpperCase() || '';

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

    const curpIniciales = curp.substring(0, 4);
    const inicialesCalculadas = letrasPrimerApellido + letrasSegundoApellido + letrasNombre;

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

    this.loading = true;

    try {
      const datosGuardadoTecnico: VDatosTecnicoDTO = { ...formValues };
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      datosGuardadoTecnico.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;

      const resultado = await firstValueFrom(
        this._tecnicosService.PRONAT_Editar_V_DatosTecnico(datosGuardadoTecnico)
      );

      if (resultado.value > 0) {
        this._utilidadService.MostrarMensajeAccionOK('Registro actualizado correctamente');
        this._utilidadService.mostrarAlerta('Registro actualizado correctamente', 'success');
        this.analytics.trackEvent(
          'Actualización exitosa',                     // Nombre del evento
          'Datos Técnico',                            // Categoría
          `Técnico ${usuario.cUsuario} actualizó datos`, // Etiqueta
          1                                           // Valor (opcional, puede ser significativo)
        );
      } else {
        this._utilidadService.mostrarAlerta(resultado?.msg || 'No se pudo actualizar el registro', 'error');
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al guardar los datos', 'error');
      console.error('Error saving data:', error);
    } finally {
      this.loading = false;
    }
  }

  // Enfoca el primer control inválido para ayudar al usuario
  private focusFirstInvalidControl(): void {
    const firstInvalidControlName = Object.keys(this.tecnicoForm.controls)
      .find(key => this.tecnicoForm.get(key)?.invalid);

    if (firstInvalidControlName) {
      const invalidControl = document.querySelector(`[formControlName="${firstInvalidControlName}"]`) as HTMLElement | null;
      if (invalidControl) {
        invalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = invalidControl.querySelector('input, textarea, select') as HTMLElement | null;
        (input || invalidControl).focus?.();
      }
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
      await this.cargarDatosTecnico();
    }
  }

  EliminarRelacionECA(ecaIn: VDatosECADTO) {
    if (!this.PermisosEdicion) {
      this._utilidadService.mostrarAlerta('No tiene permisos para eliminar ECAs', 'warning');
      return;
    }

    // Obtener el técnico correcto (de navegación o usuario logueado)
    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    let iCveTecnicoNavegacion = null;
    if (history.state && history.state.numero) {
      iCveTecnicoNavegacion = history.state.numero;
    }
    let idTecnico = iCveTecnicoNavegacion || usuario.iCveTecnico;

    let eca: PRONATTecnicoECADTO = {
      iCveTecnico: idTecnico,
      iCveECA: ecaIn.iCveECA,
    };

    Swal.fire({
      title: 'Eliminar ECA',
      text: '¿Está seguro que desea eliminar la relación con la ECA?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        this.loading = true;
        try {
          const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
          eca.iCveUsuarioUltimaActualizacion = usuario.iCveUsuario;
          eca.bActivo = false; // Marcar como inactivo en lugar de eliminar
          await firstValueFrom(this._ecasService.PRONAT_EliminarRelacionECA(eca));
          this._utilidadService.mostrarAlerta('Relación eliminada correctamente', 'success');
          await this.cargarDatosTecnico(iCveTecnicoNavegacion); // Recargar datos después de eliminar
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al eliminar la relación', 'error');
        } finally {
          this.loading = false;
          this.inicializarFormulario(iCveTecnicoNavegacion); // Mover aquí la inicialización
        }
      }
    });
  }



  // Reemplaza el método abrirseleccioneca() con:
  async abrirseleccioneca(): Promise<void> {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    const dialogRef = this.dialog.open(ModalSeleccionECAComponent, {
      width: '850px',
      data: {
        iCveTecnico: usuario.iCveTecnico,
        listaECAsAsignadas: this.listaECA
      }
    });

    dialogRef.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        // Recargar las ECAs asignadas si se asignó una nueva
        this.loading = true;
        try {
          const ecas = await firstValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(usuario.iCveTecnico));
                this.listaECA = ecas.value.filter(eca => eca.iCveEstatusOperacion === 1 && eca.bActivo) || [];

        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al actualizar la lista de ECAs', 'error');
        } finally {
          this.loading = false;
        }
      }
    });
  }

  // Métodos para abrir los diálogos de selección
  async abrirSeleccionDomicilioSecundario(): Promise<void> {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    const dialogRef = this.dialog.open(ModalSeleccionDomicilioSecundarioComponent, {
      width: '850px',
      data: {
        iCveTecnico: usuario.iCveTecnico,
        domiciliosAsignados: this.listaDomiciliosSecundarios
      }
    });

    dialogRef.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        // Recargar los domicilios secundarios asignados si se asignó uno nuevo
        this.loading = true;
        try {
          const domicilios = await firstValueFrom(this._tecnicosService.PRONAT_GetTecnicoEntidadesMunicipiosSecundarios(usuario.iCveTecnico));
          this.listaDomiciliosSecundarios = domicilios.value || [];
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al actualizar la lista de domicilios secundarios', 'error');
        } finally {
          this.loading = false;
        }
      }
    });
  }

  async abrirSeleccionCultivoSecundario(): Promise<void> {
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    const dialogRef = this.dialog.open(ModalSeleccionCultivoSecundarioComponent, {
      width: '850px',
      data: {
        iCveTecnico: usuario.iCveTecnico,
        cultivosAsignados: this.listaCultivosSecundarios
      }
    });

    dialogRef.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        // Recargar los cultivos secundarios asignados si se asignó uno nuevo
        this.loading = true;
        try {
          const cultivos = await firstValueFrom(this._tecnicosService.PRONAT_GetTecnicoCultivosSecundarios(usuario.iCveTecnico));
          this.listaCultivosSecundarios = cultivos.value || [];

      
        } catch (error) {
          this._utilidadService.mostrarAlerta('Error al actualizar la lista de cultivos secundarios', 'error');
        } finally {
          this.loading = false;
        }
      }
    });
  }

  // Métodos para eliminar
  eliminarDomicilioSecundario(domicilio: any) {
    Swal.fire({
      title: 'Eliminar domicilio secundario',
      text: '¿Está seguro que desea eliminar este domicilio secundario?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        this.loading = true;
        try {
          let registro = {
            iCveRegistro: domicilio.iCveRegistro,
            iCveUsuarioUltimaActualizacion: this._utilidadService.obtenerSesionUsuarioStorage().iCveUsuario
          };
          await firstValueFrom(this._tecnicosService.PRONAT_DeleteTecnicoEntidadMunicipioSecundario(registro));
          await Swal.fire('Eliminado', 'Domicilio secundario eliminado correctamente', 'success');
          // Recargar la lista correctamente
          const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
          const domicilios = await firstValueFrom(this._tecnicosService.PRONAT_GetTecnicoEntidadesMunicipiosSecundarios(usuario.iCveTecnico));
          this.listaDomiciliosSecundarios = domicilios.value || [];
        } catch (error) {
          await Swal.fire('Error', 'Error al eliminar el domicilio secundario', 'error');
        } finally {
          this.loading = false;
          this.inicializarFormulario(); // Opcional, igual que en cultivos
        }
      }
    });
  }

  eliminarCultivoSecundario(cultivo: any) {
    Swal.fire({
      title: 'Eliminar cultivo secundario',
      text: '¿Está seguro que desea eliminar este cultivo secundario?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        this.loading = true;
        try {
          let registro: PRONATTecnicoCultivoSecundarioDTO = {
            iCveRegistro: cultivo.iCveRegistro,
            iCveUsuarioUltimaActualizacion: this._utilidadService.obtenerSesionUsuarioStorage().iCveUsuario
          };
          await firstValueFrom(this._tecnicosService.PRONAT_DeleteTecnicoCultivoSecundario(registro));
          // Confirmación de éxito en Swal
          await Swal.fire('Eliminado', 'Cultivo secundario eliminado correctamente', 'success');
          // Recargar la lista correctamente
          const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
          const cultivos = await firstValueFrom(this._tecnicosService.PRONAT_GetTecnicoCultivosSecundarios(usuario.iCveTecnico));
          this.listaCultivosSecundarios = cultivos.value || [];
        } catch (error) {
          await Swal.fire('Error', 'Error al eliminar el cultivo secundario', 'error');
        } finally {
          this.loading = false;
          this.inicializarFormulario(); // Opcional
        }
      }
    });
  }
}