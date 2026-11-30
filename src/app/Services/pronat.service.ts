import { Injectable } from '@angular/core';

/**
 * @deprecated Este servicio ha sido reemplazado por servicios especializados.
 * Usar en su lugar:
 * - TecnicosService para operaciones de técnicos
 * - ProductoresService para operaciones de productores
 * - PrediosService para operaciones de predios
 * - ProgramasService para operaciones de programas
 * - CatalogosService para operaciones de catálogos
 * - ECASService para operaciones de ECAs
 * - InstrumentosService para operaciones de instrumentos
 * - DASHService para operaciones del dashboard
 * - UnidadesService para operaciones de unidades administrativas
 * - ReportesService para operaciones de reportes
 */
@Injectable({
  providedIn: 'root'
})
export class PRONATService {
  constructor() { }
}