export interface PRONATTecnicoDTO {
  iCveTecnico?: number;
  cREGION_SADER?: number;
  iCveEntidadFederativa?: number;
  iCveMunicipio?: number;
  iCveCultivoSistema?: number;
  iCveTecnicoCargo?: number;
  iCvePerfilAcademico?: number;
  cPrimerApellido?: string;
  cSegundoApellido?: string;
  cNombre?: string;
  cCURP?: string;
  cTelefono?: string;
  cEmail?: string;
  dFechaIngreso?: Date | string;
  iCveEstatusOperacion?: number;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: Date | string;
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: Date | string;
}
