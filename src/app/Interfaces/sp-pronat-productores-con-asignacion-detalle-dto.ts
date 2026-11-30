export interface SPPronatProductoresConAsignacionDetalleDTO {
    // Datos del Técnico
    iCveTecnico?: number;
    cNombreTecnico?: string;
    cCURPTecnico?: string;

    // Datos del Productor
    iCveProductor?: number;
    cNombreProductor?: string;
    cCURPProductor?: string;

    // Cultivo del Productor (lo que tiene registrado)
    iCveCultivoSistemaProductor?: number;
    cDescCultivoSistemaProductor?: string;
    iCveCategoriaCultivoProductor?: number;
    cDescCategoriaCultivoProductor?: string;

    // Ubicación
    cEstado?: string;
    cMunicipio?: string;

    // Estatus de Asignación (desde PRONAT_InstrumentoAsignacion)
    iCveCatEstatusAsignacion?: number;
    cDescEstatusAsignacion?: string;

    // Datos básicos de asignación
    cEstatusAsignacion?: string;
    iCveCicloAsignacion?: number;
    iAnioCiclo?: number;
    iMesCiclo?: number;

    // Cultivo del Instrumento Asignado (puede ser diferente al del productor)
    cDescCultivoSistema?: string;
    cDescCategoriaCultivo?: string;
    iCveCultivoSistema: number;

    // Datos del Instrumento
    iIdInstrumento: number;
    iCveInstrumentoAsignacion: number;

    // Subtipo de Miel
    iIdProductoSubTipo?: number;
    cDescProductoSubTipo?: string;
    tipoSistema: number;
}
