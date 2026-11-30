export interface VMIGRolPaginaPermisosDTO {
  iCveRol?: number;
  cDescRol?: string;
  iCveEstatusRol?: number;
  iCveHerramienta?: number;
  cDescHerramienta?: string;
  bActivoHerramienta?: boolean;
  iCvePagina?: number;
  cRuta?: string;
  bActivoPagina?: boolean;
  bAcceso?: boolean;
  bConsulta?: boolean;
  bRegistro?: boolean;
  bActualizacion?: boolean;
  bObservaciones?: boolean;
  bReportes?: boolean;
}
