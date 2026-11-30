import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { lastValueFrom } from 'rxjs';
import { CatMunicipioDTO } from 'src/app/Interfaces/cat-municipio-dto';
import Swal from 'sweetalert2';
import { PRONATLeerProductoresXTecnicoXAsignacionDTO } from 'src/app/Interfaces/pronat-leer-productores-xtecnico-xasignacion-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { ProductorService } from 'src/app/Services/productor.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { AnalyticsService } from 'src/app/Services/analytics.service';

@Component({
    selector: 'app-pronat-tec-lista-prod',
    templateUrl: './pronat-tec-lista-prod.component.html',
    styleUrls: ['./pronat-tec-lista-prod.component.css'],
    standalone: false
})
export class PRONATTECListaProdComponent implements OnInit, AfterViewInit {
  formularioBusqueda: FormGroup;
  dataSource = new MatTableDataSource<PRONATLeerProductoresXTecnicoXAsignacionDTO>();
  displayedColumns: string[] = [
    'iCveProductor',
    'cCURP',
    'cPrimerApellido',
    'cSegundoApellido',
    'cNombre',
    'ubicacion',
    'actions'
  ];

  lista_CatEntidadFederativa: any[] = [];
  lista_CatMunicipioFiltrados: CatMunicipioDTO[] = [];
  loading = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private _unidadesService: UnidadesService,
    private _utilidadService: UtilidadService,
    private _tecnicosService: TecnicosService,
    private router: Router,
    private analytics: AnalyticsService,
    private _productorService: ProductorService,
    private _productoresService: ProductoresService
  ) {
    this.formularioBusqueda = this.fb.group({
      iCveEntidadFederativa: [''],
      iCveMunicipio: [''],
      cNombre: [''],
      cPrimerApellido: [''],
      cSegundoApellido: [''],
      cCURP: ['', [Validators.maxLength(18)]]
    });
  }

  async darBajaProductor(iCveProductor: number, row?: any): Promise<void> {
    const apellidos = [row?.cPrimerApellido, row?.cSegundoApellido].filter(Boolean).join(' ');
    const nombre = row?.cNombre || '';
    const curp = row?.cCURP ? ` (${row.cCURP})` : '';
    const name = (apellidos || nombre) ? `${apellidos ? apellidos + ', ' : ''}${nombre}${curp}` : iCveProductor;

    const estatus = row?.iCveEstatusOperacion ?? null;
    if (estatus != null && estatus !== 9) {
      Swal.fire('Info', 'Sólo se puede dar de baja a productores con estatus activo.', 'info');
      return;
    }

    const res = await Swal.fire({
      title: 'Confirmar baja',
      text: `Se dará de baja al productor ${name} y se deshabilitará su relación con el técnico y con las ECA asignadas. ¿Continuar?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, dar de baja',
      cancelButtonText: 'Cancelar'
    });

    if (!res.isConfirmed) return;

    this.loading = true;
    try {
      const dataCadena = localStorage.getItem('usuario');
      const usuario = dataCadena ? JSON.parse(dataCadena) : null;
      const payload: any = {
        iCveProductor,
        iCveEstatusOperacion: 6,
        iCveUsuarioUltimaActualizacion: usuario?.iCveUsuario || 1,
        cNombre: row?.cNombre || ''
      };

      const resp = await firstValueFrom(this._productorService.PRONAT_PRODUCTOR_CambioEstatus(payload));
      if (resp && resp.status) {
        // Además de cambiar el estatus, limpiar relaciones con técnico y ECA
        try {
          const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
          const desasignPayload: any = { iCveProductor, iCveTecnico: usuario?.iCveTecnico, iCveUsuarioUltimaActualizacion: payload.iCveUsuarioUltimaActualizacion };
          await firstValueFrom(this._productoresService.PRONAT_DesasignarProductorATecnico(desasignPayload));
        } catch (e) {
          console.warn('No se pudo desasignar productor del técnico:', e);
        }

        try {
          // Obtener las ECAs asignadas al productor y desactivarlas una por una
          const ecasResp: any = await firstValueFrom(this._productoresService.Leer_Lista_PRONAT_ECASxPRODUCTOR(iCveProductor));
          if (ecasResp && Array.isArray(ecasResp.value)) {
            for (const eca of ecasResp.value) {
              try {
                const eliminarEcaPayload: any = { iCveProductor, iCveECA: eca.iCveECA, iCveUsuarioUltimaActualizacion: payload.iCveUsuarioUltimaActualizacion };
                await firstValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarEcaPayload));
              } catch (innerErr) {
                console.warn('No se pudo eliminar relación ECA->Productor para ECA', eca?.iCveECA, innerErr);
              }
            }
          }
        } catch (e) {
          console.warn('Error al obtener ECAs del productor:', e);
        }

        Swal.fire('Baja realizada', resp.msg || 'Productor dado de baja correctamente', 'success');
        await this.cargarECAs();
      } else {
        Swal.fire('Error', resp?.msg || 'No se pudo dar de baja al productor', 'error');
      }
    } catch (err: any) {
      Swal.fire('Error', 'Error al dar de baja: ' + (err?.message || err), 'error');
    } finally {
      this.loading = false;
    }
  }

  async ngOnInit() {
    const rutaActual = this.router.url;
    this.analytics.trackPageView(rutaActual, 'Acceso');
    await this.cargarEntidadesFederativas();
    await this.cargarECAs();
    this.setupFormListeners();

    let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    if(usuario.iCveRol === 1) {
      this.lista_CatEntidadFederativa = this.lista_CatEntidadFederativa.filter(entidad => entidad.iCveEntidadFederativa === usuario.iCveEntidadFederativa);
      this.formularioBusqueda.get('iCveEntidadFederativa')?.setValue(usuario.iCveEntidadFederativa);
      this.cargarMunicipiosPorEstado();
    }
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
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
    this.loading = true;
    this.formularioBusqueda.get('iCveMunicipio')?.reset();
    try {
      const municipios = await lastValueFrom(this._unidadesService.Leer_CatMunicipios(estadoId));
      this.lista_CatMunicipioFiltrados = municipios.value || [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar municipios', 'error');
      console.error('Error loading municipalities:', error);
    } finally {
      this.loading = false;
    }
  }

  async cargarECAs() {
    this.loading = true;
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

      const response = await lastValueFrom(this._tecnicosService.PRONAT_LeerProductoresXTecnicoXAsignacion(filtro));
      this.dataSource.data = response?.status && Array.isArray(response.value) ? response.value : [];
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar ECAs', 'error');
      console.error('Error loading ECAs:', error);
    } finally {
      this.loading = false;
    }
  }

  limpiarFormulario() {
    this.formularioBusqueda.reset();
    this.lista_CatMunicipioFiltrados = [];
    this.cargarECAs();
  }

  soloLetrasNumeros(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    if (
      !(charCode >= 48 && charCode <= 57) && // 0-9
      !(charCode >= 65 && charCode <= 90) && // A-Z
      !(charCode >= 97 && charCode <= 122)   // a-z
    ) {
      event.preventDefault();
    }
  }

  viewProductorDetails(iCveProductor: number) {
    this.router.navigate(['pages/PRONAT_DatosProductor'], {
      state: { numero: iCveProductor }
    });
  }

  exportarCSV(): void {
    const headers = [
      'Clave Productor',
      'CURP',
      'Primer Apellido',
      'Segundo Apellido',
      'Nombre',
      'Estado',
      'Municipio'
    ];
    
    const rows = this.dataSource.data.map(row =>
      [
        row.iCveProductor ?? '',
        row.cCURP ?? '',
        row.cPrimerApellido ?? '',
        row.cSegundoApellido ?? '',
        row.cNombre ?? '',
        row.cDescEntidadFederativa ?? '',
        row.cDescMunicipio ?? ''
      ].join(',')
    );

    const csvContent = `${headers.join(',')}\n${rows.join('\n')}`;

    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'productores_por_tecnico.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
