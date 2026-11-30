export interface MIGUsuariosAccesoDTO {
  iCveRegistro?: number;
  iCveUsuario?: number;
  dFechaUltimoAcceso?: Date;
  token?: string;   // lowercase: coincide con la respuesta real del backend
  Token?: string;   // uppercase: mantenido por compatibilidad (no usar en código nuevo)
  iCveTecnico?: number;
  iCveEstatus?: number;
  iCveRol?: number;
  cDescRol?: string;
  cUsuario?: string;

  iCveEntidadFederativa?: number;
  cDescEntidadFederativa?: string;
  



}
