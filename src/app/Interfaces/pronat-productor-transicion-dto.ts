export interface PRONATProductorTransicionDTO {
    iCveRegistro?: number;
    iCveProductor?: number;
    iCveCicloProductivo?: number;
    iCveProgramaPertenencia?: number;
    fSuperficieTransicion?: number;
    iCveUsuarioRegistro?: number;
    dFechaRegistro?: Date | string;  // Can be Date object or ISO string
    iCveUsuarioUltimaActualizacion?: number;
    dFechaUltimaActualizacion?: Date | string;  // Can be Date object or ISO string
    bActivo?: boolean;
}
