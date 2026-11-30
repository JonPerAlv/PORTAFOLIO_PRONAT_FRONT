export interface PRONATECADTO {
   iCveECA?: number;
  cCveECA_SADER?: string;
  cCveECA_PRONAT?: string;
  iCveEntidadFederativa?: number;
  iCveMunicipio?: number;
  iCveCategoriaCultivo?: number;
  iCveCultivoSistema?: number;
  iCveCicloProductivo?: number;
  iCveRegimenHidrico?: number;
  cLocalidad?: string;
  fLatitud?: number;
  fLongitud?: number;
  fSuperficie?: number;
  fTerritorioFuncional?: number;
  bProductorInovador?: boolean; // ← revisa si debe ser 'Innovador'
  cNombreECA?: string;
  iCveEstatusOperacion?: number;
  dFechaCreacion?: Date | string; // o Date si usas objetos Date
  dFechaBaja?: Date | string;
  cMotivoBaja?: string;
  cDetalleBioInsumos?: string;
  cDetalleGermoplasma?: string;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: string;
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: string;
}
