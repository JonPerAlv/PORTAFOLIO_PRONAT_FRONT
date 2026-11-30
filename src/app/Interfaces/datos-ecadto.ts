export interface DatosECADTO {
    iCveECA?: number;
    cCveECA_SADER?: string;
    cCveECA_PRONAT?: string;
    iCveEntidadFederativa?: number;
    cDescEntidadFederativa?: string;
    iCveMunicipio?: number;
    cDescMunicipio?: string;
    fLatitud?: number;
    fLongitud?: number;
    iCveUsuarioRegistro?: number;
    dFechaRegistro?: Date; // o Date, dependiendo de cómo lo manejes
    iCveUsuarioUltimaActualizacion?: number;
    dFechaUltimaActualizacion?: Date; // o Date
    bActivo?: boolean;
  }
  