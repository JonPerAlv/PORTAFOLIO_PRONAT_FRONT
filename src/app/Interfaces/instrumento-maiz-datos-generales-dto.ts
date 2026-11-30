import { DatosGeneralesDTO } from "./datos-generales-dto";
import { IInstrumentoMaizDTO } from "./instrumento-maiz-dto";

export interface IInstrumentoMaizDatosGeneralesDTO {
    datosInstrumento: DatosGeneralesDTO;
    instrumentoMaiz: IInstrumentoMaizDTO;
}