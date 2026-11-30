import { IInstrumentoMielApisMaterialAhumadorDTO, IInstrumentoMielApisPracticasAgroecologicasDTO } from "./pronat-catalogs-instrumento-miel-dto";

export interface IInstrumentoMielApiDTO {
    iIdIntMielApi: number;
    iIdInstrumentoMiel: number;
    iTotalApiarios: number;
    iTotalApiariosTrashumantes: number;
    iColoniasApiarios: number;
    bPerdidasColonias: boolean;
    bRegistroColonias: boolean;
    bReconocimientoBuenasPracticas: boolean;
    bCertificacionBuenasPracticas: boolean;
    bCertificacionOrganica: boolean;
    bDivisionColonias: boolean;
    bAlimentacionComplementariaEnergetica: boolean;
    bAlimentacionComplementariaProteica: boolean;
    bAlimentaAbejasMiel: boolean;
    bCambioReina: boolean;
    bPresenciaVarroa: boolean;
    bPresenciaEscarabajo: boolean;
    bPresenciaPolilla: boolean;
    bPresenciaNosemosois: boolean;
    bPresenciaLoqueAmericana: boolean;
    bPresenciaCriaEsificada: boolean;
    bUsaQuimicos: boolean;
    bUsaNaturales: boolean;
    bAplicaQuimicoMaterial: boolean;
    bAplicaNaturalMaterial: boolean;
    iIdRaza: number;
    iIdPresenciaAgroquimicos: number;
    iIdIncrementoColonia: number;
    iIdTratamientosDentro: number;
    iIdTratamientosFuera: number;
    iIdMateriales: number[];
    iIdPracticas: number[];
    pronaT_InstrumentoMielApisMaterialAhumador: IInstrumentoMielApisMaterialAhumadorDTO[];
    pronaT_InstrumentoMielApisPracticasAgroecologicas: IInstrumentoMielApisPracticasAgroecologicasDTO[];
}


