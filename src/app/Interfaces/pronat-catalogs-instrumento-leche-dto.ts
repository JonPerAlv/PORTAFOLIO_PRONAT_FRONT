export interface CampanasZoosanitariasDTO {
  iIdCampanasZoosanitarias: number;
  cDescCampanasZoosanitarias: string;
  bActivo: boolean;
}

export interface CanalComercializacionDTO {
  iIdCanalComercializacion: number;
  cDescCanalComercializacion: string;
  bActivo: boolean;
}

export interface MetodoReproduccionDTO {
  iIdMetodoReproduccion: number;
  cDescMetodoReproduccion: string;
  bActivo: boolean;
}

export interface PracticasLecheDTO {
  iIdPracticaLeche: number;
  cDescPracticaLeche: string;
  bActivo: boolean;
}

export interface RazasHatoDTO {
  iIdRazasHato: number;
  cDescRazasHato: string;
  bActivo: boolean;
}

export interface RegimenAgrarioLecheDTO {
  iIdRegimenAgrarioLeche: number;
  cDescRegimenAgrarioLeche: string;
  bActivo: boolean;
}

export interface RegimenPropiedadDTO {
  iIdRegimenPropiedad: number;
  cDescRegimenPropiedad: string;
  bActivo: boolean;
}

export interface SistemaAlimentacionDTO {
  iIdSistemaAlimentacion: number;
  cDescSistemaAlimentacion: string;
  bActivo: boolean;
}


export interface TipoLecheDTO {
  iIdTipoLeche: number;
  cDescTipoLeche: string;
  bActivo: boolean;
}

export interface AccesoCentroAcopioDTO {
  iCveAccesoCentroAcopio: number;
  cDescAccesoCentroAcopio: string;
  bActivo: boolean;
}

export interface CapacitacionAreaDTO {
  iCveCapacitacionArea: number;
  cDescCapacitacionArea: string;
  bActivo: boolean;
}


export interface CicloProduccionDTO {
  iCveCicloProduccion: number;
  cDescCicloProduccion: string;
  bActivo: boolean;
}

export interface ContenedorLecheDTO {
  iCveContenedorLeche: number;
  cDescContenedorLeche: string;
  bActivo: boolean;
}

export interface DanioEventosClimaticosDTO {
  iCveDanioEventos: number;
  cDescDanioEventos: string;
  bActivo: boolean;
}

export interface InfraestructuraExistenteDTO {
  iCveInfraestructura: number;
  cDescInfraestructura: string;
  bActivo: boolean;
}

export interface InstitucionFinanciamientoDTO {
  iCveInstitucionFin: number;
  cDescInstitucionFin: string;
  bActivo: boolean;
}


export interface MaquinariaEquipoPecuarioDTO {
  iCveMaquinariaEquipo: number;
  cDescMaquinariaEquipo: string;
  bActivo: boolean;
}


export interface MedioTransporteLecheDTO {
  iCveMedioTransporteLeche: number;
  cDescMedioTransporteLeche: string;
  bActivo: boolean;
}


export interface NecesidadEquipoDTO {
  iCveNecesidadEquipo: number;
  cDescNecesidadEquipo: string;
  bActivo: boolean;
}

export interface NecesidadInfraestructuraDTO {
  iCveNecesidadInfraestructura: number;
  cDescNecesidadInfraestructura: string;
  bActivo: boolean;
}

export interface PeriodoPlagasDTO {
  iCvePeriodoPlagas: number;
  cDescPeriodoPlagas: string;
  bActivo: boolean;
}

export interface ServicioCrediticioDTO {
  iCveServicioCrediticio: number;
  cDescServicioCrediticio: string;
  bActivo: boolean;
}

export interface ServicioUPPDTO {
  iCveServicioUPP: number;
  cDescServicioUPP: string;
  bActivo: boolean;
}

export interface SistemaRiegoDTO {
  iCveSistemaRiego: number;
  cDescSistemaRiego: string;
  bActivo: boolean;
}

export interface TipoApoyoDTO {
  iCveTipoApoyo: number;
  cDescTipoApoyo: string;
  bActivo: boolean;
}


export interface TipoOrdenaDTO {
  iIdTipoOrdena: number;
  cDescTipoOrdena: string;
  bActivo: boolean;
}


export type PRONAT_INST_LECHE_Cat_GeneroDTO = { iIdGenero: number; cDescGenero: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_AsociacionDTO = { iIdAsociacion: number; cDescAsociacion: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_ActividadExtraDTO = { iIdActividadExtra: number; cDescActividadExtra: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_SistemaPastoreoDTO = { iIdSistemaPastoreo: number; cDescSistemaPastoreo: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_ProductoDTO = { iIdProducto: number; cDescProducto: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_TipoOrdenadoraDTO = { iIdTipoOrdenadora: number; cDescTipoOrdenadora: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_InfraestructuraDTO = { iIdInfraestructura: number; cDescInfraestructura: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_FuenteAguaAgrDTO = { iIdFuenteAguaAgr: number; cDescFuenteAguaAgr: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_FuenteAguaGanDTO = { iIdFuenteAguaGan: number; cDescFuenteAguaGan: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_YesNoDTO = { iIdYesNo: number; cDescYesNo: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_TenenciaTanqueDTO = { iIdTenenciaTanque: number; cDescTenenciaTanque: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_IdentificacionAnimalesDTO = { iIdIdentificacionAnimales: number; cDescIdentificacionAnimales: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_TipoRegistroDTO = { iIdTipoRegistro: number; cDescTipoRegistro: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_MetodoReproductivoDTO = { iIdMetodoReproductivo: number; cDescMetodoReproductivo: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_QuienInseminaDTO = { iIdQuienInsemina: number; cDescQuienInsemina: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_RealizaEmpadreDTO = { iIdRealizaEmpadre: number; cDescRealizaEmpadre: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_TipoSuplementacionDTO = { iIdTipoSuplementacion: number; cDescTipoSuplementacion: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_CampanaZoosanitariaDTO = { iIdCampanaZoosanitaria: number; cDescCampanaZoosanitaria: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_EnfermedadTrastornoDTO = { iIdEnfermedadTrastorno: number; cDescEnfermedadTrastorno: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_PracticaOrdenaDTO = { iIdPracticaOrdena: number; cDescPracticaOrdena: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_DiagnosticoMastitisDTO = { iIdDiagnosticoMastitis: number; cDescDiagnosticoMastitis: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_CausaDesechoDTO = { iIdCausaDesecho: number; cDescCausaDesecho: string, bActivo: boolean; };
export type PRONAT_INST_LECHE_Cat_BioinsumosDTO = { iIdBioinsumos: number; cDescBioinsumos: string, bActivo: boolean; };


//MultiSeleccion

export interface InstrumentoLecheCausaDesechoDTO {
    iIdInstrumentoLecheCausaDesecho: number;
    iIdInstrumentoLeche: number;
    iIdCausaDesecho: number;
}

export interface InstrumentoLecheDiagnosticoMastitisDTO {
    iIdInstrumentoLecheDiagnosticoMastitis: number;
    iIdInstrumentoLeche: number;
    iIdDiagnosticoMastitis: number;
}

export interface InstrumentoLecheEnfermedadTrastornoDTO {
    iIdInstrumentoLecheEnfermedadTrastorno: number;
    iIdInstrumentoLeche: number;
    iIdEnfermedadTrastorno: number;
}

export interface InstrumentoLecheInfraestructuraDTO {
    iIdInstrumentoLecheInfraestructura: number;
    iIdInstrumentoLeche: number;
    iIdInfraestructura: number;
}

export interface InstrumentoLechePracticaOrdenaDTO {
    iIdInstrumentoLechePracticaOrdena: number;
    iIdInstrumentoLeche: number;
    iIdPracticaOrdena: number;
}

export interface InstrumentoLecheProductoDTO {
    iIdInstrumentoLecheProducto: number;
    iIdInstrumentoLeche: number;
    iIdProducto: number;
}

export interface InstrumentoLecheTipoRegistroDTO {
    iIdInstrumentoLecheTipoRegistro: number;
    iIdInstrumentoLeche: number;
    iIdTipoRegistro: number;
}

export interface InstrumentoLecheTipoSuplementacionDTO {
    iIdInstrumentoLecheTipoSuplementacion: number;
    iIdInstrumentoLeche: number;
    iIdTipoSuplementacion: number;
}

export interface OtrosIngresosDTO {
  iIdOtrosIngresos: number;
  cDescOtrosIngresos: string;
  bActivo: boolean;
}