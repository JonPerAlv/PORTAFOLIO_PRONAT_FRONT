import { PRONATTecnicoDTO } from "./pronat-tecnico-dto";

export interface CambioPRONATTecnicoECASDTO {

    tecnicoOrigen?:PRONATTecnicoDTO
    tecnicodestino?:PRONATTecnicoDTO
    iCveECA?:number
    iCveUsuarioRegistro:number
}
