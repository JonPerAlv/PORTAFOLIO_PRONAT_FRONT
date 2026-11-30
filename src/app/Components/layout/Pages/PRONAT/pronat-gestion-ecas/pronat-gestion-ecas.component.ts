import { Component, OnInit, AfterViewInit, ViewChild, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { saveAs } from 'file-saver';
import { lastValueFrom, firstValueFrom, Subject, Subscription, takeUntil } from 'rxjs';
import { DatosECADTO } from 'src/app/Interfaces/datos-ecadto';
import { PRONATECADTO } from 'src/app/Interfaces/pronat-eca-dto';
import { VDatosECADTO } from 'src/app/Interfaces/v-datos-eca-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { PRONATService } from 'src/app/Services/pronat.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { ModalECAComponent } from '../Modales/modal-eca/modal-eca.component';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { AnalyticsService } from 'src/app/Services/analytics.service';

@Component({
    selector: 'app-pronat-gestion-ecas',
    templateUrl: './pronat-gestion-ecas.component.html',
    styleUrls: ['./pronat-gestion-ecas.component.css'],
    standalone: false
})
export class PRONATGestionECASComponent implements OnInit, AfterViewInit, OnDestroy {
  loading = false;
  listaECAs: VDatosECADTO[] = [];

  // Filtros
  filtros = {
    busquedaGeneral: '',
    estatus: '',
    entidad: '',
    municipio: '',
    nombre: '',
    clave: ''
  };

  // Listas para los select de filtros
  entidadesUnicas: string[] = [];
  municipiosUnicos: string[] = [];

  // Estado de la UI de filtros
  filtrosExpanded = true;
  filtrosActivos = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  displayedColumns: string[] = ['cCveECA_SADER', 'cNombreECA', 'cDescEntidadFederativa', 'cDescMunicipio', 'fLatitud', 'fLongitud', 'estatus', 'dFechaUltimaActualizacion', 'acciones'];
  dataSource = new MatTableDataSource<VDatosECADTO>();

  private destroy$ = new Subject<void>();
  private sessionSubscription: Subscription;

  constructor(
    private _pronatService: PRONATService,
    private _ecasService: ECASService,
    private _productoresService: ProductoresService,
    private _tecnicosService: TecnicosService,
    private _utilidadService: UtilidadService,
    private dialog: MatDialog,
    private router: Router,
    private analytics: AnalyticsService
  ) {
    this.sessionSubscription = this._utilidadService.getNotificationObservable()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onSessionChange();
      });
  }

  async ngOnInit() {
    const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    this.cargarECAs();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.sessionSubscription) {
      this.sessionSubscription.unsubscribe();
    }
  }

  private onSessionChange(): void {
    // Limpiar datos cuando se cierra sesión
    this.listaECAs = [];
    this.dataSource.data = [];
    this.entidadesUnicas = [];
    this.municipiosUnicos = [];
    this.filtros = {
      busquedaGeneral: '',
      estatus: '',
      entidad: '',
      municipio: '',
      nombre: '',
      clave: ''
    };
    
    // Recargar datos del nuevo usuario si existe
    const nuevoUsuario = this._utilidadService.obtenerSesionUsuarioStorage();
    if (nuevoUsuario) {
      this.cargarECAs();
    }
  }

  async cargarECAs(): Promise<void> {
    this.loading = true;
    try {
      let usuario = this._utilidadService.obtenerSesionUsuarioStorage();

if(usuario.iCveTecnico == null )
  usuario.iCveTecnico=-1;
      const response = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(usuario.iCveTecnico));
      
      
      console.log('Response from Leer_Lista_PRONAT_ECASxTECNICO:', response);
      this.listaECAs = response?.status && Array.isArray(response.value) ? response.value : [];




      if (usuario.iCveRol === 1) {
        this.listaECAs = this.listaECAs.filter(eca => eca.iCveEntidadFederativa === usuario.iCveEntidadFederativa
           && eca.bActivo
        ); // Filtrar solo activos

      }
      else {

      }
      this.dataSource.data = this.listaECAs;

      // Generar listas únicas para los filtros
      this.generarListasFiltros();


    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar ECAs', 'error');
      console.error('Error loading ECAs:', error);
    } finally {
      this.loading = false;
    }
  }

  aplicarFiltro(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filtros.busquedaGeneral = filterValue;
    this.aplicarFiltros();
  }

  generarListasFiltros(): void {
    // Extraer entidades únicas (limpiando espacios)
    this.entidadesUnicas = [...new Set(this.listaECAs.map(eca => eca.cDescEntidadFederativa?.trim()))]
      .filter(entidad => entidad && entidad.length > 0)
      .sort();

    // Extraer municipios únicos (limpiando espacios)
    this.municipiosUnicos = [...new Set(this.listaECAs.map(eca => eca.cDescMunicipio?.trim()))]
      .filter(municipio => municipio && municipio.length > 0)
      .sort();
  }

  aplicarFiltros(): void {
    let datosFiltrados = this.listaECAs;

    // Contar filtros activos
    this.contarFiltrosActivos();

    // Filtro de búsqueda general
    if (this.filtros.busquedaGeneral) {
      const busqueda = this.filtros.busquedaGeneral.toLowerCase();
      datosFiltrados = datosFiltrados.filter(eca =>
        eca.cCveECA_SADER?.toLowerCase().includes(busqueda) ||
        eca.cNombreECA?.toLowerCase().includes(busqueda) ||
        eca.cDescEntidadFederativa?.toLowerCase().includes(busqueda) ||
        eca.cDescMunicipio?.toLowerCase().includes(busqueda)
      );
    }

    // Filtro por estatus
    if (this.filtros.estatus) {
      const estatusNumerico = this.filtros.estatus === 'activo' ? 1 : 2;
      datosFiltrados = datosFiltrados.filter(eca => eca.iCveEstatusOperacion === estatusNumerico);
    }

    // Filtro por entidad
    if (this.filtros.entidad) {
      datosFiltrados = datosFiltrados.filter(eca => eca.cDescEntidadFederativa?.trim() === this.filtros.entidad.trim());
    }

    // Filtro por municipio
    if (this.filtros.municipio) {
      datosFiltrados = datosFiltrados.filter(eca => {
        const municipioECA = eca.cDescMunicipio?.trim();
        const municipioFiltro = this.filtros.municipio.trim();
        return municipioECA === municipioFiltro;
      });
    }

    // Filtro por nombre
    if (this.filtros.nombre) {
      const nombre = this.filtros.nombre.toLowerCase();
      datosFiltrados = datosFiltrados.filter(eca => 
        eca.cNombreECA?.toLowerCase().includes(nombre)
      );
    }

    // Filtro por clave
    if (this.filtros.clave) {
      const clave = this.filtros.clave.toLowerCase();
      datosFiltrados = datosFiltrados.filter(eca => 
        eca.cCveECA_SADER?.toLowerCase().includes(clave)
      );
    }

    this.dataSource.data = datosFiltrados;
  }

  contarFiltrosActivos(): void {
    this.filtrosActivos = 0;
    if (this.filtros.busquedaGeneral) this.filtrosActivos++;
    if (this.filtros.estatus) this.filtrosActivos++;
    if (this.filtros.entidad) this.filtrosActivos++;
    if (this.filtros.municipio) this.filtrosActivos++;
    if (this.filtros.nombre) this.filtrosActivos++;
    if (this.filtros.clave) this.filtrosActivos++;
  }

  toggleFiltros(): void {
    this.filtrosExpanded = !this.filtrosExpanded;
  }

  limpiarFiltroIndividual(filtro: string): void {
    switch (filtro) {
      case 'busquedaGeneral':
        this.filtros.busquedaGeneral = '';
        break;
      case 'estatus':
        this.filtros.estatus = '';
        break;
      case 'entidad':
        this.filtros.entidad = '';
        break;
      case 'municipio':
        this.filtros.municipio = '';
        break;
      case 'nombre':
        this.filtros.nombre = '';
        break;
      case 'clave':
        this.filtros.clave = '';
        break;
    }
    this.aplicarFiltros();
  }

  limpiarFiltros(): void {
    this.filtros = {
      busquedaGeneral: '',
      estatus: '',
      entidad: '',
      municipio: '',
      nombre: '',
      clave: ''
    };
    this.filtrosActivos = 0;
    this.dataSource.data = this.listaECAs;
  }

  nuevaECA() {
    this.dialog.open(ModalECAComponent, {
      disableClose: true,
      width: '95%',
      data: { eca: null }
    }).afterClosed().subscribe(result => {
      this.cargarECAs();
    });
  }

  editarECA(eca: VDatosECADTO) {
    this.dialog.open(ModalECAComponent, {
      disableClose: true,
      width: '95%',
      data: { eca }
    }).afterClosed().subscribe(result => {
      this.cargarECAs();
    });
  }

  async eliminarECA(eca: VDatosECADTO) {
    // Preguntar qué hacer con los productores asignados a esta ECA
    const decision = await Swal.fire({
      title: '¿Qué se debe hacer con los productores de esta ECA?',
      html: `<strong>${eca.cCveECA_SADER}</strong> - ${eca.cNombreECA}`,
      icon: 'question',
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'Dar de baja (Ir al padrón)',
      denyButtonText: 'Reasignar productores a otra ECA',
      cancelButtonText: 'Cancelar'
    });

    if (decision.isDismissed) return;

    // Si elige dar de baja, sólo redirigimos al padrón para que el operador realice las bajas
    if (decision.isConfirmed) {
      this.router.navigate(['/pages/PRONAT_TEC_ListaProd']);
      return;
    }

    // Si eligió reasignar: obtener productores de la ECA y pedir ECA destino
    if (decision.isDenied) {
      try {
        this.loading = true;
        const productoresResp: any = await lastValueFrom(this._productoresService.PRONAT_LeerProductoresXECA(eca.iCveECA || 0));
        const productores = (productoresResp?.value || []);

        if (!productores || productores.length === 0) {
          Swal.fire('Info', 'No hay productores asignados a esta ECA. Procediendo a deshabilitar.', 'info');
          // Si no hay productores, proceder a eliminar la ECA
          await this.ejecutarEliminarECA(eca);
          return;
        }

        // Obtener ECAs disponibles del listado actual (mismo técnico) excluyendo la actual
        const ecasDisponibles = this.listaECAs.filter(x => x.iCveECA !== eca.iCveECA && x.bActivo);
        if (!ecasDisponibles || ecasDisponibles.length === 0) {
          Swal.fire('Atención', 'No hay otras ECAs activas para reasignar. Debe dar de baja o crear otra ECA primero.', 'warning');
          return;
        }

        // Mostrar selección de ECA destino (selección única)
        const { value: seleccion } = await Swal.fire({
          title: `Selecciona ECA destino para reasignar ${productores.length} productores`,
          html: `
            <div style="max-height:300px;overflow:auto;text-align:left;">
              ${ecasDisponibles.map((d, i) => `
                <div style="margin:6px 0;">
                  <input type="radio" name="ecaSelect" id="eca${i}" value="${i}">
                  <label for="eca${i}">${d.cCveECA_SADER} - ${d.cNombreECA}</label>
                </div>
              `).join('')}
            </div>
          `,
          preConfirm: () => {
            const selectedIndex = (Array.from(document.getElementsByName('ecaSelect')) as HTMLInputElement[]).findIndex(r => r.checked);
            if (selectedIndex === -1) {
              Swal.showValidationMessage('Debe seleccionar una ECA destino');
              return null;
            }
            return ecasDisponibles[selectedIndex];
          },
          showCancelButton: true,
          confirmButtonText: 'Reasignar',
          cancelButtonText: 'Cancelar'
        });

        if (!seleccion) return;

        // Ejecutar reasignación: por cada productor, eliminar relación con la ECA actual y agregar relación con la ECA destino
        const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
        Swal.fire({ title: 'Procesando reasignación', html: 'Por favor espere...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        const errores: any[] = [];
        for (const prod of productores) {
          try {
            const eliminarEcaPayload: any = { iCveProductor: prod.iCveProductor, iCveECA: eca.iCveECA, iCveUsuarioUltimaActualizacion: usuario.iCveUsuario };
            await lastValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarEcaPayload));

            const relacion: any = {
              iCveProductor: prod.iCveProductor,
              iCveECA: seleccion.iCveECA,
              iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
              iCveEstatusOperacion: 9
            };
            await lastValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacion));
          } catch (err: any) {
            errores.push({ prod, err });
            console.error('Error reasignando productor', prod, err);
          }
        }

        Swal.close();
        if (errores.length === 0) {
          this._utilidadService.mostrarAlerta('Reasignación completada', 'success');
        } else {
          this._utilidadService.mostrarAlerta(`Reasignación completada con ${errores.length} errores`, 'warning');
        }

        // Finalmente, deshabilitar la ECA
        await this.ejecutarEliminarECA(eca);
      } catch (error) {
        console.error('Error en reasignación de productores:', error);
        Swal.fire('Error', (error?.error?.msg) || (error?.message) || 'Ocurrió un error durante la reasignación', 'error');
      } finally {
        this.loading = false;
      }
    }
  }

  private async ejecutarEliminarECA(eca: VDatosECADTO) {
    try {
      this.loading = true;
      const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const item: PRONATECADTO = {
        iCveECA: eca.iCveECA,
        iCveUsuarioUltimaActualizacion: usuario.iCveUsuario
      };
      const response = await firstValueFrom(this._ecasService.PRONAT_EliminarECA(item));
      if (response.value) {
        this._utilidadService.mostrarAlerta('ECA eliminada correctamente:' + response.msg, 'success');
        this.cargarECAs();
      } else {
        this._utilidadService.mostrarAlerta('No se pudo eliminar la ECA:' + response.msg, 'error');
      }
    } catch (error: any) {
      this._utilidadService.mostrarAlerta('Error al eliminar la ECA:' + error?.msg, 'error');
    } finally {
      this.loading = false;
    }
  }

  exportarCSV(): void {
    const encabezados = [
      'Cve. ECA', 'Estado', 'Municipio',
      'Nombre ECA', 'Estatus', 'Fecha de Actualización'
    ];

    const filas = this.dataSource.filteredData.map((eca) => [
      eca.cCveECA_SADER,
      eca.cDescEntidadFederativa,
      eca.cDescMunicipio,
      eca.cNombreECA,
      eca.iCveEstatusOperacion === 1 ? 'Activo' : 'Inactivo',
      eca.dFechaUltimaActualizacion
        ? new Date(eca.dFechaUltimaActualizacion).toLocaleDateString('es-MX')
        : ''
    ]);

    const contenido = [encabezados, ...filas]
      .map((fila) =>
        fila.map((valor) => `"${(valor ?? '').toString().replace(/"/g, '""')}"`).join(',')
      )
      .join('\r\n');

    // Agrega BOM para que Excel lo interprete bien
    const blob = new Blob(['\ufeff' + contenido], { type: 'text/csv;charset=utf-8;' });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ECAs.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

}
