import { IInstrumentoMielApiDTO } from "./instrumento-miel-api-dto";
import { IInstrumentoMielDTO } from "./instrumento-miel-dto";
import { IInstrumentoMielMeliponinaDTO } from "./instrumento-miel-meliponina-dto";

export interface InstrumentoMielApisDTO {
   InstrumentoMiel: IInstrumentoMielDTO; 
   InstrumentoMielApi: IInstrumentoMielApiDTO;
}


export interface InstrumentoMielMeliponinasDTO {
   InstrumentoMiel: IInstrumentoMielDTO; 
   InstrumentoMielMeliponina: IInstrumentoMielMeliponinaDTO;
}
