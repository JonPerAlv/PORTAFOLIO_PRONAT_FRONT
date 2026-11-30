import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';


import { LayoutComponent } from './layout.component';
import { InicioComponent } from './Pages/MIG/inicio/inicio.component';
import { MIGNCInicioComponent } from './Pages/MIG/mig-nc-inicio/mig-nc-inicio.component';
import { MIGSinPermisoComponent } from './Pages/MIG/mig-sin-permiso/mig-sin-permiso.component';




import { AuthGuard } from '../../Guard/auth-guard';
import { MIGTecnicoInicioComponent } from './Pages/MIG/mig-tecnico-inicio/mig-tecnico-inicio.component';
import { MIGEEInicioComponent } from './Pages/MIG/mig-eeinicio/mig-eeinicio.component';
import { MIGDatosUsuarioComponent } from './Pages/MIG/mig-datos-usuario/mig-datos-usuario.component';
import { PRONATDatosTecnicoComponent } from './Pages/PRONAT/pronat-datos-tecnico/pronat-datos-tecnico.component';
import { CatPerfilAcademicoComponent } from './Pages/PRONAT/cat-perfil-academico/cat-perfil-academico.component';
import { PRONATADDTecnicoComponent } from './Pages/PRONAT/pronat-add-tecnico/pronat-add-tecnico.component';
import { PRONATDatosProductorComponent } from './Pages/PRONAT/pronat-datos-productor/pronat-datos-productor.component';
import { PRONATTECListaProdComponent } from './Pages/PRONAT/pronat-tec-lista-prod/pronat-tec-lista-prod.component';
import { PRONATTECListaProdAsigInstrumComponent } from './Pages/PRONAT/pronat-tec-lista-prod-asig-instrum/pronat-tec-lista-prod-asig-instrum.component';
import { PRONATAsignacionTecnicoProductorComponent } from './Pages/PRONAT/pronat-asignacion-tecnico-productor/pronat-asignacion-tecnico-productor.component';
import { PRONATCatCargoTecnicoComponent } from './Pages/PRONAT/pronat-cat-cargo-tecnico/pronat-cat-cargo-tecnico.component';
import { PRONATCatCategoriaCultivoComponent } from './Pages/PRONAT/pronat-cat-categoria-cultivo/pronat-cat-categoria-cultivo.component';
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
import { PRONATListaProductoresAsigInstrumComponent } from './Pages/PRONAT/pronat-lista-productores-asig-instrum/pronat-lista-productores-asig-instrum.component';
import { PRONATListaProductoresVerificadosComponent } from './Pages/PRONAT/pronat-lista-productores-verificados/pronat-lista-productores-verificados.component';
import { PRONATListaTecnicosComponent } from './Pages/PRONAT/pronat-lista-tecnicos/pronat-lista-tecnicos.component';
import { CargaInstrumentoMaizComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-maiz/carga-instrumento-maiz/carga-instrumento-maiz.component';
import { PronatActualizaTecnicoMasivoComponent } from './Pages/PRONAT/pronat-actualiza-tecnico-masivo/pronat-actualiza-tecnico-masivo.component';
import { PRONATNCEditDatosTecnicoComponent } from './Pages/PRONAT/pronat-nc-edit-datos-tecnico/pronat-nc-edit-datos-tecnico.component';
import { DASHAdminComponent } from './Pages/PRONAT/Dash/dash-admin/dash-admin.component';
import { PRONATAsignacionECAProductorComponent } from './Pages/PRONAT/pronat-asignacion-eca-productor/pronat-asignacion-eca-productor.component';
import { ModalSeleccionCultivoSecundarioComponent } from './Pages/PRONAT/Modales/modal-seleccion-cultivo-secundario/modal-seleccion-cultivo-secundario.component';
import { PRONATReportesNCComponent } from './Pages/Reportes/pronat-reportes-nc/pronat-reportes-nc.component';
import { CargaInstrumentoLecheComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-leche/carga-instrumento-leche/carga-instrumento-leche.component';
import { CargaInstrumentoFrijolComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-frijol/carga-instrumento-frijol/carga-instrumento-frijol.component';
import { CargaInstrumentoMielComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-miel/carga-instrumento-miel/carga-instrumento-miel.component';

// Módulo ADMIN
import { AdminDashboardComponent } from './Pages/ADMIN/admin-dashboard/admin-dashboard.component';
import { AdminUsuariosCrudComponent } from './Pages/ADMIN/admin-usuarios-crud/admin-usuarios-crud.component';
import { AdminRolesCrudComponent } from './Pages/ADMIN/admin-roles-crud/admin-roles-crud.component';
import { AdminReportesComponent } from './Pages/ADMIN/admin-reportes/admin-reportes.component';
import { InstrumentosListComponent } from './Pages/ADMIN/instrumentos/instrumentos-list/instrumentos-list.component';
import { InstrumentosFormComponent } from './Pages/ADMIN/instrumentos/instrumentos-form/instrumentos-form.component';
import { InstrumentosAsignacionesComponent } from './Pages/ADMIN/instrumentos/instrumentos-asignaciones/instrumentos-asignaciones.component';
import { InstrumentosReportesComponent } from './Pages/ADMIN/instrumentos/instrumentos-reportes/instrumentos-reportes.component';
import { AdminDiagnosticadorComponent } from './Pages/ADMIN/admin-diagnosticador/admin-diagnosticador.component';
import { CargaInstrumentoMielMeliponinaComponent } from './Pages/PRONAT-INSTRUMENTOS/indicador-miel/carga-instrumento-miel-meliponina/carga-instrumento-miel-meliponina.component';
import { PronatDiagnosticoProductoresComponent } from './Pages/PRONAT/pronat-diagnostico-productores/pronat-diagnostico-productores.component';



const routes: Routes = [{
  path: '',
  component: LayoutComponent,
  children: [

    { path: '', component: InicioComponent, pathMatch: "full" },

    { path: 'MIG_SinPermiso', component: MIGSinPermisoComponent, canActivate: [AuthGuard], data: { name: 'MIG_SinPermiso' } },



    { path: 'Inicio', component: InicioComponent, canActivate: [AuthGuard], data: { name: 'Inicio' } },
    { path: 'MIG_TecnicoInicio', component: MIGTecnicoInicioComponent, canActivate: [AuthGuard], data: { name: 'MIG_TecnicoInicio' } },
    { path: 'MIG_NCInicio', component: MIGNCInicioComponent, canActivate: [AuthGuard], data: { name: 'MIG_NCInicio' } },
    { path: 'MIG_EEInicio', component: MIGEEInicioComponent, canActivate: [AuthGuard], data: { name: 'MIG_EEInicio' } },
    { path: 'MIG_DatosUsuario', component: MIGDatosUsuarioComponent, canActivate: [AuthGuard], data: { name: 'MIG_DatosUsuario' } },
    { path: 'MIG_RegistroUsuarios', component: MIGRegistroUsuariosComponent, canActivate: [AuthGuard], data: { name: 'MIG_RegistroUsuarios' } },
    { path: 'MIG_RecuperarPAssword', component: MIGRecuperarPAsswordComponent, canActivate: [AuthGuard], data: { name: 'MIG_RecuperarPAssword' } },
  { path: 'MIG_GestionUsuarios', component: MIGGestionUsuariosComponent, canActivate: [AuthGuard], data: { name: 'MIG_GestionUsuarios', reuse: true } },
  { path: 'MIG_GestionrolesUsuario', component: MIGGestionrolesUsuarioComponent, canActivate: [AuthGuard], data: { name: 'MIG_GestionrolesUsuario', reuse: true } },
    { path: 'PRONAT_DatosTecnico', component: PRONATDatosTecnicoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_DatosTecnico' } },
  { path: 'PRONAT_TEC_ListaProd', component: PRONATTECListaProdComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_TEC_ListaProd', reuse: true } },
  { path: 'PRONAT_TEC_ListaProdAsigInstrum', component: PRONATTECListaProdAsigInstrumComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_TEC_ListaProdAsigInstrum', reuse: true } },
  { path: 'PRONAT_TEC_AsigMasivaECA', component: PRONATTECAsigMasivaECAComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_TEC_AsigMasivaECA', reuse: true } },
    { path: 'PRONAT_DASH_Admin', component: PRONATDASHAdminComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_DASH_Admin' } },
    { path: 'PRONAT_DatosProductor', component: PRONATDatosProductorComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_DatosProductor' } },
    { path: 'PRONAT_ADD_Productor', component: PRONATDatosProductorComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ADD_Productor' } },
    { path: 'PRONAT_AsignacionTecnicoProductor', component: PRONATAsignacionTecnicoProductorComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_AsignacionTecnicoProductor' } },
    { path: 'PRONAT_TableroTecnico', component: PRONATTableroTecnicoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_TableroTecnico' } },
    { path: 'PRONAT_Tablero_EE', component: PRONATTableroEEComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_Tablero_EE' } },
    { path: 'PRONAT_TableroNC', component: PRONATTableroNCComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_TableroNC' } },
    { path: 'PRONAT_Reportes', component: PRONATReportesComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_Reportes' } },
  { path: 'PRONAT_GestionECAS', component: PRONATGestionECASComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_GestionECAS', reuse: true } },
  { path: 'Cat_PerfilAcademico', component: CatPerfilAcademicoComponent, canActivate: [AuthGuard], data: { name: 'Cat_PerfilAcademico', reuse: true } },
  { path: 'PRONAT_CatCargoTecnico', component: PRONATCatCargoTecnicoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatCargoTecnico', reuse: true } },
  { path: 'PRONAT_CatCategoriaCultivo', component: PRONATCatCategoriaCultivoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatCategoriaCultivo', reuse: true } },
  { path: 'PRONAT_CatCicloAsignacion', component: PRONATCatCicloAsignacionComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatCicloAsignacion', reuse: true } },
  { path: 'PRONAT_CatCicloProductivo', component: PRONATCatCicloProductivoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatCicloProductivo', reuse: true } },
  { path: 'PRONAT_CatCultivoSistema', component: PRONATCatCultivoSistemaComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatCultivoSistema', reuse: true } },
  { path: 'PRONAT_CatEstatusOperacion', component: PRONATCatEstatusOperacionComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatEstatusOperacion', reuse: true } },
  { path: 'PRONAT_CatProgramaPertenencia', component: PRONATCatProgramaPertenenciaComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatProgramaPertenencia', reuse: true } },
  { path: 'PRONAT_CatRegimenHidrico', component: PRONATCatRegimenHidricoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatRegimenHidrico', reuse: true } },
  { path: 'PRONAT_CatRegion', component: PRONATCatRegionComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatRegion', reuse: true } },
  { path: 'PRONAT_CatRegionEntidad', component: PRONATCatRegionEntidadComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_CatRegionEntidad', reuse: true } },
  { path: 'PRONAT_EE_ListaTEcnicos', component: PRONATEEListaTEcnicosComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_EE_ListaTEcnicos', reuse: true } },
    { path: 'PRONAT_ADD_Tecnico', component: PRONATADDTecnicoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ADD_Tecnico' } },
    { path: 'PRONAT_TEC_DASH', component: PRONATTECDASHComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_TEC_DASH' } },
    { path: 'PRONAT_EE_DASH', component: PRONATEEDASHComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_EE_DASH' } },
    { path: 'PRONAT_NC_DASH', component: PRONATNCDASHComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_NC_DASH' } },
    { path: 'PRONAT_EE_EstatusAvanceTecnico', component: PRONATEEEstatusAvanceTecnicoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_EE_EstatusAvanceTecnico' } },
    { path: 'PRONAT_MapeoProductor', component: PRONATMapeoProductorComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_MapeoProductor' } },
  { path: 'PRONAT_GestionPeriodosInstrumento', component: PRONATGestionPeriodosInstrumentoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_GestionPeriodosInstrumento', reuse: true } },
    { path: 'PRONAT_DatosECA', component: PRONATDatosECAComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_DatosECA' } },



  { path: 'PRONAT_ListaProductoresVerificados', component: PRONATListaProductoresVerificadosComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ListaProductoresVerificados', reuse: true } },
  { path: 'PRONAT_ListaProductoresAsigInstrum', component: PRONATListaProductoresAsigInstrumComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ListaProductoresAsigInstrum', reuse: true } },
  { path: 'PRONAT_ListaTecnicos', component: PRONATListaTecnicosComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ListaTecnicos', reuse: true } },
    { path: 'PRONAT_NC_Edit_Datos_Tecnico', component: PRONATNCEditDatosTecnicoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_NC_Edit_Datos_Tecnico' } },
    { path: 'PRONAT_InstrumentoMaiz/:idInstrumento/:iCveInstrumentoAsignacion', component: CargaInstrumentoMaizComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_InstrumentoMaiz' } },
    { path: 'PRONAT_InstrumentoLeche/:idInstrumento/:iCveInstrumentoAsignacion', component: CargaInstrumentoLecheComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_InstrumentoLeche' } },
    { path: 'PRONAT_InstrumentoFrijol/:idInstrumento/:iCveInstrumentoAsignacion', component: CargaInstrumentoFrijolComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_InstrumentoFrijol' } },
    { path: 'PRONAT_InstrumentoMiel/:idInstrumento/:iCveInstrumentoAsignacion', component: CargaInstrumentoMielComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_InstrumentoMiel' } },
    { path: 'PRONAT_InstrumentoMielMeliponina/:idInstrumento/:iCveInstrumentoAsignacion', component: CargaInstrumentoMielMeliponinaComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_InstrumentoMielMeliponina' } },

    { path: 'PRONAT_ActualizaMasivoTecnico', component: PronatActualizaTecnicoMasivoComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ActualizaMasivoTecnico' } },
    { path: 'PRONAT_AsignacionECAProductor', component: PRONATAsignacionECAProductorComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_AsignacionECAProductor' } },
    { path: 'DASHAdmin', component: DASHAdminComponent, canActivate: [AuthGuard], data: { name: 'DASHAdmin' } },
    { path: 'PRONAT_SeleccionCultivoSecundario', component: ModalSeleccionCultivoSecundarioComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_SeleccionCultivoSecundario' } },
    { path: 'PRONAT_ReportesNC', component: PRONATReportesNCComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_ReportesNC' } },

    // Rutas del Módulo ADMIN (Solo iCveRol = 0)
    { path: 'AdminDashboard', component: AdminDashboardComponent, canActivate: [AuthGuard], data: { name: 'AdminDashboard' } },
    { path: 'AdminUsuarios', component: AdminUsuariosCrudComponent, canActivate: [AuthGuard], data: { name: 'AdminUsuarios' } },
    { path: 'AdminRoles', component: AdminRolesCrudComponent, canActivate: [AuthGuard], data: { name: 'AdminRoles' } },
    { path: 'AdminReportes', component: AdminReportesComponent, canActivate: [AuthGuard], data: { name: 'AdminReportes' } },
    { path: 'AdminDiagnosticador', component: AdminDiagnosticadorComponent, canActivate: [AuthGuard], data: { name: 'AdminDiagnosticador' } },
    
    // Rutas de Instrumentos
    { path: 'InstrumentosList', component: InstrumentosListComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosList' } },
    { path: 'InstrumentosForm', component: InstrumentosFormComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosForm' } },
    { path: 'InstrumentosAsignaciones', component: InstrumentosAsignacionesComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosAsignaciones' } },
    { path: 'InstrumentosReportes', component: InstrumentosReportesComponent, canActivate: [AuthGuard], data: { name: 'InstrumentosReportes' } },

    // Diagnóstico de Productores (Sistema de Corrección de Relaciones)
    { path: 'PRONAT_DiagnosticoProductores', component: PronatDiagnosticoProductoresComponent, canActivate: [AuthGuard], data: { name: 'PRONAT_DiagnosticoProductores', reuse: true } },

  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LayoutRoutingModule { }



