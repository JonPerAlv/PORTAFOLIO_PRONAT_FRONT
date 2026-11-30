export interface PRONATLeerPredioActivoXProductorDTO {

    iCveProductor?: number;
    iCveRegistro?: number;
    iCvePredio?: number;
    iCveEntidadFederativa?: number;
    cDescEntidadFederativa?: string;
    iCveMunicipio?: number;
    cDescMunicipio?: string;
    iCveCategoriaCultivo?: number;
    cDescCategoriaCultivo?: string;
    iCveCultivoSistema?: number;
    cDescCultivoSistema?: string;
    iCveRegimenHidrico?: number;
    cDescRegimenHidrico?: string;
    cLocalidad_Comunidad?: string;
    fSuperficie?: number;
    fLatitud?: number;
    fLongitud?: number;
    cTelefono?: string;
    iNumeroCabezasGanado?: number;
    iNumColmenas?: number;
    iCveEstatusOperacion?: number;
    iCveUsuarioRegistro?: number;
    dFechaRegistro?: Date;
    iCveUsuarioUltimaActualizacion?: number;
    dFechaUltimaActualizacion?: Date;
}
