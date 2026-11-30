import { CatMesesDTO } from "./pronat-cat-meses-dto";
import { PracticasLecheDTO } from "./pronat-catalogs-instrumento-leche-dto";

export interface InstrumentoLechePracticasDTO {
    iIdIntrumentoLechePractica: number;
    iIdInstrumentoLeche: number;
    iIdPractica: number;
    iIdMes: number;
    iIdMesNavigation: CatMesesDTO;
    iIdPracticaNavigation: PracticasLecheDTO;
}