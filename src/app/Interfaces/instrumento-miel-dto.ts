import { IInstrumentoMielProductosDTO, IInstrumentoMielServiciosDTO } from "./pronat-catalogs-instrumento-miel-dto";

export interface IInstrumentoMielDTO {
    iIdInstrumentoMiel: number;
    iColoniasProduccion: number;
    iColoniasCrecimiento: number;
    fRendimientoColonia: number;
    fCostoProduccion: number;
    iProductosValorAgregado: number;
    fUtilidadGenerada: number;
    fRelacionBenefiicoCosto: number;
    iEmpleosPagados: number;
    iPersonasNoRemuneradas: number;
    iHombresParticipan: number;
    iMujeresParticipan: number;
    iHombresPoblacionIndigena: number;
    iMujeresPoblacionIndigena: number;
    iHombresJovenes: number;
    iMujeresJovenes: number;
    iIdProductoSubTipo: number;
    cJustificacionRendimiento: string;
    iIdProductos: number[];
    pronaT_InstrumentoMielProductos: IInstrumentoMielProductosDTO[];
    iIdServicios: number[];
    pronaT_InstrumentoMielServicios: IInstrumentoMielServiciosDTO[];
}