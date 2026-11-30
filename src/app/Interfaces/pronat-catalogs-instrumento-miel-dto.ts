//Catalogos

export interface EspeciesMeliponinosDTO {
  iIdEspeciesMeliponinos: number;
  cDescEspeciesMeliponinos: string;
  bActivo: boolean;
}

export interface IncrementoColoniaDTO {
  iIdIncrementoColonia: number;
  cDescIncrementoColonia: string;
  bActivo: boolean;
}

export interface LimitesDTO {
  iIdLimite: number;
  iIdSistema: number;
  iIdTipoLimite: number;
  fMinimo: number;
  fMaximo: number;
  bActivo: boolean;
}

export interface TipoLimiteDTO {
  iIdTipoLimite: number;
  cDescTipoLimite: string;
  bActivo: boolean;
}


export interface TipoSistemaDTO {
  iIdTipoSistema: number;
  cDescTipoSistema: string;
  bActivo: boolean;
}


export interface MaterialAhumadorDTO {
  iIdMaterial: number;
  cDescMaterial: string;
  bActivo: boolean;
}

export interface PresenciaAgroquimicosDTO {
  iIdPresenciaAgroquimicos: number;
  cDescPresenciaAgroquimicos: string;
  bActivo: boolean;
}

export interface PrimerColoniaDTO {
  iIdPrimerColonia: number;
  cDescPrimerColonia: string;
  bActivo: boolean;
}

export interface ProductosDTO {
  iIdProducto: number;
  iIdSistema: number;
  cDescProducto: string;
  bActivo: boolean;
}

export interface RazaDTO {
  iIdRaza: number;
  cDescRaza: string;
  bActivo: boolean;
}

export interface ServiciosDTO {
  iIdServicio: number;
  iIdSistema: number;
  cDescServicio: string;
  bActivo: boolean;
}

export interface TipoCajaDTO {
  iIdTipoCaja: number;
  cDescTipoCaja: string;
  bActivo: boolean;
}

export interface TipoMeliponarioDTO {
  iIdTipoMeliponario: number;
  cDescTipoMeliponario: string;
  bActivo: boolean;
}

export interface TratamientosDentroDTO {
  iIdTratamientosDentro: number;
  cDescTratamientosDentro: string;
  bActivo: boolean;
}

export interface TratamientosFueraDTO {
  iIdTratamientosFuera: number;
  cDescTratamientosFuera: string;
  bActivo: boolean;
}

export interface UbicacionMeliponarioDTO {
  iIdUbicacionMeliponario: number;
  cDescUbicacionMeliponario: string;
  bActivo: boolean;
}

export interface PracticasAgroecologicasDTO {
  iIdPractica: number;
  iIdSistema: number;
  cDescPractica: string;
  bActivo: boolean;
}

//Multiseleccion
export interface IInstrumentoMielServiciosDTO {
  iIdInstrumentoMielServicio: number;
  iIdInstrumentoMiel: number;
  iIdServicio: number;
}

export interface IInstrumentoMielProductosDTO {
  iIdInstrumentoMielProducto: number;
  iIdInstrumentoMiel: number;
  iIdProducto: number;
}

export interface IInstrumentoMielApisMaterialAhumadorDTO {
  iIdInstrumentoMielApisMaterialAhumador: number;
  iIdInstrumentoMielApis: number;
  iIdMaterial: number;
}

export interface IInstrumentoMielApisPracticasAgroecologicasDTO {
  iIdIntMielApiPractica: number;
  iIdIntMielApi: number;
  iIdPractica: number;
}

export interface IInstrumentoMielMeliponinaPracticasAgroecologicasDTO {
  iIdIntMielMeliponinaPractica: number;
  iIdIntMielMeliponina: number;
  iIdPractica: number;
}

export interface IInstrumentoMielMeliponinaEspecieDTO {
  iIdMielMeliponinaEspecie: number;
  iIdMielMeliponina: number;
  iIdEspecie: number;
  cNombreEspecie: string;
  iIdCaja: number;
  cTipoCaja: string;
  iColoniasEspecie: number;
  iIdPrimerColonia: number;
  primerColonia: PrimerColoniaDTO;
  tipoCaja: TipoCajaDTO;


}

export interface PlagaDTO {
  iIdPlaga: number;
  cDescPlaga: string;
  bActivo: boolean;
}

export interface IInstrMielMeliTratDentroDTO {
  iIdInstMielMeliDentroCaja: number;
  iIdInstrumentoMielMeli: number;
  iIdTratamientoDentro: number;
}

export interface IInstrMielMeliTratFueraDTO {
  iIdInstMielMeliFueraCaja: number;
  iIdInstrumentoMielMeli: number;
  iIdTratamientoFuera: number;
}

export interface IInstrMielApisTratDentroDTO {
  iIdInstMielApisDentroCaja: number;
  iIdInstrumentoMielApis: number;
  iIdTratamientoDentro: number;
}

export interface IInstrMielApisTratFueraDTO {
  iIdInstMielApisFueraCaja: number;
  iIdInstrumentoMielApis: number;
  iIdTratamientoFuera: number;
}


