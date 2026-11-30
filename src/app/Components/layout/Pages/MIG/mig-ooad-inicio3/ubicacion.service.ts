import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UbicacionService {

  constructor() { }

  obtenerEstados() {
    // Datos hardcodeados de estados
    const estados = [
      { clave: '01', nombre: 'Aguascalientes' },
      { clave: '02', nombre: 'Baja California' },
      { clave: '03', nombre: 'Baja California Sur' },
      { clave: '04', nombre: 'Campeche' },
      { clave: '05', nombre: 'Coahuila' },
      { clave: '06', nombre: 'Colima' },
      { clave: '07', nombre: 'Chiapas' },
      { clave: '08', nombre: 'Chihuahua' },
      { clave: '09', nombre: 'Ciudad de México' },
      { clave: '10', nombre: 'Durango' },
      { clave: '11', nombre: 'Guanajuato' },
      { clave: '12', nombre: 'Guerrero' },
      { clave: '13', nombre: 'Hidalgo' },
      { clave: '14', nombre: 'Jalisco' },
      { clave: '15', nombre: 'México' },
      { clave: '16', nombre: 'Michoacán' },
      { clave: '17', nombre: 'Morelos' },
      { clave: '18', nombre: 'Nayarit' },
      { clave: '19', nombre: 'Nuevo León' },
      { clave: '20', nombre: 'Oaxaca' },
      { clave: '21', nombre: 'Puebla' },
      { clave: '22', nombre: 'Querétaro' },
      { clave: '23', nombre: 'Quintana Roo' },
      { clave: '24', nombre: 'San Luis Potosí' },
      { clave: '25', nombre: 'Sinaloa' },
      { clave: '26', nombre: 'Sonora' },
      { clave: '27', nombre: 'Tabasco' },
      { clave: '28', nombre: 'Tamaulipas' },
      { clave: '29', nombre: 'Tlaxcala' },
      { clave: '30', nombre: 'Veracruz' },
      { clave: '31', nombre: 'Yucatán' },
      { clave: '32', nombre: 'Zacatecas' }
    ];

    return of(estados).pipe(delay(500)); // Simulamos un pequeño retraso de red
  }

  obtenerMunicipios(claveEstado: string) {
    // Datos hardcodeados de municipios (ejemplo para 3 estados)
    const municipios: any = {
      '09': [ // CDMX
        { clave: '09002', nombre: 'Azcapotzalco' },
        { clave: '09003', nombre: 'Coyoacán' },
        { clave: '09004', nombre: 'Cuajimalpa' },
        { clave: '09005', nombre: 'Gustavo A. Madero' },
        { clave: '09006', nombre: 'Iztacalco' },
        { clave: '09007', nombre: 'Iztapalapa' },
        { clave: '09008', nombre: 'La Magdalena Contreras' },
        { clave: '09009', nombre: 'Milpa Alta' },
        { clave: '09010', nombre: 'Álvaro Obregón' },
        { clave: '09011', nombre: 'Tláhuac' },
        { clave: '09012', nombre: 'Tlalpan' },
        { clave: '09013', nombre: 'Xochimilco' },
        { clave: '09014', nombre: 'Benito Juárez' },
        { clave: '09015', nombre: 'Cuauhtémoc' },
        { clave: '09016', nombre: 'Miguel Hidalgo' },
        { clave: '09017', nombre: 'Venustiano Carranza' }
      ],
      '15': [ // Estado de México
        { clave: '15001', nombre: 'Acambay' },
        { clave: '15002', nombre: 'Acolman' },
        { clave: '15003', nombre: 'Aculco' },
        { clave: '15004', nombre: 'Almoloya de Juárez' },
        { clave: '15005', nombre: 'Amatepec' },
        { clave: '15006', nombre: 'Apaxco' },
        { clave: '15007', nombre: 'Atenco' },
        { clave: '15008', nombre: 'Atizapán' },
        { clave: '15009', nombre: 'Atlacomulco' },
        { clave: '15010', nombre: 'Coacalco' }
      ],
      '11': [ // Guanajuato
        { clave: '11001', nombre: 'Abasolo' },
        { clave: '11002', nombre: 'Acámbaro' },
        { clave: '11003', nombre: 'San Miguel de Allende' },
        { clave: '11004', nombre: 'Apaseo el Alto' },
        { clave: '11005', nombre: 'Apaseo el Grande' },
        { clave: '11006', nombre: 'Atarjea' },
        { clave: '11007', nombre: 'Celaya' },
        { clave: '11008', nombre: 'Comonfort' },
        { clave: '11009', nombre: 'Coroneo' },
        { clave: '11010', nombre: 'Cortazar' }
      ]
    };

    return of(municipios[claveEstado] || []).pipe(delay(300));
  }

  obtenerLocalidades(claveEstado: string, claveMunicipio: string) {
    // Datos hardcodeados de localidades (ejemplo para algunas combinaciones)
    const localidades: any = {
      '09-09005': [ // GAM - CDMX
        { clave: '090050001', nombre: 'Aragón' },
        { clave: '090050002', nombre: 'Buenavista' },
        { clave: '090050003', nombre: 'Campestre Guadalupana' },
        { clave: '090050004', nombre: 'Cuautepec' }
      ],
      '09-09015': [ // Cuauhtémoc - CDMX
        { clave: '090150001', nombre: 'Centro' },
        { clave: '090150002', nombre: 'Alameda' },
        { clave: '090150003', nombre: 'Juárez' },
        { clave: '090150004', nombre: 'Roma' }
      ],
      '15-15001': [ // Acambay - EdoMex
        { clave: '150010001', nombre: 'Acambay' },
        { clave: '150010002', nombre: 'Detiña' },
        { clave: '150010003', nombre: 'Doxhicho' },
        { clave: '150010004', nombre: 'Ganzda' }
      ],
      '11-11003': [ // San Miguel de Allende - Gto
        { clave: '110030001', nombre: 'San Miguel de Allende' },
        { clave: '110030002', nombre: 'Atotonilco' },
        { clave: '110030003', nombre: 'Los Rodríguez' },
        { clave: '110030004', nombre: 'Corral de Piedras' }
      ]
    };

    const key = `${claveEstado}-${claveMunicipio}`;
    return of(localidades[key] || []).pipe(delay(300));
  }
}
