import { Component, Inject, OnInit, AfterViewInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import * as L from 'leaflet';

@Component({
    selector: 'app-modal-seleccionar-ubicacion',
    templateUrl: './modal-seleccionar-ubicacion.component.html',
    styleUrls: ['./modal-seleccionar-ubicacion.component.css'],
    standalone: false
})
export class ModalSeleccionarUbicacionComponent implements AfterViewInit {
  private map!: L.Map;
  private marker!: L.Marker;
  private defaultZoom: number = 10;
  private mexicoBounds = L.latLngBounds(
    L.latLng(14.55, -118.4), // Esquina suroeste
    L.latLng(32.72, -86.7)   // Esquina noreste
  );

  searchQuery: string = '';
  isSearching: boolean = false;
  private baseLayers: any;

  constructor(
    public dialogRef: MatDialogRef<ModalSeleccionarUbicacionComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngAfterViewInit(): void {
    this.initMap(this.data.latitud, this.data.longitud);
  }

  private initMap(lat: number, lng: number): void {
    this.map = L.map('map-selector', {
      center: [lat, lng],
      zoom: this.defaultZoom,
      maxBounds: this.mexicoBounds,
      maxBoundsViscosity: 1.0 // Fuerza a permanecer dentro de los límites
    });

    // Definir las diferentes capas base
    const openStreetMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    });

    const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      maxZoom: 19
    });

    const satellite2 = L.tileLayer('https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
      attribution: 'Google Satellite',
      maxZoom: 19,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
    });


    // Crear objeto con las capas base
    this.baseLayers = {
      "Mapa": openStreetMap,
      "Satélite": satellite,
      "Satélite2": satellite2

    };

    // Añadir capa por defecto y control de capas
    openStreetMap.addTo(this.map);
    L.control.layers(this.baseLayers).addTo(this.map);

    // Configurar ícono del marcador
    const iconDefault = L.icon({
      iconUrl: 'assets/marker-icon.png',
      shadowUrl: 'assets/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41]
    });

    // Marcador inicial
    this.marker = L.marker([lat, lng], {
      draggable: true,
      icon: iconDefault
    }).addTo(this.map);

    // Evento para colocar marcador al hacer clic
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.placeMarker(e.latlng);
    });

    // Evento para actualizar posición al mover marcador
    this.marker.on('dragend', (e: L.LeafletEvent) => {
      const marker = e.target as L.Marker;
      const position = marker.getLatLng();
      this.data.latitud = position.lat;
      this.data.longitud = position.lng;
    });
  }

  private placeMarker(latlng: L.LatLng): void {
    this.marker.setLatLng(latlng);
    this.data.latitud = latlng.lat;
    this.data.longitud = latlng.lng;
    this.map.setView(latlng, this.map.getZoom());
  }

  buscarUbicacion(): void {
    if (!this.searchQuery.trim()) return;

    this.isSearching = true;
    const query = encodeURIComponent(this.searchQuery + ', México');

    fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1&countrycodes=mx`)
      .then(response => response.json())
      .then(data => {
        if (data && data.length > 0) {
          const result = data[0];
          const lat = parseFloat(result.lat);
          const lon = parseFloat(result.lon);

          // Verificar que esté dentro de México
          if (this.mexicoBounds.contains([lat, lon])) {
            this.placeMarker(L.latLng(lat, lon));
            this.map.setZoom(15);
          } else {
            alert('La ubicación debe estar dentro de México');
          }
        } else {
          alert('Ubicación no encontrada');
        }
      })
      .catch(error => {
        console.error('Error en la búsqueda:', error);
        alert('Error al buscar la ubicación');
      })
      .finally(() => {
        this.isSearching = false;
      });
  }

  confirmarUbicacion(): void {
    this.dialogRef.close({
      latitud: this.data.latitud,
      longitud: this.data.longitud
    });
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}