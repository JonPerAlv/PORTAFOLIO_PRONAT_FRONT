import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Component, OnInit } from '@angular/core';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { DatosECADTO } from 'src/app/Interfaces/datos-ecadto';
import { PRONATECAPRODUCTORDTO } from 'src/app/Interfaces/pronat-eca-productor-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { ECASService } from 'src/app/Services/ecas.service';
import { ProductoresService } from 'src/app/Services/productores.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-pronat-asignacion-eca-productor',
    templateUrl: './pronat-asignacion-eca-productor.component.html',
    styleUrl: './pronat-asignacion-eca-productor.component.css',
    standalone: false
})
export class PRONATAsignacionECAProductorComponent implements OnInit {
  listaECAs: any[] = [];
  selectedECA: any = null;

  productoresAsignados: any[] = [];
  productoresPosibles: any[] = [];
  usuario: any;

  cargandoAsignados = false;
  cargandoPosibles = false;

  busquedaAsignados = '';
  busquedaPosibles = '';

  prodSeleccionadoAsignado: any = null;
  prodSeleccionadoPosible: any = null;

  // En tu componente TS
  dragSuccessMsg = '';
  dragHighlightId: string | null = null;

  prodSeleccionadosPosibles: any[] = [];
  prodSeleccionadosAsignados: any[] = [];

  constructor(
    private _ecasService: ECASService,
    private _productoresService: ProductoresService,
    private _UtilidadService: UtilidadService
  ) { }

  ngOnInit(): void {
    this.usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    this.cargarECAs();
  }

  async cargarECAs() {
    var response = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(this.usuario.iCveTecnico));
    this.listaECAs = response.value.filter(eca => eca.iCveEstatusOperacion===1 && eca.bActivo) || [];
  }

  onECASeleccionada(eca: any) {
    this.selectedECA = eca;
    this.prodSeleccionadoAsignado = null;
    this.prodSeleccionadoPosible = null;
    this.busquedaAsignados = '';
    this.busquedaPosibles = '';
    this.cargarListasProductores(eca);
  }

  async cargarListasProductores(eca: any) {
    this.cargandoAsignados = true;
    this.cargandoPosibles = true;
    this.productoresAsignados = [];
    this.productoresPosibles = [];
    try {
      // Cargar productores asignados a esta ECA específica
      const respAsignados = await lastValueFrom(this._productoresService.PRONAT_LeerProductoresXECA(eca.iCveECA));
      this.productoresAsignados = respAsignados.value || [];
      
      // Cargar productores posibles: 
      // El SP PRONAT_LeerProductoresSinECA debe retornar SOLO productores que:
      // 1. Estén ACTIVOS (iCveEstatusOperacion del productor debe ser activo)
      // 2. Tengan asignación ACTIVA al técnico (bActivo=1 en PRONAT_Tecnico_Productor)
      // 3. NO tengan ECA asignada (ninguna relación activa en PRONAT_ECA_Productor)
      const respPosibles = await lastValueFrom(this._productoresService.PRONAT_LeerProductoresSinECA(this.usuario.iCveTecnico));
      this.productoresPosibles = respPosibles.value || [];
      
      // FILTRO DE SEGURIDAD ADICIONAL (client-side):
      // Verificar que no aparezcan productores que ya están en alguna ECA del técnico
      // Esto es una doble verificación en caso de que el SP no filtre correctamente
      const todasLasECAs = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(this.usuario.iCveTecnico));
      const productoresConECA = new Set<number>();
      
      for (const ecaItem of (todasLasECAs.value || [])) {
        const prodsDeECA = await lastValueFrom(this._productoresService.PRONAT_LeerProductoresXECA(ecaItem.iCveECA));
        (prodsDeECA.value || []).forEach((p: any) => productoresConECA.add(p.iCveProductor));
      }
      
      // Excluir productores que ya tienen ECA activa
      this.productoresPosibles = this.productoresPosibles.filter(p => !productoresConECA.has(p.iCveProductor));
      
      console.log('✅ Productores posibles cargados (activos, asignados al técnico, sin ECA):', this.productoresPosibles.length);
      
    } finally {
      this.cargandoAsignados = false;
      this.cargandoPosibles = false;
    }
  }

  get filtradosAsignados() {
    const term = this.busquedaAsignados.trim().toLowerCase();
    if (!term) return this.productoresAsignados;
    return this.productoresAsignados.filter(p =>
      (p.cCURP || '').toLowerCase().includes(term) ||
      (p.cNombre || '').toLowerCase().includes(term) ||
      (p.cPrimerApellido || '').toLowerCase().includes(term) ||
      (p.cSegundoApellido || '').toLowerCase().includes(term)
    );
  }

  get filtradosPosibles() {
    const term = this.busquedaPosibles.trim().toLowerCase();
    if (!term) return this.productoresPosibles;
    return this.productoresPosibles.filter(p =>
      (p.cCURP || '').toLowerCase().includes(term) ||
      (p.cNombre || '').toLowerCase().includes(term) ||
      (p.cPrimerApellido || '').toLowerCase().includes(term) ||
      (p.cSegundoApellido || '').toLowerCase().includes(term)
    );
  }

  seleccionarUnico(tipo: 'asignado' | 'posible', prod: any) {
    if (tipo === 'asignado') {
      this.prodSeleccionadoAsignado = this.prodSeleccionadoAsignado === prod ? null : prod;
    } else {
      this.prodSeleccionadoPosible = this.prodSeleccionadoPosible === prod ? null : prod;
    }
  }

  toggleSeleccionMultiple(tipo: 'posible' | 'asignado', prod: any) {
    const arr = tipo === 'posible' ? this.prodSeleccionadosPosibles : this.prodSeleccionadosAsignados;
    const idx = arr.indexOf(prod);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(prod);
  }
  isSeleccionadoMultiple(tipo: 'posible' | 'asignado', prod: any) {
    return (tipo === 'posible' ? this.prodSeleccionadosPosibles : this.prodSeleccionadosAsignados).includes(prod);
  }

  async asignarSeleccionado() {
    if (!this.prodSeleccionadoPosible) return;
    const productor = this.prodSeleccionadoPosible;
    const result = await Swal.fire({
      title: 'Confirmar asignación',
      html: `¿Asignar el productor con CURP <b>${productor.cCURP}</b> a la ECA seleccionada?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, asignar',
      cancelButtonText: 'Cancelar'
    });
    if (result.isConfirmed) {
      this.productoresAsignados.push(productor);
      this.productoresPosibles = this.productoresPosibles.filter(p => p !== productor);
      this.prodSeleccionadoPosible = null;
    }
  }

  async quitarSeleccionado() {
    if (!this.prodSeleccionadoAsignado) return;
    const productor = this.prodSeleccionadoAsignado;
    // Cambio: migrar en lugar de solo quitar
    await this.migrarProductorAOtraECA(productor);
  }

  /**
   * Migra un productor de la ECA actual a otra ECA del mismo técnico
   */
  async migrarProductorAOtraECA(productor: any) {
    if (!this.selectedECA) {
      this._UtilidadService.mostrarAlerta('Debe seleccionar una ECA primero', 'warning');
      return;
    }

    try {
      // Obtener ECAs del técnico (excluyendo la ECA actual)
      const respEcas = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(this.usuario.iCveTecnico));
      const todasECAs = (respEcas?.value || []);
      const ecasDisponibles = todasECAs.filter((e: any) => e.iCveECA !== this.selectedECA.iCveECA);

      if (ecasDisponibles.length === 0) {
        Swal.fire('Sin ECAs disponibles', 'No hay otras ECAs del técnico para migrar este productor.', 'info');
        return;
      }

      // Mostrar diálogo para seleccionar ECA destino
      const { value: ecaDestino } = await Swal.fire({
        title: 'Migrar productor a otra ECA',
        html: `
          <p>Productor: <strong>${productor.cNombre} ${productor.cPrimerApellido} ${productor.cSegundoApellido || ''}</strong></p>
          <p>CURP: <strong>${productor.cCURP}</strong></p>
          <hr>
          <p style="text-align: left; margin-top: 15px;">Seleccione la ECA de destino:</p>
          <div style="max-height:300px;overflow:auto;text-align:left;margin-top:10px;">
            ${ecasDisponibles.map((eca: any, i: number) => `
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
            Swal.showValidationMessage('Debe seleccionar una ECA de destino');
            return null;
          }
          return ecasDisponibles[selectedIndex];
        },
        showCancelButton: true,
        confirmButtonText: 'Migrar',
        cancelButtonText: 'Cancelar',
        width: '600px'
      });

      if (!ecaDestino) return; // Usuario canceló

      // Confirmar migración
      const confirmacion = await Swal.fire({
        title: '¿Confirmar migración?',
        html: `
          <p>De ECA: <strong>${this.selectedECA.cCveECA_SADER}</strong></p>
          <p>A ECA: <strong>${ecaDestino.cCveECA_SADER}</strong></p>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, migrar',
        cancelButtonText: 'Cancelar'
      });

      if (!confirmacion.isConfirmed) return;

      // Ejecutar migración
      Swal.fire({ title: 'Procesando migración', html: 'Por favor espere...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

      // 1. Desactivar relación actual (ECA origen)
      const eliminarPayload: PRONATECAPRODUCTORDTO = {
        iCveProductor: productor.iCveProductor,
        iCveECA: this.selectedECA.iCveECA,
        iCveUsuarioUltimaActualizacion: this.usuario.iCveUsuario,
        iCveEstatusOperacion: 10
      };
      await firstValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarPayload));

      // 2. Crear nueva relación (ECA destino)
      const agregarPayload: PRONATECAPRODUCTORDTO = {
        iCveProductor: productor.iCveProductor,
        iCveECA: ecaDestino.iCveECA,
        iCveUsuarioUltimaActualizacion: this.usuario.iCveUsuario,
        iCveEstatusOperacion: 9
      };
      await firstValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(agregarPayload));

      Swal.close();
      this._UtilidadService.mostrarAlerta(`Productor migrado exitosamente a ECA ${ecaDestino.cCveECA_SADER}`, 'success');

      // Actualizar listas (remover de asignados de la ECA actual)
      this.productoresAsignados = this.productoresAsignados.filter(p => p.iCveProductor !== productor.iCveProductor);
      this.prodSeleccionadoAsignado = null;
      this.prodSeleccionadosAsignados = [];

    } catch (error: any) {
      Swal.close();
      console.error('Error en migración de productor:', error);
      this._UtilidadService.mostrarAlerta('Error al migrar productor: ' + (error?.error?.msg || error?.message || 'Error desconocido'), 'error');
    }
  }

  async drop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }
    const productor = event.previousContainer.data[event.previousIndex];
    const esAsignar = event.previousContainer.id === 'posiblesList' && event.container.id === 'asignadosList';
    const esQuitar = event.previousContainer.id === 'asignadosList' && event.container.id === 'posiblesList';

    // Si es quitar (mover de asignados a posibles), usar migración
    if (esQuitar) {
      await this.migrarProductorAOtraECA(productor);
      return;
    }

    // Si es asignar, proceder con confirmación normal
    if (esAsignar) {
      const result = await Swal.fire({
        title: 'Confirmar asignación',
        html: `¿Asignar el productor con CURP <b>${productor.cCURP}</b> a la ECA seleccionada?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, asignar',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex
        );
        // Feedback visual
        this.dragHighlightId = productor.cCURP;
        this.dragSuccessMsg = 'Productor asignado';
        setTimeout(() => {
          this.dragHighlightId = null;
          this.dragSuccessMsg = '';
        }, 1200);
        this.prodSeleccionadoAsignado = null;
        this.prodSeleccionadoPosible = null;
      }
    }
  }

  async asignarMultiples() {
    if (!this.prodSeleccionadosPosibles.length) return;
    const curps = this.prodSeleccionadosPosibles.map(p => p.cCURP).join(', ');
    const result = await Swal.fire({
      title: 'Confirmar asignación múltiple',
      html: `¿Asignar los productores con CURP: <b>${curps}</b> a la ECA seleccionada?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, asignar',
      cancelButtonText: 'Cancelar'
    });
    if (result.isConfirmed) {
      //console.log('Asignando múltiples productores:', this.prodSeleccionadosPosibles);
      this.prodSeleccionadosPosibles.forEach(prod => {
        this.asignarECA(this.selectedECA.iCveECA, this.usuario.iCveUsuario, prod.iCveProductor);

      });
      this.prodSeleccionadosPosibles = [];
      this.prodSeleccionadoPosible = null;
      this.prodSeleccionadoAsignado = null;
      this.busquedaAsignados = '';
      this.busquedaPosibles = '';
      this.cargarListasProductores(this.selectedECA);
      this._UtilidadService.mostrarAlerta('Productores asignados correctamente', 'success');
    }
  }

  asignarECA(iCveECA: number, iCveUsuario: number, iCveProductor: number): void {

    const relacion: PRONATECAPRODUCTORDTO = {
      iCveProductor: iCveProductor,
      iCveECA: iCveECA,
      iCveUsuarioUltimaActualizacion: iCveUsuario,
      iCveEstatusOperacion: 9
    };

    this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacion).subscribe({
      next: (response) => {
        if (response.value > 0) {

        } else {
          this._UtilidadService.mostrarAlerta('No se pudo asignar la ECA:' + response.msg, 'error');
        }
      },
      error: (error) => {
        this._UtilidadService.mostrarAlerta('Error al asignar la ECA:' + error.message, 'error');
      },

    });
  }

  async EliminarRelacionECA(iCveECA: number, iCveProductor: number) {

    let eca: PRONATECAPRODUCTORDTO = {
      iCveProductor: iCveProductor,
      iCveECA: iCveECA,
    };


    eca.iCveUsuarioUltimaActualizacion = this.usuario.iCveUsuario;
    eca.iCveEstatusOperacion = 10; // Marcar como inactivo en lugar de eliminar
    await firstValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eca));
    this.prodSeleccionadosPosibles = [];
    this.prodSeleccionadoPosible = null;
    this.prodSeleccionadoAsignado = null;
    this.busquedaAsignados = '';
    this.busquedaPosibles = '';
    this.cargarListasProductores(this.selectedECA);
    this._UtilidadService.mostrarAlerta('Relación de Productores eliminada correctamente', 'success');
  }



  async quitarMultiples() {
    if (!this.prodSeleccionadosAsignados.length) return;

    if (!this.selectedECA) {
      this._UtilidadService.mostrarAlerta('Debe seleccionar una ECA primero', 'warning');
      return;
    }

    try {
      // Obtener ECAs del técnico (excluyendo la ECA actual)
      const respEcas = await lastValueFrom(this._ecasService.Leer_Lista_PRONAT_ECASxTECNICO(this.usuario.iCveTecnico));
      const todasECAs = (respEcas?.value || []);
      const ecasDisponibles = todasECAs.filter((e: any) => e.iCveECA !== this.selectedECA.iCveECA);

      if (ecasDisponibles.length === 0) {
        Swal.fire('Sin ECAs disponibles', 'No hay otras ECAs del técnico para migrar estos productores.', 'info');
        return;
      }

      const curps = this.prodSeleccionadosAsignados.map(p => p.cCURP).join(', ');

      // Mostrar diálogo para seleccionar ECA destino
      const { value: ecaDestino } = await Swal.fire({
        title: 'Migrar productores a otra ECA',
        html: `
          <p>Se migrarán <strong>${this.prodSeleccionadosAsignados.length}</strong> productor(es)</p>
          <p style="font-size: 0.9em; color: #666;">CURPs: ${curps}</p>
          <hr>
          <p style="text-align: left; margin-top: 15px;">Seleccione la ECA de destino:</p>
          <div style="max-height:300px;overflow:auto;text-align:left;margin-top:10px;">
            ${ecasDisponibles.map((eca: any, i: number) => `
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
            Swal.showValidationMessage('Debe seleccionar una ECA de destino');
            return null;
          }
          return ecasDisponibles[selectedIndex];
        },
        showCancelButton: true,
        confirmButtonText: 'Migrar',
        cancelButtonText: 'Cancelar',
        width: '600px'
      });

      if (!ecaDestino) return; // Usuario canceló

      // Confirmar migración múltiple
      const confirmacion = await Swal.fire({
        title: '¿Confirmar migración múltiple?',
        html: `
          <p>De ECA: <strong>${this.selectedECA.cCveECA_SADER}</strong></p>
          <p>A ECA: <strong>${ecaDestino.cCveECA_SADER}</strong></p>
          <p>Productores: <strong>${this.prodSeleccionadosAsignados.length}</strong></p>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, migrar todos',
        cancelButtonText: 'Cancelar'
      });

      if (!confirmacion.isConfirmed) return;

      // Ejecutar migración múltiple
      Swal.fire({ title: 'Procesando migración múltiple', html: 'Por favor espere...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

      let exitos = 0;
      let errores = 0;

      for (const productor of this.prodSeleccionadosAsignados) {
        try {
          // 1. Desactivar relación actual
          const eliminarPayload: PRONATECAPRODUCTORDTO = {
            iCveProductor: productor.iCveProductor,
            iCveECA: this.selectedECA.iCveECA,
            iCveUsuarioUltimaActualizacion: this.usuario.iCveUsuario,
            iCveEstatusOperacion: 10
          };
          await firstValueFrom(this._productoresService.PRONAT_EliminarRelacionECAxPRODUCTOR(eliminarPayload));

          // 2. Crear nueva relación
          const agregarPayload: PRONATECAPRODUCTORDTO = {
            iCveProductor: productor.iCveProductor,
            iCveECA: ecaDestino.iCveECA,
            iCveUsuarioUltimaActualizacion: this.usuario.iCveUsuario,
            iCveEstatusOperacion: 9
          };
          await firstValueFrom(this._productoresService.PRONAT_AgregarRelacionECA_Productor(agregarPayload));

          // Remover de lista de asignados
          this.productoresAsignados = this.productoresAsignados.filter(p => p.iCveProductor !== productor.iCveProductor);
          exitos++;
        } catch (error) {
          console.error(`Error migrando productor ${productor.cCURP}:`, error);
          errores++;
        }
      }

      Swal.close();

      if (errores > 0) {
        this._UtilidadService.mostrarAlerta(`Migración completada con ${exitos} éxito(s) y ${errores} error(es)`, 'warning');
      } else {
        this._UtilidadService.mostrarAlerta(`${exitos} productor(es) migrado(s) exitosamente a ECA ${ecaDestino.cCveECA_SADER}`, 'success');
      }

      this.prodSeleccionadosAsignados = [];

    } catch (error: any) {
      Swal.close();
      console.error('Error en migración múltiple:', error);
      this._UtilidadService.mostrarAlerta('Error al migrar productores: ' + (error?.error?.msg || error?.message || 'Error desconocido'), 'error');
    }
  }
}