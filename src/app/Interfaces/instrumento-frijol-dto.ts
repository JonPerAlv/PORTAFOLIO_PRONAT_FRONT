import { IEtapaPreacticaDTO } from "./etapa-practica-dto";
import { IInstrumentoMaizTiposSiniestroDTO } from "./instrumento-maiz-tipos-siniestro-dto";
import { CatCicloAgricolaDTO } from "./pronat-cat-ciclo-agricola-dto";
import { CatColorSemillaDTO } from "./pronat-cat-color-semilla-dto";
import { CatDestinoProduccionDTO } from "./pronat-cat-destino-produccion-dto";
import { CatPorcentajeSiniestroDTO } from "./pronat-cat-porcentaje-siniestro-dto";
import { CatRazaCultivoDTO } from "./pronat-cat-raza-cultivo-dto";
import { CatRegimenHidricoInstDTO } from "./pronat-cat-regimen-hidrico-inst-dto";
import { CatSemillaDTO } from "./pronat-cat-semilla-dto";
import { CatTexturaDTO } from "./pronat-cat-textura-dto";
import { ArregloSiembraDTO, CategoriaSemillaDTO, ColorVariedadSemillaDTO, EspecieDTO, EtapaPracticaFrijolDTO, GastosEtapaFrijolDTO, HabitoCrecimientoDTO, IInstrumentoFrijolTiposSiniestroDTO, ManejoDTO, RegimenHidricoFrijolDTO } from "./pronat-catalogs-instrumento-frijol-dto";

export interface IInstrumentoFrijolDTO {
    iIdIntrumentoFrijol: number;
    iIdCicloAgricola: number;
    iIdManejo: number;
    iIdTextura: number;
    iPendiente: number;
    iPh: number;
    fCe: number;
    fOrp: number;
    iMateriaOrganica: number;
    dFechaSiembra: Date;
    dFechaCosecha: Date;
    iIdEspecie: number;
    iIdSemilla: number;
    iIdCategoriaSemilla: number;
    iIdColorSemilla: number;
    iIdVariedadSemilla: number;
    cNombreComercial: string;
    iIdHabitoCrecimiento: number;
    iIdRegimenHidrico: number;
    iIdArregloSiembra: number;
    iIdPorcentajeSiniestro: number;
    fSuperficieTransicion: number;
    fRendimientoTransicion: number;
    fCostoTransicion: number;
    fSuperficieConvencional: number;
    fRendimientoConvencional: number;
    fCostoConvencional: number;
    fPorcentajeSuperficieAgroecologico: number;
    fInversionBioninsumos: number;
    fInversionAgroquimicos: number;
    iIdDestinoProduccion1: number;
    fPorcentajeDestinoProduccion1: number;
    iIdDestinoProduccion2: number;
    fPorcentajeDestinoProduccion2: number;
    iIdDestinoProduccion3: number;
    fPorcentajeDestinoProduccion3: number;
    fPrecioVenta: number;
    fIngresosCultivo: number;
    fPrecioVentaDestino1: number;
    fPrecioVentaDestino2: number;
    fPrecioVentaDestino3: number;
    iIdTipoSiniestro: number[];
    pronaT_InstrumentoFrijolTiposSiniestro: IInstrumentoFrijolTiposSiniestroDTO[];
    pronaT_EtapaPracticaFrijol: EtapaPracticaFrijolDTO[];
    pronaT_GastosEtapaFrijol: GastosEtapaFrijolDTO[];

    iIdArregloSiembraNavigation: ArregloSiembraDTO;
    iIdCategoriaSemillaNavigation: CategoriaSemillaDTO
    iIdCicloAgricolaNavigation: CatCicloAgricolaDTO;
    iIdColorSemillaNavigation: CatColorSemillaDTO;
    iIdDestinoProduccion1Navigation: CatDestinoProduccionDTO;
    iIdDestinoProduccion2Navigation: CatDestinoProduccionDTO;
    iIdDestinoProduccion3Navigation: CatDestinoProduccionDTO;
    iIdEspecieNavigation: EspecieDTO;
    iIdHabitoCrecimientoNavigation: HabitoCrecimientoDTO;
    iIdManejoNavigation: ManejoDTO;
    iIdPorcentajeSiniestroNavigation: CatPorcentajeSiniestroDTO;
    iIdRegimenHidricoNavigation: RegimenHidricoFrijolDTO;
    iIdSemillaNavigation: CatSemillaDTO;
    iIdTexturaNavigation: CatTexturaDTO;
    iIdVariedadSemillaNavigation: ColorVariedadSemillaDTO;



}