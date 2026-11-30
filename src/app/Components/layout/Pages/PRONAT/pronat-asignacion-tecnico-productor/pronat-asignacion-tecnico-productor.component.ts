
// providers.component.ts
import { Component, OnInit } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductoresService } from 'src/app/Services/productores.service';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';
import { lastValueFrom } from 'rxjs';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { VDatosProductorDTO } from 'src/app/Interfaces/v-datos-productor-dto';
import { PRONATTecnicoProductorDTO } from 'src/app/Interfaces/pronat-tecnico-productor-dto';
import { PRONATECAPRODUCTORDTO } from 'src/app/Interfaces/pronat-eca-productor-dto';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { AnalyticsService } from 'src/app/Services/analytics.service';

@Component({
    selector: 'app-pronat-asignacion-tecnico-productor',
    templateUrl: './pronat-asignacion-tecnico-productor.component.html',
    styleUrl: './pronat-asignacion-tecnico-productor.component.css',
    standalone: false
})
export class PRONATAsignacionTecnicoProductorComponent implements OnInit {
  availableSearchTerm = '';
  assignedSearchTerm = '';
  
  availableProviders: VDatosProductorDTO[] = [];
  assignedProviders: VDatosProductorDTO[] = [];
  selectedAvailable: VDatosProductorDTO[] = [];
  selectedAssigned: VDatosProductorDTO[] = [];
  isLoading = false;
  PermisosEdicion: boolean = false;

  constructor(
    private _productoresService: ProductoresService,
    private _tecnicosService: TecnicosService,
    private _ecasService: ECASService,
    private _UtilidadService: UtilidadService,
    private snackBar: MatSnackBar,
    private _utilidadService: UtilidadService,
    private router: Router,
    private analytics: AnalyticsService
  ) {}

 async ngOnInit() {
        const rutaActual = this.router.url;
    this.analytics.trackPageView(
      rutaActual,  // Ej: '/dashboard/tecnico'
      'Acceso'   // Ej: 'Panel del Técnico'
    );
    this.loadProviders();
        this.PermisosEdicion = this._utilidadService.obtenerPermisoDePagina('PRONAT_DatosProductor').bActualizacion;

  }

  onSearchChange() {
    if (this.availableSearchTerm.trim().length >= 4) {
      this.buscarNoAsignados();
    } else {
      this.availableProviders = [];
    }
  }
  buscarNoAsignados() {
    const termino = this.availableSearchTerm.trim();
    if (!termino) {
      this._UtilidadService.mostrarAlerta('Escribe CURP para buscar','Buscar');
      this.availableProviders = [];
      return;
    }

      // Only proceed if search term has at least 4 characters
  if (termino.length < 4) {
    this.availableProviders = [];
    this._UtilidadService.mostrarAlerta('Para realizar la busqueda debe ingresar minimo 4 caracteres','Buscar');

    return;
  }
  
    const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    const filtro: PRONATTecnicoDTO = {
      iCveTecnico: usuario.iCveTecnico,
      cCURP: termino
    };
  
    this.isLoading = true;
    lastValueFrom(this._productoresService.PRONAT_LeerProductoresNOAsignadosATecnico(filtro))
      .then(res => {
        this.availableProviders = res.value ?? [];
      })
      .catch(error => {
        this.showError('Error al buscar productores no asignados', error);
      })
      .finally(() => {
        this.isLoading = false;
      });
  }
  
  

  async loadProviders() {
    try {
      this.isLoading = true;
  
      const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
  let item :PRONATTecnicoDTO={
    iCveTecnico: usuario.iCveTecnico,
  }

      const [ asignadosRes] = await Promise.all([
        lastValueFrom(this._productoresService.PRONAT_LeerProductoresAsignadosATecnico(item))
      ]);
  
      //console.log('Asignados:', asignadosRes);
      
      this.assignedProviders = asignadosRes.value ?? [];
  
    } catch (error) {
      console.error('Error cargando productores:', error);
      this.showError('Hubo un problema al cargar los productores', error);
    } finally {
      this.isLoading = false;
    }
  }
  
  

  async drop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
        moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
        const itemsToTransfer = this.getSelectedItems(event.previousContainer.id);
        const item = event.previousContainer.data[event.previousIndex];
        
        // Determinar la dirección del movimiento
        const isAssigning = event.container.id === 'assignedList';
        const actionText = isAssigning ? 'agregar' : 'quitar';
        
        // Mostrar confirmación. Si se está quitando, ofrecer reasignar o navegar al padrón para dar de baja
        let result: any;
        if (isAssigning) {
          result = await Swal.fire({
            title: '¿Estás seguro?',
            text: `¿Deseas ${actionText} el productor ${item.cCURP}?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: `Sí, ${actionText}`,
            cancelButtonText: 'Cancelar'
          });
        } else {
          result = await Swal.fire({
            title: '¿Qué deseas hacer?',
            html: `Selecciona una opción para el productor <strong>${item.cCURP}</strong>`,
            icon: 'question',
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: 'Reasignar',
            denyButtonText: 'Dar de baja (Ir al padrón)',
            cancelButtonText: 'Cancelar'
          });

          if (result.isDenied) {
            // Navegar al padrón asignado para dar de baja desde ahí
            this.router.navigate(['/pages/PRONAT_TEC_ListaProd']);
            return;
          }
        }
        
        if (!result.isConfirmed) {
            return;
        }
        
        if (itemsToTransfer.length > 0) {
            this.transferSelectedItems(itemsToTransfer, event.previousContainer, event.container);
        } else {
            this.transferItems([item], event.previousContainer, event.container);
        }
    }
    this.clearSelections();
}

  getSelectedItems(containerId: string): any[] {
    return containerId === 'availableList' 
      ? this.selectedAvailable 
      : this.selectedAssigned;
  }

  transferSelectedItems(items: any[], from: any, to: any) {
    this.transferItems(items, from, to);
  }

 // Modify the transferItems method
 transferItems(items: any[], from: any, to: any) {
  const fromData = [...from.data];
  const toData = [...to.data];
  
  // CASO 1: Asignación múltiple (de disponibles a asignados)
  if (to.id === 'assignedList' && items.length > 1) {
    (async () => {
      try {
        const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
        
        // 1. Obtener ECAs del técnico actual
        const respEcas = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(usuario.iCveTecnico));
        const listaECA = (respEcas?.value || []);
        
        if (listaECA.length === 0) {
          Swal.fire('Sin ECAs', 'El técnico no tiene ECAs disponibles. Debe crear una ECA primero.', 'warning');
          return;
        }

        // 2. Mostrar diálogo para seleccionar ECA
        const { value: ecaSeleccionada } = await Swal.fire({
          title: 'Seleccionar ECA para asignación múltiple',
          html: `
            <p>Se asignarán <strong>${items.length}</strong> productor(es) al técnico y a la ECA seleccionada</p>
            <hr>
            <p style="text-align: left; margin-top: 15px;">Seleccione la ECA:</p>
            <div style="max-height:300px;overflow:auto;text-align:left;margin-top:10px;">
              ${listaECA.map((eca: any, i: number) => `
                <div style="margin-bottom: 8px;">
                  <input type="radio" name="ecaSelect" id="eca${i}" value="${i}">
                  <label for="eca${i}" style="margin-left: 5px;">${eca.cCveECA_SADER} - ${eca.cNombreECA}</label>
                </div>
              `).join('')}
            </div>
          `,
          preConfirm: () => {
            const selectedIndex = (Array.from(document.getElementsByName('ecaSelect')) as HTMLInputElement[]).findIndex(r => r.checked);
            if (selectedIndex === -1) {
              Swal.showValidationMessage('Debe seleccionar una ECA');
              return null;
            }
            return listaECA[selectedIndex];
          },
          showCancelButton: true,
          confirmButtonText: 'Asignar',
          cancelButtonText: 'Cancelar',
          width: '600px'
        });

        if (!ecaSeleccionada) return;

        // 3. Procesar asignación múltiple
        Swal.fire({ 
          title: 'Asignando productores en bloque', 
          html: 'Por favor espere...', 
          allowOutsideClick: false, 
          didOpen: () => Swal.showLoading() 
        });

        let exitos = 0;
        let errores = 0;

        for (const item of items) {
          try {
            // Asignar técnico
            const itemOut: PRONATTecnicoProductorDTO = {
              iCveProductor: item.iCveProductor,
              iCveTecnico: usuario.iCveTecnico,
              bActivo: true,
              iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
            };
            await lastValueFrom(this._productoresService.PRONAT_AsignarProductorATecnico(itemOut));

            // Asignar ECA
            const relacionECA: PRONATECAPRODUCTORDTO = {
              iCveProductor: item.iCveProductor,
              iCveECA: ecaSeleccionada.iCveECA,
              iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
              iCveEstatusOperacion: 9
            };
            await lastValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacionECA));

            // Mover en listas
            const idx = fromData.findIndex(p => p.iCveProductor === item.iCveProductor);
            if (idx > -1) {
              fromData.splice(idx, 1);
            }
            toData.push(item);
            exitos++;
          } catch (err) {
            console.error('Error asignando productor en bloque:', err);
            errores++;
          }
        }

        Swal.close();
        
        if (errores > 0) {
          this._UtilidadService.mostrarAlerta(`Asignación completada con ${exitos} éxito(s) y ${errores} error(es)`, 'warning');
        } else {
          this.showSuccess(`${exitos} productor(es) asignado(s) correctamente a la ECA ${ecaSeleccionada.cCveECA_SADER}`);
        }
        
        this.loadProviders();
        this.buscarNoAsignados();
      } catch (error) {
        console.error('Error en asignación múltiple:', error);
        Swal.fire('Error', (error?.error?.msg) || (error?.message) || 'Error al procesar la asignación múltiple', 'error');
      }
    })();
    // actualizar listas inmediatamente
    from.data = fromData;
    to.data = toData;
    return;
  }
  
  // CASO 2: Migración múltiple (de asignados a otro técnico)
  if (to.id !== 'assignedList' && items.length > 1) {
    (async () => {
      try {
        const { value: curpDestino } = await Swal.fire({
          title: 'Migrar productores (bloque)',
          input: 'text',
          inputPlaceholder: 'CURP del técnico destino',
          showCancelButton: true,
          confirmButtonText: 'Siguiente',
          cancelButtonText: 'Cancelar',
          inputValidator: (value) => {
            if (!value) return 'Debe ingresar la CURP del técnico destino';
            return null;
          }
        });
        if (!curpDestino) return;

        const filtros: any = { cCURP: curpDestino };
        const respTecnicos = await lastValueFrom(this._tecnicosService.PRONAT_Leer_Lista_V_DatosTecnico(filtros));
        const tecnicoDestino = (respTecnicos?.value || [])[0];
        if (!tecnicoDestino) {
          Swal.fire('Error', 'No se encontró técnico con la CURP proporcionada', 'error');
          return;
        }
        // Validar que el técnico destino esté activo (estatus 7)
        if (tecnicoDestino.iCveEstatusOperacion !== 7) {
          Swal.fire('Error', 'El técnico destino no está activo', 'error');
          return;
        }

        const respEcas = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(tecnicoDestino.iCveTecnico));
        const listaECA = (respEcas?.value || []).map((e: any, i: number) => ({ ...e, _index: i }));

        const { value: seleccion } = await Swal.fire({
          title: 'Seleccionar ECA destino',
          html: `
            <div style="max-height:300px;overflow:auto;text-align:left;">
              ${listaECA.map((eca: any, i: number) => `
                <div>
                  <input type="radio" name="ecaSelect" id="eca${i}" value="${i}">
                  <label for="eca${i}">${eca.cCveECA_SADER}</label>
                </div>
              `).join('')}
            </div>
          `,
          preConfirm: () => {
            const selectedIndex = (Array.from(document.getElementsByName('ecaSelect')) as HTMLInputElement[]).findIndex(r => r.checked);
            if (selectedIndex === -1) {
              Swal.showValidationMessage('Debe seleccionar una ECA');
              return null;
            }
            return listaECA[selectedIndex];
          },
          showCancelButton: true,
          confirmButtonText: 'Migrar',
          cancelButtonText: 'Cancelar'
        });
        if (!seleccion) return;

        const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
        Swal.fire({ title: 'Procesando migración en bloque', html: 'Por favor espere...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        for (const item of items) {
          const cambio: any = {
            tecnicoOrigen: { iCveTecnico: usuario.iCveTecnico, cCURP: usuario.cCURP },
            tecnicodestino: { cCURP: curpDestino },
            iCveProductor: item.iCveProductor,
            iCveUsuarioRegistro: usuario.iCveUsuario
          };
          try {
            await lastValueFrom(this._tecnicosService.PRONAT_ReasignarProductores(cambio));
            // desactivar ECAs existentes
            try {
              const ecasActualesResp: any = await lastValueFrom(this._productoresService.Leer_Lista_PRONAT_ECASxPRODUCTOR(item.iCveProductor));
              if (ecasActualesResp && Array.isArray(ecasActualesResp.value)) {
                for (const ecaAct of ecasActualesResp.value) {
                  const eliminarEcaPayload: any = { iCveProductor: item.iCveProductor, iCveECA: ecaAct.iCveECA, iCveUsuarioUltimaActualizacion: usuario.iCveUsuario };
                  await lastValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarEcaPayload));
                }
              }
            } catch (e) {
              console.warn('Error al desactivar ECAs del productor en bloque:', e);
            }

            // asignar ECA seleccionada
            const relacion: any = {
              iCveProductor: item.iCveProductor,
              iCveECA: seleccion.iCveECA,
              iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
              iCveEstatusOperacion: 9
            };
            await lastValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacion));

            // mover en listas
            const idx = fromData.findIndex(p => p.iCveProductor === item.iCveProductor);
            if (idx > -1) {
              fromData.splice(idx, 1);
            }
            toData.push(item);
          } catch (err) {
            console.error('Error migrando productor en bloque:', err);
          }
        }

        Swal.close();
        this.showSuccess('Migración en bloque completada');
        this.loadProviders();
        this.buscarNoAsignados();
      } catch (error) {
        console.error('Error en migración en bloque:', error);
        Swal.fire('Error', (error?.error?.msg) || (error?.message) || 'Error al procesar la migración en bloque', 'error');
      }
    })();
    // actualizar listas inmediatamente
    from.data = fromData;
    to.data = toData;
    return;
  }
  
  items.forEach(item => {
      const index = fromData.findIndex(p => p.iCveProductor === item.iCveProductor);
      if (index > -1) {
          fromData.splice(index, 1);
          toData.push(item);
          
          let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
          let itemOut: PRONATTecnicoProductorDTO = {
              iCveProductor: item.iCveProductor,
              iCveTecnico: usuario.iCveTecnico,
              bActivo: to.id === 'assignedList', // true si es asignación, false si es desasignación
              iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
          };

          if(this.PermisosEdicion===true){
          // Solo llamar al servicio si no estamos en modo arrastre (ya que el drop ya mostró confirmación)
          if (to.id === 'assignedList') {
              // ASIGNACIÓN: Primero seleccionar ECA, luego asignar técnico y ECA
              (async () => {
                try {
                  const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
                  
                  // 1. Obtener ECAs del técnico actual
                  const respEcas = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(usuario.iCveTecnico));
                  const listaECA = (respEcas?.value || []);
                  
                  if (listaECA.length === 0) {
                    Swal.fire('Sin ECAs', 'El técnico no tiene ECAs disponibles. Debe crear una ECA primero.', 'warning');
                    // Revertir el cambio en las listas
                    fromData.push(item);
                    const idxRevert = toData.findIndex(p => p.iCveProductor === item.iCveProductor);
                    if (idxRevert > -1) toData.splice(idxRevert, 1);
                    from.data = fromData;
                    to.data = toData;
                    return;
                  }

                  // 2. Mostrar diálogo para seleccionar ECA
                  const { value: ecaSeleccionada } = await Swal.fire({
                    title: 'Seleccionar ECA',
                    html: `
                      <p>Productor: <strong>${item.cNombre} ${item.cPrimerApellido} ${item.cSegundoApellido || ''}</strong></p>
                      <p>CURP: <strong>${item.cCURP}</strong></p>
                      <hr>
                      <p style="text-align: left; margin-top: 15px;">Seleccione la ECA a la que se asignará:</p>
                      <div style="max-height:300px;overflow:auto;text-align:left;margin-top:10px;">
                        ${listaECA.map((eca: any, i: number) => `
                          <div style="margin-bottom: 8px;">
                            <input type="radio" name="ecaSelect" id="eca${i}" value="${i}">
                            <label for="eca${i}" style="margin-left: 5px;">${eca.cCveECA_SADER} - ${eca.cNombreECA}</label>
                          </div>
                        `).join('')}
                      </div>
                    `,
                    preConfirm: () => {
                      const selectedIndex = (Array.from(document.getElementsByName('ecaSelect')) as HTMLInputElement[]).findIndex(r => r.checked);
                      if (selectedIndex === -1) {
                        Swal.showValidationMessage('Debe seleccionar una ECA');
                        return null;
                      }
                      return listaECA[selectedIndex];
                    },
                    showCancelButton: true,
                    confirmButtonText: 'Asignar',
                    cancelButtonText: 'Cancelar',
                    width: '600px'
                  });

                  if (!ecaSeleccionada) {
                    // Usuario canceló, revertir cambios en las listas
                    fromData.push(item);
                    const idxRevert = toData.findIndex(p => p.iCveProductor === item.iCveProductor);
                    if (idxRevert > -1) toData.splice(idxRevert, 1);
                    from.data = fromData;
                    to.data = toData;
                    return;
                  }

                  // 3. Mostrar indicador de progreso
                  Swal.fire({ 
                    title: 'Asignando productor', 
                    html: 'Por favor espere...', 
                    allowOutsideClick: false, 
                    didOpen: () => Swal.showLoading() 
                  });

                  // 4. Asignar productor al técnico
                  await lastValueFrom(this._productoresService.PRONAT_AsignarProductorATecnico(itemOut));

                  // 5. Crear relación ECA-Productor
                  const relacionECA: PRONATECAPRODUCTORDTO = {
                    iCveProductor: item.iCveProductor,
                    iCveECA: ecaSeleccionada.iCveECA,
                    iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
                    iCveEstatusOperacion: 9
                  };
                  await lastValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacionECA));

                  Swal.close();
                  this.showSuccess(`Productor asignado correctamente al técnico y a la ECA ${ecaSeleccionada.cCveECA_SADER}`);
                  this.loadProviders();
                  this.buscarNoAsignados();

                } catch (error: any) {
                  Swal.close();
                  console.error('Error al asignar productor:', error);
                  this.showError('Error al asignar Productor', error);
                  
                  // Revertir cambios en las listas en caso de error
                  fromData.push(item);
                  const idxRevert = toData.findIndex(p => p.iCveProductor === item.iCveProductor);
                  if (idxRevert > -1) toData.splice(idxRevert, 1);
                  from.data = fromData;
                  to.data = toData;
                }
              })();
          } else {
              // Instead of direct desasign, open migration flow: ask for destination CURP and select ECAs
              (async () => {
                try {
                  const { value: curpDestino } = await Swal.fire({
                    title: 'Migrar productor',
                    input: 'text',
                    inputPlaceholder: 'CURP del técnico destino',
                    showCancelButton: true,
                    confirmButtonText: 'Siguiente',
                    cancelButtonText: 'Cancelar',
                    inputValidator: (value) => {
                      if (!value) return 'Debe ingresar la CURP del técnico destino';
                      return null;
                    }
                  });

                  if (!curpDestino) return;

                  // Buscar técnico destino por CURP
                  const filtros: any = { cCURP: curpDestino };
                  const respTecnicos = await lastValueFrom(this._tecnicosService.PRONAT_Leer_Lista_V_DatosTecnico(filtros));
                  const tecnicoDestino = (respTecnicos?.value || [])[0];
                  if (!tecnicoDestino) {
                    Swal.fire('Error', 'No se encontró técnico con la CURP proporcionada', 'error');
                    return;
                  }

                  // Obtener ECAs del técnico destino
                  const respEcas = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(tecnicoDestino.iCveTecnico));
                  const listaECA = (respEcas?.value || []).map((e: any, i: number) => ({ ...e, _index: i }));

                  // Mostrar selección de ECAs (selección única — un productor solo puede estar en una ECA)
                  const { value: seleccion } = await Swal.fire({
                    title: 'Seleccionar ECA destino',
                    html: `
                      <div style="max-height:300px;overflow:auto;text-align:left;">
                        ${listaECA.map((eca: any, i: number) => `
                          <div>
                            <input type="radio" name="ecaSelect" id="eca${i}" value="${i}">
                            <label for="eca${i}">${eca.cCveECA_SADER}</label>
                          </div>
                        `).join('')}
                      </div>
                    `,
                    preConfirm: () => {
                      const selectedIndex = (Array.from(document.getElementsByName('ecaSelect')) as HTMLInputElement[]).findIndex(r => r.checked);
                      if (selectedIndex === -1) {
                        Swal.showValidationMessage('Debe seleccionar una ECA');
                        return null;
                      }
                      return listaECA[selectedIndex];
                    },
                    showCancelButton: true,
                    confirmButtonText: 'Migrar',
                    cancelButtonText: 'Cancelar'
                  });

                  if (!seleccion) return;

                  // Ejecutar reasignación del productor al técnico destino
                  const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
                  const cambio: any = {
                    tecnicoOrigen: { iCveTecnico: usuario.iCveTecnico, cCURP: usuario.cCURP },
                    tecnicodestino: { cCURP: curpDestino },
                    iCveProductor: item.iCveProductor,
                    iCveUsuarioRegistro: usuario.iCveUsuario
                  };

                  Swal.fire({ title: 'Procesando migración', html: 'Por favor espere...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                  const resp = await lastValueFrom(this._tecnicosService.PRONAT_ReasignarProductores(cambio));
                  Swal.close();
                  if (!resp?.status) {
                    Swal.fire('Error', resp?.msg || 'Error al migrar productor', 'error');
                    return;
                  }

                  // Antes de asociar la nueva ECA, desactivar cualquier ECA existente del productor
                  try {
                    const ecasActualesResp: any = await lastValueFrom(this._productoresService.Leer_Lista_PRONAT_ECASxPRODUCTOR(item.iCveProductor));
                    if (ecasActualesResp && Array.isArray(ecasActualesResp.value)) {
                      for (const ecaAct of ecasActualesResp.value) {
                        try {
                          const eliminarEcaPayload: any = { iCveProductor: item.iCveProductor, iCveECA: ecaAct.iCveECA, iCveUsuarioUltimaActualizacion: usuario.iCveUsuario };
                          await lastValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarEcaPayload));
                        } catch (innerErr) {
                          console.warn('No se pudo eliminar relación ECA->Productor para ECA', ecaAct?.iCveECA, innerErr);
                        }
                      }
                    }
                  } catch (e) {
                    console.warn('Error al obtener ECAs actuales del productor antes de migrar:', e);
                  }

                  // Asociar la ECA seleccionada al productor
                  const ecaSel: any = seleccion;
                  const relacion: any = {
                    iCveProductor: item.iCveProductor,
                    iCveECA: ecaSel.iCveECA,
                    iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
                    iCveEstatusOperacion: 9
                  };
                  try {
                    const r = await lastValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacion));
                    if (r?.value) {
                      this._UtilidadService.mostrarAlerta('ECA asignada: ' + ecaSel.cCveECA_SADER, 'success');
                    }
                  } catch (err) {
                    console.error('Error al agregar ECA al productor', err);
                  }

                  this.showSuccess('Productor migrado correctamente');
                  this.loadProviders();
                  this.buscarNoAsignados();

                } catch (error) {
                  console.error('Error en migración:', error);
                  Swal.fire('Error', (error?.error?.msg) || (error?.message) || 'Error al procesar la migración', 'error');
                }
              })();
          }
        }
      }
  });
  
  // Actualizar las listas inmediatamente
  from.data = fromData;
  to.data = toData;
}

  toggleSelection(provider: any, listType: 'available' | 'assigned') {
    const selectedList = listType === 'available' 
      ? this.selectedAvailable 
      : this.selectedAssigned;
    
    const index = selectedList.findIndex(p => p.iCveProductor === provider.iCveProductor);
    
    if (index > -1) {
      selectedList.splice(index, 1);
    } else {
      selectedList.push(provider);
    }
  }

  isSelected(provider: any, listType: 'available' | 'assigned'): boolean {
    const selectedList = listType === 'available' 
      ? this.selectedAvailable 
      : this.selectedAssigned;
    
    return selectedList.some(p => p.iCveProductor === provider.iCveProductor);
  }

  clearSelections() {
    this.selectedAvailable = [];
    this.selectedAssigned = [];
  }

  moveSelectedToAssigned() {
    if (this.selectedAvailable.length === 0) return;
    
    Swal.fire({
        title: '¿Estás seguro?',
        text: '¿Deseas agregar el productor a su padrón?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, agregar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            this.transferItems(
                [...this.selectedAvailable],
                { id: 'availableList', data: this.availableProviders },
                { id: 'assignedList', data: this.assignedProviders }
            );
            this.clearSelections();
        }
    });
}

moveSelectedToAvailable() {
    if (this.selectedAssigned.length === 0) return;
    
    Swal.fire({
      title: '¿Qué deseas hacer?',
      html: 'Selecciona una opción para los productores seleccionados',
      icon: 'question',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Reasignar',
      denyButtonText: 'Dar de baja (Ir al padrón)',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.transferItems(
          [...this.selectedAssigned],
          { id: 'assignedList', data: this.assignedProviders },
          { id: 'availableList', data: this.availableProviders }
        );
        this.clearSelections();
      } else if (result.isDenied) {
        this.router.navigate(['/pages/PRONAT_TEC_ListaProd']);
      }
    });
}


  showSuccess(message: string) {
    this.snackBar.open(message, 'Cerrar', { duration: 3000 });
  }

  showError(message: string, error: any) {
    console.error(message, error);
    this.snackBar.open(message, 'Cerrar', { duration: 5000 });
  }

  get filteredAvailableProviders() {
    return this.availableProviders.filter(provider => 
      provider.cCURP.toLowerCase().includes(this.availableSearchTerm.toLowerCase())
    );
  }

  get filteredAssignedProviders() {
    return this.assignedProviders.filter(provider => 
      provider.cNombre.toLowerCase().includes(this.assignedSearchTerm.toLowerCase()) ||
      provider.cCURP.toLowerCase().includes(this.assignedSearchTerm.toLowerCase())
    );
  }
}