// Interfaces que reflejan exactamente los nombres de columnas devueltas por los SPs

// Resultado de PRONAT_DIAGNOSTICO_General
export interface DiagnosticoGeneralSP {
  iTotalProductores: number;
  iProductoresActivos: number;
  iProductoresActivosConTecnicoActivo: number;
  iProductoresActivosConTecnicoInactivo: number;
  iProductoresSinTecnico: number;
  iProductoresSinECA: number;
  iProductoresEnMultiplesECAs: number;
  iProductoresSinPredio: number;
  iProductoresMultiplesRelacionesActivas: number;
  iProductoresECANoCoincideTecnico: number;
  iTotalTecnicos: number;
  iTecnicosConProblemas: number;
  iTotalECAs: number;
  iECAsConProblemas: number;
}

// Resultado de PRONAT_DIAGNOSTICO_Productores (lista)
export interface DiagnosticoProductorSP {
  iCveProductor: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cDescEntidadFederativa?: string;
  cDescMunicipio?: string;
  cTipoProblema?: string;
}

// Resultado de PRONAT_DIAGNOSTICO_Productores_CVE (detalle)
export interface DiagnosticoProductorDetalleSP {
  iCveProductor: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cDescEntidadFederativa?: string;
  cDescMunicipio?: string;
  cDescEstatusOperacion?: string;
  iSinECA?: number;
  iSinTecnico?: number;
  iNumeroECAs?: number;
  iSinPredio?: number;
  iNumeroRelacionesTecnico?: number;
  cECAsAsignadas?: string;
  cTecnicosAsignados?: string;
}

// Resultado de PRONAT_DIAGNOSTICO_ECAs (lista)
export interface DiagnosticoECASP {
  iCveECA: number;
  cCveECA_SADER?: string;
  cNombreECA?: string;
  cDescEntidadFederativa?: string;
  cDescMunicipio?: string;
  iNumeroTecnicos?: number;
  iNumeroProductores?: number;
  iProductoresSinTecnico?: number;
  iProductoresTecnicoNoCoincide?: number;
}

// Resultado de PRONAT_DIAGNOSTICO_ECAs_CVE (detalle ECA)
export interface DiagnosticoECADetalleSP {
  iCveECA: number;
  cCveECA_SADER?: string;
  cNombreECA?: string;
  cDescEntidadFederativa?: string;
  cDescMunicipio?: string;
  cDescEstatusOperacion?: string;
  iNumeroTecnicos?: number;
  iNumeroProductores?: number;
  iProductoresSinTecnico?: number;
  iProductoresTecnicoNoCoincide?: number;
  cTecnicosAsignados?: string;
}

// Resultado de PRONAT_DIAGNOSTICO_ECAs_Detalle (productores en una ECA)
export interface DiagnosticoECAProductorSP {
  iCveProductor: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cTipoProblema?: string;
}

// Resultado de PRONAT_DIAGNOSTICO_Tecnicos (lista)
export interface DiagnosticoTecnicoSP {
  iCveTecnico: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cEmail?: string;
  cDescEntidadFederativa?: string;
  cDescMunicipio?: string;
  iNumeroECAs?: number;
  iNumeroProductores?: number;
  iProductoresECANoCoincide?: number;
}

// Resultado de PRONAT_DIAGNOSTICO_Tecnicos_CVE (detalle técnico)
export interface DiagnosticoTecnicoDetalleSP {
  iCveTecnico: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cEmail?: string;
  cDescEntidadFederativa?: string;
  cDescMunicipio?: string;
  iNumeroECAs?: number;
  iNumeroProductores?: number;
  iProductoresECANoCoincide?: number;
  cECAsAsignadas?: string;
}

// Resultado de PRONAT_DIAGNOSTICO_Tecnicos_Detalle (productores de un técnico)
export interface ProductorTecnicoProblemaSP {
  iCveProductor: number;
  cNombreCompleto?: string;
  cCURP?: string;
  cECAProductor?: string;
  cECAsTecnico?: string;
  cTipoProblema?: string;
}

// DTO para asignación rápida de productor a ECA (legacy)
export interface AsignacionRapidaECADTO {
  iCveProductor: number;
  cTextoECA: string; // Puede ser ID o nombre
  iCveUsuario: number;
}
