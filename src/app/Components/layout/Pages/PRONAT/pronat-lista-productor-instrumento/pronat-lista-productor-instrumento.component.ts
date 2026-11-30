import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { MAT_DATE_FORMATS } from "@angular/material/core";
import { MatDialog } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatGridListModule } from "@angular/material/grid-list";
import { MatInputModule } from "@angular/material/input";
import { MatPaginatorModule, MatPaginator } from "@angular/material/paginator";
import { MatSortModule, MatSort } from "@angular/material/sort";
import { MatTableModule, MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { CatMunicipioDTO } from "src/app/Interfaces/cat-municipio-dto";
import { PRONATLeerProductoresXTecnicoXAsignacionDTO } from "src/app/Interfaces/pronat-leer-productores-xtecnico-xasignacion-dto";
import { MY_DATE_FORMATS } from "src/app/Reutilizable/date-format";
import { UtilidadService } from "src/app/Reutilizable/utilidad.service";
import { AnalyticsService } from "src/app/Services/analytics.service";
import { MIGService } from "src/app/Services/mig.service";
import { TecnicosService } from "src/app/Services/tecnicos.service";
import { ProductoresService } from "src/app/Services/productores.service";
import { UnidadesService } from "src/app/Services/unidades.service";
import Swal from "sweetalert2";

@Component({
    selector: 'app-pronat-lista-productor-instrumento',
    templateUrl: './pronat-lista-productor-instrumento.component.html',
    styleUrls: ['./pronat-lista-productor-instrumento.component.css'],
    providers: [
        MatFormFieldModule,
        MatInputModule,
        MatTableModule,
        MatSortModule,
        MatPaginatorModule,
        MatGridListModule,
        { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    ],
    standalone: false
})
export class PRONATListaProductorInstrumentoComponent implements OnInit, AfterViewInit {
  formularioBusqueda: FormGroup;
  MidataSource: MatTableDataSource<PRONATLeerProductoresXTecnicoXAsignacionDTO>;

  displayedColumns: string[] = [
    'iCveProductor',
    'cCURP',
    'cPrimerApellido',
    'cSegundoApellido',
    'cNombre',
    'ubicacion',
    'cAsignadoEnCiclo',
    'actions'
  ];

  listaProductores: PRONATLeerProductoresXTecnicoXAsignacionDTO[] = [];
  lista_CatEntidadFederativa: any[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];
  fechaActual: Date = new Date();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  bisLoading = false;


  constructor(
    private fb: FormBuilder,
    private _unidadesService: UnidadesService,
    private _utilidadService: UtilidadService,
    private _tecnicosService: TecnicosService,
    private _productoresService: ProductoresService,
    private router: Router,
    private analytics: AnalyticsService
  ) {
    this.formularioBusqueda = this.fb.group({
      iCveEntidadFederativa: [''],
      iCveMunicipio: [''],
      cPrimerApellido: [''],
      cSegundoApellido: [''],
      cNombre: [''],
      cCURP: ['', [Validators.maxLength(18)]]
    });

    this.MidataSource = new MatTableDataSource();
    this.fechaActual = new Date();
    this.bisLoading = true;

  }

 async ngOnInit() {
        const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    await this.loadData().then(() => {
      this.bisLoading = false;
    });
    this.setupFormListeners();
  }

  async loadData() {
    this.bisLoading = true;
    try {
      await Promise.all([
        this.cargarEntidadesFederativas(),
        this.cargarListaProductores()
      ]);
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar la información', 'error');
      console.error('Error loading data:', error);
    } finally {
      this.bisLoading = false;
    }
  }

  ngAfterViewInit() {
    this.MidataSource.paginator = this.paginator;
    this.MidataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.MidataSource.filter = filterValue.trim().toLowerCase();

    if (this.MidataSource.paginator) {
      this.MidataSource.paginator.firstPage();
    }
  }


  private setupFormListeners(): void {
    this.formularioBusqueda.get('iCveEntidadFederativa')?.valueChanges.subscribe(() => {
      this.cargarMunicipiosPorEstado();
    });
  }

  async cargarEntidadesFederativas() {
    try {
      const entidades = await lastValueFrom(this._unidadesService.Leer_CatEntidadFederativa());
      this.lista_CatEntidadFederativa = entidades.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar entidades federativas', 'error');
      console.error('Error loading states:', error);
    }
  }

  async cargarMunicipiosPorEstado() {
    const estadoId = this.formularioBusqueda.get('iCveEntidadFederativa')?.value;
    if (!estadoId) {
      this.lista_CatMunicipioFiltrados = [];
      return;
    }

    this.bisLoading = true;
    this.formularioBusqueda.get('iCveMunicipio')?.reset();

    try {
      const municipios = await lastValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
      this.lista_CatMunicipioFiltrados = municipios.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.bisLoading = false;
    }
  }

  async cargarListaProductores() {
    this.bisLoading = true;
    try {
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      if (!usuario) {
        throw new Error('No se pudo obtener la información del usuario');
      }

      const filtro: PRONATLeerProductoresXTecnicoXAsignacionDTO = {
        iCveTecnico: usuario.iCveTecnico,
        iCveCicloAsignacion: undefined,
        iCveEntidadFederativa: this.formularioBusqueda.value.iCveEntidadFederativa ?
          Number(this.formularioBusqueda.value.iCveEntidadFederativa) : undefined,
        iCveMunicipio: this.formularioBusqueda.value.iCveMunicipio ?
          Number(this.formularioBusqueda.value.iCveMunicipio) : undefined,
        cPrimerApellido: this.formularioBusqueda.value.cPrimerApellido,
        cSegundoApellido: this.formularioBusqueda.value.cSegundoApellido,
        cNombre: this.formularioBusqueda.value.cNombre,
        cCURP: this.formularioBusqueda.value.cCURP
      };

      await this._tecnicosService.PRONAT_LeerProductoresXTecnicoXAsignacion(filtro).subscribe({
        next: (data) => {
          if (data.status) {
            if (!data.value) {
              // Manejar caso en que no se encuentren datos
            } else {
              // Asignar los datos obtenidos a MidataSource
              this.MidataSource = new MatTableDataSource<PRONATLeerProductoresXTecnicoXAsignacionDTO>(
                data.value
              );
              this.MidataSource.paginator = this.paginator;
              this.MidataSource.sort = this.sort;
            }
          }
        },
        complete: () => {},
        error: (error) => {
          console.error('Ocurrió un error:', error);
        },
      });
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar la lista de productores', 'error');
      console.error('Error al cargar la lista de productores:', error);
    } finally {
      this.bisLoading = false;
    }
  }

  async obtenerListado() {
    this.bisLoading = true;
    try {
      await this.cargarListaProductores();
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al obtener el listado', 'error');
      console.error('Error getting list:', error);
    } finally {
      this.bisLoading = false;
    }
  }


  async limpiarFormulario() {
    this.formularioBusqueda.reset();
    this.lista_CatMunicipioFiltrados = [];
    await this.cargarListaProductores();
  }

  async openAssignmentDialog(row: PRONATLeerProductoresXTecnicoXAsignacionDTO) {


    debugger
    debugger;
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();

    console.log('Usuario en sesión:', usuario);
    debugger; // Abra DevTools (F12) antes de ejecutar para que se detenga
    if (!usuario?.iCveUsuario) {
      await Swal.fire({
        title: 'Sesión inválida',
        text: 'No se encontró el usuario en sesión. Vuelva a iniciar sesión.',
        icon: 'error',
        confirmButtonText: 'Aceptar'
      });
      return;
    }

    // Construir payload explícito (evita perder el campo en el body)
    const payload = {
      ...row,
      iCveUsuarioRegistro: usuario.iCveUsuario
    };

    console.log('Asignación payload:', payload);
    debugger; // Abra DevTools (F12) antes de ejecutar para que se detenga

    // Verificar si ya está asignado (por si acaso)
    if (row.cAsignadoEnCiclo === 'Si') {
      await Swal.fire({
        title: 'Productor ya asignado',
        text: 'Este productor ya está asignado a captura de instrumento.',
        icon: 'warning',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Confirmar asignación',
      html: `¿Está seguro que desea asignar al productor:<br><b>${row.cNombreCompleto} : ${row.cCURP}</b>?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4caf50',
      cancelButtonColor: '#f44336',
      confirmButtonText: 'Sí, asignar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        try {
          const response = await firstValueFrom(
            this._productoresService.PRONAT_AsignarProductorInstrumento(payload)
          );
          if (!response.value) throw new Error(response.msg || 'Error en la asignación');
          return response;
        } catch (error: any) {
          Swal.showValidationMessage(`Error: ${error.message || 'No se pudo completar la asignación'}`);
          return false;
        }
      },
      allowOutsideClick: () => !Swal.isLoading()
    });

    if (result.isConfirmed) {
      row.cAsignadoEnCiclo = 'Si';
      await Swal.fire({
        title: '¡Asignación exitosa!',
        text: `El productor ${row.cNombreCompleto} ha sido asignado correctamente.`,
        icon: 'success',
        confirmButtonText: 'Aceptar'
      });
      this.cargarListaProductores();
    }
  }
  

  async removeAssignment(row: PRONATLeerProductoresXTecnicoXAsignacionDTO): Promise<void> {
    // Verificar si ya está asignado
    if (row.cAsignadoEnCiclo === 'No') {
      await Swal.fire({
        title: 'Productor NO asignado',
        text: 'Este productor debe estar asignado para poder realizar esta acción.',
        icon: 'warning',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido',
      });
      return;
    }
  
    // Mostrar diálogo de confirmación
    const result = await Swal.fire({
      title: 'Confirmar eliminación',
      html: `¿Está seguro que desea quitar la asignación al productor:<br><b>${row.cNombreCompleto} : ${row.cCURP}</b>?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4caf50',
      cancelButtonColor: '#f44336',
      confirmButtonText: 'Sí, quitar asignación',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        try {
          // Llamar al servicio para quitar la asignación
          const response = await firstValueFrom(this._productoresService.PRONAT_QuitarAsignacionProductorInstrumento(row));
  
          if (!response.value) {
            throw new Error(response.msg || 'Error en la eliminación de asignación');
          }
  
          return response;
        } catch (error) {
          Swal.showValidationMessage(
            `Error: ${error.msg || 'No se pudo completar la eliminación de la asignación'}`
          );
          return false;
        }
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });
  
    // Procesar resultado
    if (result.isConfirmed) {
      // Actualizar UI
      row.cAsignadoEnCiclo = 'No';
  
      // Mostrar notificación de éxito
      await Swal.fire({
        title: '¡Eliminación exitosa!',
        text: `El productor ${row.cNombre} ha sido desasignado correctamente.`,
        icon: 'success',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Aceptar',
      });
  
      // Actualizar la lista de productores
      this.refreshData();
    }
  }
  



  refreshData(): void {
    this.cargarListaProductores();
  }

  soloLetrasNumeros(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    if (!(charCode >= 48 && charCode <= 57) && // numeric (0-9)
      !(charCode >= 65 && charCode <= 90) && // uppercase A-Z
      !(charCode >= 97 && charCode <= 122)) { // lowercase a-z
      event.preventDefault();
    }
  }

  resetearFiltros() {
    this.formularioBusqueda.reset({
      iCveEntidadFederativa: '',
      iCveMunicipio: '',
      cNombre: '',
      cPrimerApellido: '',
      cSegundoApellido: '',
      cCURP: ''
    });
    this.lista_CatMunicipioFiltrados = [];
    this.MidataSource.paginator = this.paginator;
    this.MidataSource.sort = this.sort;
    this.obtenerListado();
  }
}