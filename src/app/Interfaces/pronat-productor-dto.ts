export interface PRONATProductorDTO {
  iCveProductor?: number;
  iCveEntidadFederativa?: number;
  iCveMunicipio?: number;
  cPrimerApellido?: string;
  cSegundoApellido?: string;
  cNombre: string;  // Required (non-nullable in C#)
  cSexo?: string;
  cCURP?: string;
  cLocalidad_Comunidad?: string;
  iCveRegimenAgrario?: number;

  iCveEstatusOperacion?: number;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: Date | string;
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: Date | string;

  bSemillaEspecial?: boolean;
  iCveTipoComercializacion?: number;
}
