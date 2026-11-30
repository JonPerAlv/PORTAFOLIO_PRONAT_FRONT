import { Component, OnInit } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { TecnicosService } from 'src/app/Services/tecnicos.service';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import * as L from 'leaflet';
import 'leaflet.markercluster';
import { PRONATTecnicoDTO } from 'src/app/Interfaces/pronat-tecnico-dto';

// Configuración de iconos
const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const shadowUrl = 'assets/marker-shadow.png';
const iconDefault = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
    selector: 'app-pronat-mapeo-productor',
    templateUrl: './pronat-mapeo-productor.component.html',
    styleUrls: ['./pronat-mapeo-productor.component.css'],
    standalone: false
})
export class PRONATMapeoProductorComponent implements OnInit {
  private map!: L.Map;
  private markerClusterGroup!: L.MarkerClusterGroup;
  public loading = true;
  public errorMessage = '';

  constructor(
    private _tecnicosService: TecnicosService,
    private _UtilidadService: UtilidadService
  ) {}

  ngOnInit(): void {
    this.initMap();
    this.loadUbicaciones();
  }

  

  private initMap(): void {
    this.map = L.map('map').setView([23.6345, -102.5528], 6);
  
    // Capa base con mejor contraste
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(this.map);
  
    // Configuración avanzada de clusters con números más grandes
    this.markerClusterGroup = new L.MarkerClusterGroup({
      spiderfyOnMaxZoom: false, // Desactiva el "efecto estrella"
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true, 
      maxClusterRadius: 50, // Reduce el radio para clusters más compactos
      iconCreateFunction: (cluster) => {
        const childCount = cluster.getChildCount();
      
        let size = 'small';
        if (childCount >= 100) {
          size = 'large';
        } else if (childCount >= 10) {
          size = 'medium';
        }
      
        // Tamaño dinámico y fuente más grande
        const sizes = {
          small: { width: 44, fontSize: 16 },
          medium: { width: 54, fontSize: 18 },
          large: { width: 64, fontSize: 20 }
        };
      
        const bgColor = {
          small: '#4285F4',
          medium: '#34A853',
          large: '#EA4335'
        };
      
        const { width, fontSize } = sizes[size];
      
        return L.divIcon({
          html: `
            <div style="
              width: ${width}px;
              height: ${width}px;
              background: ${bgColor[size]};
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 2px 6px rgba(0,0,0,0.4);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: ${fontSize}px;
              text-shadow: 0 0 3px rgba(0,0,0,0.6);
            ">
              ${childCount}
            </div>
          `,
          className: '',
          iconSize: L.point(width, width, true)
        });
      }
      
    });
    this.map.addLayer(this.markerClusterGroup);

    this.markerClusterGroup.on('clusterclick', (event: any) => {
      const markers = event.layer.getAllChildMarkers();
      const popupContent = this.generateClusterPopup(markers);
      
      // Abre un popup en la ubicación del cluster
      L.popup({
        maxWidth: 300,
        className: 'custom-popup'
      })
        .setLatLng(event.latlng)
        .setContent(popupContent)
        .openOn(this.map);
    });
    
  }

  private generateClusterPopup(markers: L.Marker[]): string {
    const listItems = markers.slice(0, 15).map(marker => {
      const curp = marker.options.title?.replace('CURP: ', '') || 'CURP no disponible';
      return `<li>${curp}</li>`;
    });
  
    const extraCount = markers.length > 15 ? `<p style="margin-top: 8px; font-size: 13px; color: #6c757d;">...y ${markers.length - 15} más</p>` : '';
  
    return `
      <div class="popup-content">
        <div class="popup-header">
          <mat-icon class="popup-icon">groups</mat-icon>
          <h3>Productores en este punto</h3>
        </div>
        <div class="popup-body scrollable-list">
          <ul>
            ${listItems.join('')}
          </ul>
          ${extraCount}
        </div>
      </div>
    `;
  }
  
  
  async loadUbicaciones(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    
    try {
      const usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
      const item:PRONATTecnicoDTO = { iCveTecnico: usuario.iCveTecnico,
        iCveEntidadFederativa: usuario.iCveEntidadFederativa 
       };
      
      const response = await lastValueFrom(
        this._tecnicosService.PRONAT_MapeoPredioProductoresXTecnico(item)
      );

      if (response?.value?.length > 0) {
        this.plotMarkers(response.value);
      } else {
        this.errorMessage = 'No se encontraron ubicaciones con coordenadas válidas';
      }
    } catch (error) {
      console.error('Error:', error);
      this.errorMessage = 'Error al cargar las ubicaciones. Intente nuevamente.';
    } finally {
      this.loading = false;
    }
  }

  private plotMarkers(locations: any[]): void {
    const validLocations = locations.filter(loc => 
      loc.fLatitud && loc.fLongitud &&
      !isNaN(loc.fLatitud) && !isNaN(loc.fLongitud)
    );

    if (validLocations.length === 0) {
      this.errorMessage = 'Las ubicaciones no contienen coordenadas válidas';
      return;
    }

    this.markerClusterGroup.clearLayers();

    // Marcadores con mejor visibilidad
    validLocations.forEach(location => {
      const marker = L.marker([location.fLatitud, location.fLongitud], {
        icon: iconDefault,
        title: `CURP: ${location.cCURP || 'No disponible'}`
      });

      // Popup con mejor formato
      marker.bindPopup(this.createPopupContent(location), {
        minWidth: 200,
        className: 'custom-popup'
      });

      this.markerClusterGroup.addLayer(marker);
    });

    // Ajuste de vista mejorado
    if (validLocations.length > 0) {
      const bounds = this.markerClusterGroup.getBounds();
      if (validLocations.length < 5) {
        this.map.setView(bounds.getCenter(), 12);
      } else {
        this.map.fitBounds(bounds, {
          padding: [50, 50],
          maxZoom: validLocations.length < 20 ? 10 : 8
        });
      }
    }
  }

  private createPopupContent(location: any): string {
    return `
      <div class="popup-content">
        <div class="popup-header">
          <mat-icon class="popup-icon">person_pin</mat-icon>
          <h3>${location.cCURP || 'CURP no disponible'}</h3>
        </div>
        <div class="popup-body">
          <p><strong>Coordenadas:</strong> ${location.fLatitud.toFixed(4)}, ${location.fLongitud.toFixed(4)}</p>
          ${location.cNombreProductor ? `<p><strong>Productor:</strong> ${location.cNombreProductor}</p>` : ''}
        </div>
      </div>
    `;
  }

  
}