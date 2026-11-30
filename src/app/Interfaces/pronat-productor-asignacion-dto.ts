export interface PRONATProductorAsignacionDTO {
    iCveRegistro?: number;
    iCveProductor?: number;
    iCveCicloAsignacion?: number;
    bActivo?: boolean;
    dFechaRegistro?: Date | string;  // Can be Date object or ISO string
    dFechaUltimaActualizacion?: Date | string; 
}
