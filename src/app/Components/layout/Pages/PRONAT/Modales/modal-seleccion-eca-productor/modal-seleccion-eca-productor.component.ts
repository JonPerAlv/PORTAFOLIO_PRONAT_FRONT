
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DatosECADTO } from 'src/app/Interfaces/datos-ecadto';
import { PRONATService } from 'src/app/Services/pronat.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { PRONATTecnicoECADTO } from 'src/app/Interfaces/pronat-tecnico-eca-dto';
import { PRONATECAPRODUCTORDTO } from 'src/app/Interfaces/pronat-eca-productor-dto';
import { ECASService } from 'src/app/Services/ecas.service';
import { ProductorService } from 'src/app/Services/productor.service';
import { ProductoresService } from 'src/app/Services/productores.service';

@Component({
    selector: 'app-modal-seleccion-eca-productor',
    templateUrl: './modal-seleccion-eca-productor.component.html',
    styleUrl: './modal-seleccion-eca-productor.component.css',
    standalone: false
})
export class ModalSeleccionECAProductorComponent implements OnInit {
  listaECAsDisponibles: DatosECADTO[] = [];
  listaECAsFiltradas: DatosECADTO[] = [];
  textoBusqueda: string = '';
  cargando: boolean = false;
  PermisosEdicion: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<ModalSeleccionECAProductorComponent>,
    private _ecaService: ECASService,
    private _productoresService: ProductoresService,
    private _utilidadService: UtilidadService,
    @Inject(MAT_DIALOG_DATA) public data: { iCveProductor: number, listaECAsAsignadas: DatosECADTO[] }
  ) {
   
  }
  ngOnInit(): void {
    // Verificar permisos de edición
    this.PermisosEdicion = this._utilidadService.obtenerPermisoDePagina('PRONAT_DatosProductor').bActualizacion;
     this.cargarECAsDisponibles();
  }

  async cargarECAsDisponibles(): Promise<void> {
    
    this.cargando = true;
    try {
      let usuario = this._utilidadService.obtenerSesionUsuarioStorage();
      const response = await this._ecaService.Leer_Lista_PRONAT_ECASxTECNICO(usuario.iCveTecnico).toPromise();

      //console.log('Response de ECAs:', response); // Verifica la respuesta aquí
      if (response && response.value) {
        // Filtrar ECAs que no están ya asignadas al técnico
        const idsECAsAsignadas = this.data.listaECAsAsignadas.map(eca => eca.iCveECA);
        this.listaECAsDisponibles = response.value.filter(eca => !idsECAsAsignadas.includes(eca.iCveECA) && eca.iCveEstatusOperacion === 1);
        this.listaECAsFiltradas = this.listaECAsDisponibles;
      }
    } catch (error) {
      this._utilidadService.mostrarAlerta('Error al cargar las ECAs disponibles', 'error');
    } finally {
      this.cargando = false;
    }
  }

  filtrarECAs(): void {
    if (!this.textoBusqueda) {
      this.listaECAsFiltradas = this.listaECAsDisponibles;
      return;
    }

    const texto = this.textoBusqueda.toLowerCase();
    this.listaECAsFiltradas = this.listaECAsDisponibles.filter(eca =>
      eca.cCveECA_SADER.toLowerCase().includes(texto) 
    );
  }

  asignarECA(eca: DatosECADTO): void {
    this.cargando = true;
    const usuario = this._utilidadService.obtenerSesionUsuarioStorage();
    const relacion: PRONATECAPRODUCTORDTO = {
      iCveProductor: this.data.iCveProductor,
      iCveECA: eca.iCveECA,
      iCveUsuarioUltimaActualizacion: usuario.iCveUsuario,
      iCveEstatusOperacion: 9
    };

    this._productoresService.PRONAT_AgregarRelacionECA_Productor(relacion).subscribe({
      next: (response) => {
        if (response.value > 0) {
          this._utilidadService.mostrarAlerta('ECA asignada correctamente', 'success');
          this.dialogRef.close(true); // Cerrar modal y notificar éxito
        } else {
          this._utilidadService.mostrarAlerta('No se pudo asignar la ECA:'+response.msg, 'error');
        }
      },
      error: (error) => {
        this._utilidadService.mostrarAlerta('Error al asignar la ECA:' +error.message, 'error');
        this.cargando = false;
      },
      complete: () => {
        this.cargando = false;
        this.dialogRef.close(true); // Cerrar modal y notificar éxito
      }
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}