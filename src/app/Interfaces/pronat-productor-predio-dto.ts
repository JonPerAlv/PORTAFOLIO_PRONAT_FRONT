export interface PRONATProductorPredioDTO {
  iCveRegistro?: number;
  iCveProductor?: number;
  iCvePredio?: number;
  bActivo?: boolean;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: Date | string;  // Accepts both Date object and ISO string
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: Date | string;
}
