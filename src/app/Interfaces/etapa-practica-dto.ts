import { CatEtapaDTO } from "./pronat-cat-etapa-dto";
import { CatInsumoDTO } from "./pronat-cat-insumo-dto";
import { CatMesesDTO } from "./pronat-cat-meses-dto";
import { CatPracticaDTO } from "./pronat-cat-practica-dto";
import { CatTipoManejoDTO } from "./pronat-cat-tipo-manejo-dto";
import { CatUnidadDTO } from "./pronat-cat-unidad-dto";

export interface IEtapaPreacticaDTO {
    iIdEtapaPractica: number;
    iIdInstrumentoMaiz: number;
    iIdEtapa: number;
    iIdPractica: number;
    iIdTipoManejo: number;
    iIdInsumo: number;
    cOtrosInsumos: string;
    iCantidadAplicada: number;
    iIdUnidad: number;
    iJornalServicio: number;
    iIdMes: number;
    etapa: CatEtapaDTO;
    insumo: CatInsumoDTO;
    mes: CatMesesDTO;
    practica: CatPracticaDTO;
    tipoManejo: CatTipoManejoDTO;
    unidad: CatUnidadDTO;

}