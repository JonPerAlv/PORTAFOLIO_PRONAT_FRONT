export interface PRONATDASHGetProductoresInAreaPorSexoDTO {

    iCveProductor?: number;
    cCURP?: string;
    cPrimerApellido?: string;
    cSegundoApellido?: string;
    cNombre?: string;
    flatitud?: number;
    flongitud?: number;
    iCveEstatusOperacion?: number;
    iCveEstatusPredio?: number;
    cSexo?: string;
    iCveEntidadFederativa?: number;
    cDescEntidadFederativa?: string;
    iCveMunicipio?: number;
    cDescMunicipio?: string;

     iCveCategoriaCultivo?: number;
    cDescCategoriaCultivo?: string;
    iCveCultivoSistema?: number;
    cDescCultivoSistema?: string;
}
