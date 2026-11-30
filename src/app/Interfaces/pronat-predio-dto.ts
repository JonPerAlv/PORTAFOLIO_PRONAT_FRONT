export interface PRONATPredioDTO {
  iCvePredio?: number;
  iCveEntidadFederativa?: number;
  iCveMunicipio?: number;
  iCveCultivoSistema?: number;
  iCveRegimenHidrico?: number;
  cLocalidad_Comunidad?: string;
  fSuperficie?: number;
  fLatitud?: number;
  fLongitud?: number;
  cTelefono?: string;
  iCveEstatusOperacion?: number;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: Date | string;
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: Date | string;
}
