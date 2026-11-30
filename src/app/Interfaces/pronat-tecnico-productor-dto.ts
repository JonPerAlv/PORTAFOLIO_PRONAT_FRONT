export interface PRONATTecnicoProductorDTO {
  iCveRegistro?: number;
  iCveTecnico?: number;
  iCveProductor?: number;
  bActivo?: boolean;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: Date | string;  // Can be Date object or ISO string
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: Date | string;
}
