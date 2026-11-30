import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';

@Component({
    selector: 'app-mig-ooad-inicio2',
    templateUrl: './mig-ooad-inicio2.component.html',
    styleUrls: ['./mig-ooad-inicio2.component.css'],
    standalone: false
})
export class MIGOOADInicio2Component implements OnInit, AfterViewInit {
  // Columnas a mostrar en la tabla
  displayedColumns: string[] = [
    'Consultar',
    'cPrimerApellido',
    'cSegundoApellido',
    'cNombre',
    'cCURP',
    'cDescPrograma',
    'cDescEstado',
    'cDescMunicipio',
    'cDescLocalidad'
  ];

  MidataSource: MatTableDataSource<any>;
  formularioBusqueda: FormGroup;
  dFechaActual: Date;

  // Listas para los selectores
  programas: any[] = [];
  estados: any[] = [];
  municipios: any[] = [];
  localidades: any[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private _utilidadServicio: UtilidadService,
    private router: Router
  ) {
    this.inicializarFormulario();
    this.MidataSource = new MatTableDataSource();
    this.dFechaActual = new Date();
  }

  ngOnInit() {
    this.cargarCatalogosIniciales();
    this.obtenerRegistros();
  }

  ngAfterViewInit() {
    this.MidataSource.paginator = this.paginator;
    this.MidataSource.sort = this.sort;
  }

  inicializarFormulario() {
    this.formularioBusqueda = this.fb.group({
      cPrimerApellido: [''],
      cSegundoApellido: [''],
      cNombre: [''],
      cCURP: [''],
      iCvePrograma: [''],
      iCveEstado: [''],
      iCveMunicipio: [''],
      iCveLocalidad: ['']
    });
  }

  async cargarCatalogosIniciales() {
    try {
      // Aquí debes implementar las llamadas a tus servicios para obtener los catálogos
      // Ejemplo:
      // this.programas = await this._servicio.obtenerProgramas().toPromise();
      // this.estados = await this._servicio.obtenerEstados().toPromise();
    } catch (error) {
      this._utilidadServicio.mostrarAlerta('Error al cargar catálogos', 'Error!');
    }
  }

  cargarMunicipios() {
    const idEstado = this.formularioBusqueda.value.iCveEstado;
    if (idEstado) {
      // this._servicio.obtenerMunicipiosPorEstado(idEstado).subscribe({
      //   next: (data) => this.municipios = data,
      //   error: () => this._utilidadServicio.mostrarAlerta('Error al cargar municipios', 'Error!')
      // });
    } else {
      this.municipios = [];
      this.formularioBusqueda.patchValue({ iCveMunicipio: '' });
    }
    this.localidades = [];
    this.formularioBusqueda.patchValue({ iCveLocalidad: '' });
  }

  cargarLocalidades() {
    const idMunicipio = this.formularioBusqueda.value.iCveMunicipio;
    if (idMunicipio) {
      // this._servicio.obtenerLocalidadesPorMunicipio(idMunicipio).subscribe({
      //   next: (data) => this.localidades = data,
      //   error: () => this._utilidadServicio.mostrarAlerta('Error al cargar localidades', 'Error!')
      // });
    } else {
      this.localidades = [];
      this.formularioBusqueda.patchValue({ iCveLocalidad: '' });
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.MidataSource.filter = filterValue.trim().toLowerCase();

    if (this.MidataSource.paginator) {
      this.MidataSource.paginator.firstPage();
    }
  }

  limpiarFormulario(): void {
    this.formularioBusqueda.reset();
    this.MidataSource = new MatTableDataSource<any>();
    this.obtenerRegistros();
    this._utilidadServicio.mostrarAlerta(
      'Parámetros de búsqueda limpiados',
      'OK!'
    );
    this.MidataSource.paginator = this.paginator;
    this.MidataSource.sort = this.sort;
  }

  async obtenerRegistros() {
    const usuario = this._utilidadServicio.obtenerSesionUsuarioStorage();

    let request = {
      iCveUnica: usuario.iCveUnica,
      ...this.formularioBusqueda.value
    };

    // Ejemplo de cómo sería la llamada al servicio:
    // await this._servicio.buscarBeneficiarios(request).subscribe({
    //   next: (data) => {
    //     if (data.status) {
    //       if (!data.value) {
    //         this._utilidadServicio.mostrarAlerta('No se encontraron datos', 'Oops!');
    //       } else {
    //         this.MidataSource.data = data.value;
    //       }
    //     }
    //   },
    //   error: (error) => {
    //     this._utilidadServicio.mostrarAlerta('Error al obtener registros', 'Error!');
    //   }
    // });

    // Datos de ejemplo (eliminar en producción)
    this.MidataSource.data = [
      {
        cPrimerApellido: 'Pérez',
        cSegundoApellido: 'López',
        cNombre: 'Juan',
        cCURP: 'PELJ800101HDFRPN01',
        cDescPrograma: 'Programa Social 1',
        cDescEstado: 'Ciudad de México',
        cDescMunicipio: 'Cuauhtémoc',
        cDescLocalidad: 'Centro'
      },
      // Agrega más datos de ejemplo según necesites
    ];
  }

  agregarRegistro() {
    this.router.navigate(['pages/RegistroBeneficiario']);
  }

  Consultar(item: any) {
    this.router.navigate(['pages/DetalleBeneficiario'], { state: item });
  }
}
