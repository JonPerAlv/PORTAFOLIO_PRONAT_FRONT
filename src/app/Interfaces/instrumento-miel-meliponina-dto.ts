import { number } from "echarts";
import { IInstrMielMeliTratDentroDTO, IInstrMielMeliTratFueraDTO, IInstrumentoMielMeliponinaEspecieDTO, IInstrumentoMielMeliponinaPracticasAgroecologicasDTO } from "./pronat-catalogs-instrumento-miel-dto";

export interface IInstrumentoMielMeliponinaDTO {
    iIdInstMielMeliponina: number;
    iIdInstrumentoMiel: number;
    iIdTipoMeliponario: number;
    iIdUbicacionMeliponario: number;
    bEfectoAgroquimico: boolean;
    iIdPresenciaAgroquimico: number;
    bBitacoraMiel: boolean;
    bPerdidaColonia: boolean;
    iIdIncrementaColonia: number;
    bDivisionColonia: boolean;
    bExtraccionColonia: boolean;
    bTrampeoColonia: boolean;
    bAlimentaAbeja: boolean;
    bAlimentacionEnergetica: boolean;
    bAlimentacionProteica: boolean;
    iIdPlaga: number;
    bUsaProdQuimicos: boolean;
    bUsaProdNaturales: boolean;
    bMetodoDiagnosticoCria: boolean;
    bMetodoDiagnosticoAbeja: boolean;
    bRutinaPrevencionPlaga: boolean;
    bAlasDeformes: boolean;
    bComportamientoAtipico: boolean;
    bCeldaCaracInusual: boolean;
    iIdTratamientoDentro: number;
    iIdTratamientoFuera: number;
    iIdsTratamientosDentro: number[];
    iIdsTratamientosFuera: number[];
    pronaT_InstrumentoMielMeliponinaPracticasAgroecologicas: IInstrumentoMielMeliponinaPracticasAgroecologicasDTO[];
    pronaT_InstrumentoMielMeliponinaEspecie: IInstrumentoMielMeliponinaEspecieDTO[];
    pronaT_InstrMielMeliTratDentro: IInstrMielMeliTratDentroDTO[];
    pronaT_InstrMielMeliTratFuera: IInstrMielMeliTratFueraDTO[];
    
}