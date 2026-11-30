import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { LayoutRoutingModule } from './layout-routing.module';
import { SharedModule } from 'src/app/Reutilizable/shared/shared.module';
import { PdfComponent } from './Utilidades/PDF/pdf/pdf.component';


import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptor } from 'src/app/Interceptor/jwt-interceptor';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ResizableModule } from 'angular-resizable-element';
import { AngularSplitModule } from 'angular-split';

import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTreeModule } from '@angular/material/tree';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';

import { MIGNCInicioComponent } from './Pages/MIG/mig-nc-inicio/mig-nc-inicio.component';
import { MIGOOADInicioComponent } from './Pages/MIG/mig-ooad-inicio/mig-ooad-inicio.component';
import { MIGOOADInicio2Component } from './Pages/MIG/mig-ooad-inicio2/mig-ooad-inicio2.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SmartHintDirectiveDirective } from 'src/app/Reutilizable/directives/smart-hint-directive.directive';
import { MIGOOADInicio3Component } from './Pages/MIG/mig-ooad-inicio3/mig-ooad-inicio3.component';
import { MIGTecnicoInicioComponent } from './Pages/MIG/mig-tecnico-inicio/mig-tecnico-inicio.component';
import { MIGEEInicioComponent } from './Pages/MIG/mig-eeinicio/mig-eeinicio.component';
import { PRONATDatosTecnicoComponent } from './Pages/PRONAT/pronat-datos-tecnico/pronat-datos-tecnico.component';
import { PRONATListaProductorInstrumentoComponent } from './Pages/PRONAT/pronat-lista-productor-instrumento/pronat-lista-productor-instrumento.component';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { PRONATListaProductorComponent } from './Pages/PRONAT/pronat-lista-productor/pronat-lista-productor.component';
import { CatPerfilAcademicoComponent } from './Pages/PRONAT/cat-perfil-academico/cat-perfil-academico.component';
import { PRONATADDTecnicoComponent } from './Pages/PRONAT/pronat-add-tecnico/pronat-add-tecnico.component';
import { PRONATTECListaProdComponent } from './Pages/PRONAT/pronat-tec-lista-prod/pronat-tec-lista-prod.component';
import { PRONATDatosProductorComponent } from './Pages/PRONAT/pronat-datos-productor/pronat-datos-productor.component';
import { PRONATTECListaProdAsigInstrumComponent } from './Pages/PRONAT/pronat-tec-lista-prod-asig-instrum/pronat-tec-lista-prod-asig-instrum.component';
import { PRONATAsignacionTecnicoProductorComponent } from './Pages/PRONAT/pronat-asignacion-tecnico-productor/pronat-asignacion-tecnico-productor.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { PRONATCatCargoTecnicoComponent } from './Pages/PRONAT/pronat-cat-cargo-tecnico/pronat-cat-cargo-tecnico.component';
import { PRONATCatCategoriaCultivoComponent } from './Pages/PRONAT/pronat-cat-categoria-cultivo/pronat-cat-categoria-cultivo.component';
import { ModalPredioComponent } from './Pages/PRONAT/Modales/modal-predio/modal-predio.component';
import { ModalTransicionComponent } from './Pages/PRONAT/Modales/modal-transicion/modal-transicion.component';
import { ModalSeleccionarUbicacionComponent } from './Pages/PRONAT/Modales/modal-seleccionar-ubicacion/modal-seleccionar-ubicacion.component';
import { InicioComponent } from './Pages/MIG/inicio/inicio.component';
import { MIGDatosUsuarioComponent } from './Pages/MIG/mig-datos-usuario/mig-datos-usuario.component';
import { MIGGestionUsuariosComponent } from './Pages/MIG/mig-gestion-usuarios/mig-gestion-usuarios.component';
import { MIGGestionrolesUsuarioComponent } from './Pages/MIG/mig-gestionroles-usuario/mig-gestionroles-usuario.component';
import { MIGRecuperarPAsswordComponent } from './Pages/MIG/mig-recuperar-password/mig-recuperar-password.component';
import { MIGRegistroUsuariosComponent } from './Pages/MIG/mig-registro-usuarios/mig-registro-usuarios.component';
import { PRONATCatCicloAsignacionComponent } from './Pages/PRONAT/pronat-cat-ciclo-asignacion/pronat-cat-ciclo-asignacion.component';
import { PRONATCatCicloProductivoComponent } from './Pages/PRONAT/pronat-cat-ciclo-productivo/pronat-cat-ciclo-productivo.component';
import { PRONATCatCultivoSistemaComponent } from './Pages/PRONAT/pronat-cat-cultivo-sistema/pronat-cat-cultivo-sistema.component';
import { PRONATCatEstatusOperacionComponent } from './Pages/PRONAT/pronat-cat-estatus-operacion/pronat-cat-estatus-operacion.component';
import { PRONATCatProgramaPertenenciaComponent } from './Pages/PRONAT/pronat-cat-programa-pertenencia/pronat-cat-programa-pertenencia.component';
import { PRONATCatRegimenHidricoComponent } from './Pages/PRONAT/pronat-cat-regimen-hidrico/pronat-cat-regimen-hidrico.component';
import { PRONATCatRegionEntidadComponent } from './Pages/PRONAT/pronat-cat-region-entidad/pronat-cat-region-entidad.component';
import { PRONATCatRegionComponent } from './Pages/PRONAT/pronat-cat-region/pronat-cat-region.component';
import { PRONATDASHAdminComponent } from './Pages/PRONAT/pronat-dash-admin/pronat-dash-admin.component';
import { PRONATEEDASHComponent } from './Pages/PRONAT/pronat-ee-dash/pronat-ee-dash.component';
import { PRONATEEEstatusAvanceTecnicoComponent } from './Pages/PRONAT/pronat-ee-estatus-avance-tecnico/pronat-ee-estatus-avance-tecnico.component';
import { PRONATEEListaTEcnicosComponent } from './Pages/PRONAT/pronat-ee-lista-tecnicos/pronat-ee-lista-tecnicos.component';
import { PRONATGestionECASComponent } from './Pages/PRONAT/pronat-gestion-ecas/pronat-gestion-ecas.component';
import { PRONATGestionPeriodosInstrumentoComponent } from './Pages/PRONAT/pronat-gestion-periodos-instrumento/pronat-gestion-periodos-instrumento.component';
import { PRONATMapeoProductorComponent } from './Pages/PRONAT/pronat-mapeo-productor/pronat-mapeo-productor.component';
import { PRONATNCDASHComponent } from './Pages/PRONAT/pronat-nc-dash/pronat-nc-dash.component';
import { PRONATReportesComponent } from './Pages/PRONAT/pronat-reportes/pronat-reportes.component';
import { PRONATTableroEEComponent } from './Pages/PRONAT/pronat-tablero-ee/pronat-tablero-ee.component';
import { PRONATTableroNCComponent } from './Pages/PRONAT/pronat-tablero-nc/pronat-tablero-nc.component';
import { PRONATTableroTecnicoComponent } from './Pages/PRONAT/pronat-tablero-tecnico/pronat-tablero-tecnico.component';
import { PRONATTECAsigMasivaECAComponent } from './Pages/PRONAT/pronat-tec-asig-masiva-eca/pronat-tec-asig-masiva-eca.component';
import { PRONATTECDASHComponent } from './Pages/PRONAT/pronat-tec-dash/pronat-tec-dash.component';
import { PRONATDatosECAComponent } from './Pages/PRONAT/pronat-datos-eca/pronat-datos-eca.component';
import { PRONATListaECASComponent } from './Pages/PRONAT/pronat-lista-ecas/pronat-lista-ecas.component';
import { ModalSeleccionECAComponent } from './Pages/PRONAT/Modales/modal-seleccion-eca/modal-seleccion-eca.component';
import { ModalECAComponent } from './Pages/PRONAT/Modales/modal-eca/modal-eca.component';
import { NgxEchartsModule, provideEchartsCore } from 'ngx-echarts';
import { EchartsxModule } from "echarts-for-angular";

import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { BrowserAnimationsModule, NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ModalSeleccionECAProductorComponent } from './Pages/PRONAT/Modales/modal-seleccion-eca-productor/modal-seleccion-eca-productor.component';

import { PRONATListaProductoresAsigInstrumComponent } from './Pages/PRONAT/pronat-lista-productores-asig-instrum/pronat-lista-productores-asig-instrum.component';
import { PRONATListaProductoresVerificadosComponent } from './Pages/PRONAT/pronat-lista-productores-verificados/pronat-lista-productores-verificados.component';
import { PRONATListaTecnicosComponent } from './Pages/PRONAT/pronat-lista-tecnicos/pronat-lista-tecnicos.component';
import { CargaInstrumentoMaizComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-maiz/carga-instrumento-maiz/carga-instrumento-maiz.component';
import { PronatActualizaTecnicoMasivoComponent } from './Pages/PRONAT/pronat-actualiza-tecnico-masivo/pronat-actualiza-tecnico-masivo.component';
import { ModalProgramasComponent } from './Pages/PRONAT/Modales/modal-programas/modal-programas.component';
import { PRONATNCEditDatosTecnicoComponent } from './Pages/PRONAT/pronat-nc-edit-datos-tecnico/pronat-nc-edit-datos-tecnico.component';
import { DASHAdminComponent } from './Pages/PRONAT/Dash/dash-admin/dash-admin.component';
import { TabRegionComponent } from './Pages/PRONAT/Dash/tabs/tab-region/tab-region.component';
import { TabEntidadComponent } from './Pages/PRONAT/Dash/tabs/tab-entidad/tab-entidad.component';
import { TabCuadranteComponent } from './Pages/PRONAT/Dash/tabs/tab-cuadrante/tab-cuadrante.component';
import { PRONATAsignacionECAProductorComponent } from './Pages/PRONAT/pronat-asignacion-eca-productor/pronat-asignacion-eca-productor.component';
import { ModalSeleccionDomicilioSecundarioComponent } from './Pages/PRONAT/Modales/modal-seleccion-domicilio-secundario/modal-seleccion-domicilio-secundario.component';
import { ModalSeleccionCultivoSecundarioComponent } from './Pages/PRONAT/Modales/modal-seleccion-cultivo-secundario/modal-seleccion-cultivo-secundario.component';
import { ModalAgregarPracticaComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-maiz/modal-agregar-practica/modal-agregar-practica.component';
import { PRONATReportesNCComponent } from './Pages/Reportes/pronat-reportes-nc/pronat-reportes-nc.component';

import { CargaInstrumentoLecheComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-leche/carga-instrumento-leche/carga-instrumento-leche.component';
import { ModalAgregarPracticaLecheComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-leche/modal-agregar-practica-leche/modal-agregar-practica-leche.component';
import { CargaInstrumentoFrijolComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-frijol/carga-instrumento-frijol/carga-instrumento-frijol.component';
import { ModalAgregarPracticaFrijolComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-frijol/modal-agregar-practica-frijol/modal-agregar-practica-frijol.component';
import { CargaInstrumentoMielComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-miel/carga-instrumento-miel/carga-instrumento-miel.component';
import { AdminDashboardComponent } from './Pages/ADMIN/admin-dashboard/admin-dashboard.component';
import { AdminUsuariosCrudComponent } from './Pages/ADMIN/admin-usuarios-crud/admin-usuarios-crud.component';
import { AdminRolesCrudComponent } from './Pages/ADMIN/admin-roles-crud/admin-roles-crud.component';
import { InstrumentosListComponent } from './Pages/ADMIN/instrumentos/instrumentos-list/instrumentos-list.component';
import { InstrumentosFormComponent } from './Pages/ADMIN/instrumentos/instrumentos-form/instrumentos-form.component';
import { InstrumentosAsignacionesComponent } from './Pages/ADMIN/instrumentos/instrumentos-asignaciones/instrumentos-asignaciones.component';
import { InstrumentosReportesComponent } from './Pages/ADMIN/instrumentos/instrumentos-reportes/instrumentos-reportes.component';
import { AdminDiagnosticadorComponent } from './Pages/ADMIN/admin-diagnosticador/admin-diagnosticador.component';
import { ModalAgregarDetalleEspecieComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-miel/modal-agregar-detalle-especie/modal-agregar-detalle-especie.component';
import { CargaInstrumentoMielMeliponinaComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-miel/carga-instrumento-miel-meliponina/carga-instrumento-miel-meliponina.component';
import { PronatDiagnosticoProductoresComponent } from './Pages/PRONAT/pronat-diagnostico-productores/pronat-diagnostico-productores.component';
import { AdminReportesComponent } from './Pages/ADMIN/admin-reportes/admin-reportes.component';


echarts.use([BarChart, GridComponent, CanvasRenderer]);

@NgModule({
  declarations: [

    PdfComponent,

    MIGOOADInicioComponent,
    MIGOOADInicio2Component,
    MIGOOADInicio3Component,


    ModalSeleccionarUbicacionComponent,
    ModalPredioComponent, ModalTransicionComponent,


    PRONATListaProductorComponent,
    PRONATListaProductorInstrumentoComponent,
    InicioComponent,
    MIGTecnicoInicioComponent,
    MIGNCInicioComponent,
    MIGEEInicioComponent,
    MIGDatosUsuarioComponent,
    MIGRegistroUsuariosComponent,
    MIGRecuperarPAsswordComponent,
    MIGGestionUsuariosComponent,
    MIGGestionrolesUsuarioComponent,
    PRONATDatosTecnicoComponent,
    PRONATTECListaProdComponent,
    PRONATTECListaProdAsigInstrumComponent,
    PRONATTECAsigMasivaECAComponent,
    PRONATDASHAdminComponent,
    PRONATDatosProductorComponent,
    PRONATDatosProductorComponent,
    PRONATAsignacionTecnicoProductorComponent,
    PRONATTableroTecnicoComponent,
    PRONATTableroEEComponent,
    PRONATTableroNCComponent,
    PRONATReportesComponent,
    PRONATGestionECASComponent,
    CatPerfilAcademicoComponent,
    PRONATCatCargoTecnicoComponent,
    PRONATCatCategoriaCultivoComponent,
    PRONATCatCicloAsignacionComponent,
    PRONATCatCicloProductivoComponent,
    PRONATCatCultivoSistemaComponent,
    PRONATCatEstatusOperacionComponent,
    PRONATCatProgramaPertenenciaComponent,
    PRONATCatRegimenHidricoComponent,
    PRONATCatRegionComponent,
    PRONATCatRegionEntidadComponent,
    PRONATEEListaTEcnicosComponent,
    PRONATADDTecnicoComponent,
    PRONATTECDASHComponent,
    PRONATEEDASHComponent,
    PRONATNCDASHComponent,
    PRONATEEEstatusAvanceTecnicoComponent,
    PRONATMapeoProductorComponent,
    PRONATGestionPeriodosInstrumentoComponent,
    PRONATDatosECAComponent,
    PRONATListaECASComponent,
    ModalSeleccionECAComponent, ModalECAComponent,
    ModalSeleccionECAProductorComponent,
    PRONATListaProductoresAsigInstrumComponent,
    PRONATListaProductoresVerificadosComponent,
    PRONATListaTecnicosComponent,
    CargaInstrumentoMaizComponent,
    PronatActualizaTecnicoMasivoComponent,
    ModalProgramasComponent,
    PRONATNCEditDatosTecnicoComponent,
    DASHAdminComponent,
    TabRegionComponent,
    TabEntidadComponent,
    TabCuadranteComponent,
    PRONATAsignacionECAProductorComponent,
    ModalSeleccionDomicilioSecundarioComponent,
    ModalSeleccionCultivoSecundarioComponent,
    ModalAgregarPracticaComponent,
    PRONATReportesNCComponent,
    CargaInstrumentoLecheComponent,
    ModalAgregarPracticaLecheComponent,
    CargaInstrumentoFrijolComponent,
    ModalAgregarPracticaFrijolComponent,
    CargaInstrumentoMielComponent,
    AdminDashboardComponent,
    AdminUsuariosCrudComponent,
    AdminRolesCrudComponent,
    InstrumentosListComponent,
    InstrumentosFormComponent,
    InstrumentosAsignacionesComponent,
    InstrumentosReportesComponent,
    AdminDiagnosticadorComponent,
    ModalAgregarDetalleEspecieComponent,
    CargaInstrumentoMielMeliponinaComponent,
    PronatDiagnosticoProductoresComponent,
    AdminReportesComponent
  ],
  providers: [
    DatePipe,
    //{ provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true }, 
    provideEchartsCore({ echarts })
  ],

  imports: [
    //BrowserAnimationsModule,
    //NoopAnimationsModule,
    MatSlideToggleModule,
    //NgxEchartsModule.forRoot({ echarts }),
    EchartsxModule,
    NgxEchartsModule,
    CommonModule,
    LayoutRoutingModule,
    SharedModule,
    NgbModule,
    MatMenuModule,
    MatPaginatorModule,
    MatIconModule,
    NgApexchartsModule,
    ResizableModule,
    AngularSplitModule,
    MatTableModule,
    MatSortModule,
    MatGridListModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatTreeModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatIconModule,
    MatDialogModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    NgxMaterialTimepickerModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    MatBadgeModule,
    MatChipsModule, DragDropModule,
    DragDropModule,
    ScrollingModule,
    FormsModule,
    MatCheckboxModule,
    SmartHintDirectiveDirective,
 
  ],
})
export class LayoutModule { }
