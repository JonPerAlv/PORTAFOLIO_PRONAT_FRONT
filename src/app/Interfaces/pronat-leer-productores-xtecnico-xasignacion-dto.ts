export interface PRONATLeerProductoresXTecnicoXAsignacionDTO {
    iCveTecnico?: number;
    iCveProductor?: number;
    iCveEntidadFederativa?: number;
    cDescEntidadFederativa?: string;
    iCveMunicipio?: number;
    cDescMunicipio?: string;
    cPrimerApellido?: string;
    cSegundoApellido?: string;
    cNombre?: string;
    cSexo?: string;
    cCURP?: string;
    cLocalidad_Comunidad?: string;
    iCveEstatusOperacion?: number;
    cDescEstatusOperacion?: string;
    cTipoEstatusOperacion?: string;
    iCveUsuarioRegistro?: number;
    dFechaRegistro?: Date | string;
    iCveUsuarioUltimaActualizacion?: number;
    dFechaUltimaActualizacion?: Date | string;
    
    // Campos adicionales para manejar la asignación al ciclo
    cAsignadoEnCiclo?: string; // "Inicial", "En Proceso", "Concluido", "Cancelado", "Sin Asignar"
    iCveCatEstatusAsignacion?: number; // 1=Inicial, 2=En Proceso, 3=Concluido, 4=Cancelado
    bActivo?: number; // 1=activo, 0=inactivo (cambiado de boolean a number para coincidir con backend)
    iCveCicloAsignacion?: number;
    iCveRegistro?: number; // Id de la asignación si existe
    iCveInstrumentoAsignacion?: number; // ID de PRONAT_InstrumentoAsignacion
    IdAsignacion?: number; // ID del instrumento asignado
    iCveRolUsuario?: number; // Rol del usuario para validaciones
    dtFechaAsignacion?: Date | string; // Fecha de asignación del instrumento
    
    // Propiedad calculada para nombre completo
    cNombreCompleto?: string;

    // Cultivo del predio del productor (viene del backend)
    iCveCultivoSistemaPredio?: number;
    cDescCultivoSistemaPredio?: string;
    cCultivoSistemaPredio?: string; // alias alternativo
}
