import { CatMesesDTO } from "./pronat-cat-meses-dto";
import { CatTipoManejoDTO } from "./pronat-cat-tipo-manejo-dto";
import { CatUnidadDTO } from "./pronat-cat-unidad-dto";


//Catalogos

export interface ArregloSiembraDTO {
  iIdArregloSiembra: number;
  cDescArregloSiembra: string;
  bActivo: boolean;
}

export interface CategoriaSemillaDTO {
  iIdCategoriaSemilla: number;
  cDescCategoriaSemilla: string;
  bActivo: boolean;
}

export interface ColorSemillaFrijolDTO {
  iIdColorSemilla: number;
  cDescColorSemilla: string;
  bActivo: boolean;
}

export interface ColorVariedadSemillaDTO {
  iIdColorVariedadSemilla: number;
  iIdColorSemilla: number;
  cDescColorVariedadSemilla: string;
  bActivo: boolean;
}

export interface EspecieDTO {
  iIdEspecie: number;
  cDescEspecie: string;
  bActivo: boolean;
}


export interface HabitoCrecimientoDTO {
  iIdHabitoCrecimiento: number;
  cDescHabitoCrecimiento: string;
  bActivo: boolean;
}


export interface ManejoDTO {
  iIdManejo: number;  
  cDescManejo: string;
  bActivo: boolean;
}


export interface RegimenHidricoFrijolDTO {
  iIdRegimenHidrico: number;  
  cDescRegimenHidrico: string;
  bActivo: boolean;
}



//Practicas

export interface EtapaFrijolDTO {
  iIdEtapa: number;
  cDescEtapa: string;
  bActivo: boolean;
}


export interface PracticaFrijolDTO {
  iIdPractica: number;
  iIdEtapaFrijol: number;
  cDescPractica: string;
  bActivo: boolean;
}

export interface InsumoFrijolDTO {
  iIdInsumo: number;
  iIdPracticaFrijol: number;
  cDescInsumo: string;
  bActivo: boolean;
}

//Multiseleccion
export interface IInstrumentoFrijolTiposSiniestroDTO {
    iIdIntrumentoFrijolTipoSiniestro: number;
    iIdIntrumentoFrijol: number;
    iIdTipoSiniestro: number;
}

//Etapa practicas

export interface EtapaPracticaFrijolDTO {
    iIdEtapaPracticaFrijol: number;
    iIdInstrumentoFrijol: number;
    iIdEtapa: number;
    iIdPractica: number;
    iIdInsumo: number;
    iIdTipoManejo: number;    
    cOtrosInsumos: string;
    iCantidadAplicada: number;
    iIdUnidad: number;
    iJornalServicio: number;
    iIdMes: number;
    etapa: EtapaFrijolDTO;
    insumo: InsumoFrijolDTO;
    mes: CatMesesDTO;
    practica: PracticaFrijolDTO;
    tipoManejo: CatTipoManejoDTO;
    unidad: CatUnidadDTO;

}

export interface LaboresFrijolDTO {
    iIdLabor: number;
    iIdEtapa: number;
    fMinimo: number;
    fMaximo: number;
    bActivo: boolean;
}

export interface GastosEtapaFrijolDTO {
    iIdGastoEtapa: number;
    iIdEtapa: number;
    iIdInstrumento: number;
    fGastoEtapa: number;
}

