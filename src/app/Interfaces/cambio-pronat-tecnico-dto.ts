import { PRONATTecnicoDTO } from "./pronat-tecnico-dto";

export interface CambioPRONATTecnicoDTO {

    tecnicoOrigen?:PRONATTecnicoDTO
    tecnicodestino?:PRONATTecnicoDTO
    iCveProductor?:number
    iCveUsuarioRegistro:number
}
