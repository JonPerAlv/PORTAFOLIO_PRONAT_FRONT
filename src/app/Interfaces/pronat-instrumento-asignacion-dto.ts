export interface PRONATInstrumentoAsignacionDTO {
  iCveInstrumentoAsignacion?: number;
  iCveProductor: number;
  iCveInstrumentoProgramacion: number;
  iIdInstrumento: number;
  iCveTecnicoSnapshot: number;
  iCveEcaSnapshot: number;
  iCvePredioSnapshot: number;
  bActivo?: boolean;
  dFechaRegistro?: Date | string;
  dFechaUltimaActualizacion?: Date | string;
  iCveUsuarioRegistro: number;
  iCveUsuarioUltimaActualizacion?: number;
}
