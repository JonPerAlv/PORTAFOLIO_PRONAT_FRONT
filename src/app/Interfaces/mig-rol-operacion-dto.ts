export interface MIGRolOperacionDTO {
  iCveRolOperacion?: number;
  iCveRol?: number;
  iCvePagina?: number;
  bAcceso?: boolean;
  bConsulta?: boolean;
  bRegistro?: boolean;
  bActualizacion?: boolean;
  bObservaciones?: boolean;
  bReportes?: boolean;
  dFechaRegistro?: Date;
  dFechaUltimaActualizacion?: Date;
  iCveUsuarioRegistro?: number;
  iCveUsuarioUltimaActualizacion?: number;
}
