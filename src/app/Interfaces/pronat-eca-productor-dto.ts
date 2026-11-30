export interface PRONATECAPRODUCTORDTO {
  iCveRegistro?: number;
  iCveECA?: number;
  iCveProductor?: number;
  dFechaInicioParticipacion?: Date | string;  // Accepts Date object or ISO string
  dFechaBajaParticipacion?: Date | string;    // Accepts Date object or ISO string
  iCveEstatusOperacion?: number;
  iCveUsuarioRegistro?: number;
  dFechaRegistro?: Date | string;
  iCveUsuarioUltimaActualizacion?: number;
  dFechaUltimaActualizacion?: Date | string;
}
