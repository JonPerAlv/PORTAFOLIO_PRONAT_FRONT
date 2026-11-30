import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import * as L from 'leaflet';
import { HttpClient } from '@angular/common/http';

  @Component({
    selector: 'app-mapa-con-puntos-mex',
    templateUrl: './mapa-con-puntos-mex.component.html',
    styleUrls: ['./mapa-con-puntos-mex.component.css'],
    standalone: false
})
  export class MapaConPuntosMexComponent implements OnInit {

    private MapaConPuntosMex: L.Map;
    private estadosGeoJSON: any; // GeoJSON de México
    private capaRoja: L.LayerGroup; // Capa para puntos rojos
    private capaAzul: L.LayerGroup; // Capa para puntos azules
    private capaVerde: L.LayerGroup; // Capa para puntos azules

    constructor(private http: HttpClient, private cdr: ChangeDetectorRef) { }

    ngOnInit(): void {
      this.initMap();
      this.loadGeoJSON();
    }

    private initMap(): void {
      // Crear el mapa
      this.MapaConPuntosMex = L.map('MapaConPuntosMex').setView([23.6345, -102.5528], 5); // Centro de México

      // Añadir una capa base (OpenStreetMap)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(this.MapaConPuntosMex);

      // Inicializar las capas de puntos
      this.capaRoja = L.layerGroup().addTo(this.MapaConPuntosMex);
      this.capaAzul = L.layerGroup().addTo(this.MapaConPuntosMex);
      this.capaVerde = L.layerGroup().addTo(this.MapaConPuntosMex);

    }

    private loadGeoJSON(): void {
      // Cargar el GeoJSON de México
      this.http.get('/assets/estados-mexico.geojson').subscribe(
        (geojson: any) => {
          this.estadosGeoJSON = geojson;
          this.generarPuntos();
        },
        (error) => {
          console.error('Error al cargar el GeoJSON de México:', error);
        }
      );
    }

    private generarPuntos(): void {
      // Generar 5 puntos rojos
      for (let i = 0; i < 50; i++) {
        const punto = this.generarPuntoAleatorioEnMexico();
        if (punto) {
          this.agregarPunto(punto, 'red', this.capaRoja);
        }
      }

      // Generar 10 puntos azules
      for (let i = 0; i < 100; i++) {
        const punto = this.generarPuntoAleatorioEnMexico();
        if (punto) {
          this.agregarPunto(punto, 'blue', this.capaAzul);
        }
      }

        // Generar 10 puntos verdes
        for (let i = 0; i < 200; i++) {
          const punto = this.generarPuntoAleatorioEnMexico();
          if (punto) {
            this.agregarPunto(punto, 'green', this.capaVerde);
          }
        }

      // Añadir control de capas para mostrar/ocultar
      const capas = {
        "Puntos Rojos": this.capaRoja,
        "Puntos Azules": this.capaAzul,
        "Puntos Verdes": this.capaVerde

      };
      L.control.layers(null, capas).addTo(this.MapaConPuntosMex);
    }

    private generarPuntoAleatorioEnMexico(): L.LatLng | null {
      const boundsSW: [number, number] = [14.5, -118.4]; // Límites aproximados de México
      const boundsNE: [number, number] = [32.7, -86.7];

      let lat: number, lng: number;
      let point: L.LatLng;
      let isInsideMexico = false;

      // Generar puntos hasta que uno esté dentro de México
      do {
        lat = boundsSW[0] + Math.random() * (boundsNE[0] - boundsSW[0]);
        lng = boundsSW[1] + Math.random() * (boundsNE[1] - boundsSW[1]);
        point = L.latLng(lat, lng);

        // Verificar si el punto está dentro de México
        isInsideMexico = this.isPointInMexico(point);
      } while (!isInsideMexico);

      return point;
    }

    private agregarPunto(punto: L.LatLng, color: string, capa: L.LayerGroup): void {
      const icono = L.divIcon({
        className: `marker-${color}`,
        html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%;"></div>`,
        iconSize: [20, 20]
      });

      L.marker(punto, { icon: icono }).addTo(capa);
    }

    private isPointInMexico(point: L.LatLng): boolean {
      if (!this.estadosGeoJSON) return false;

      // Verificar si el punto está dentro de algún polígono de México
      for (const feature of this.estadosGeoJSON.features) {
        const geometry = feature.geometry;

        // Verificar si el polígono tiene múltiples partes
        if (geometry.type === 'MultiPolygon') {
          // Iterar sobre cada polígono en el MultiPolygon
          for (const polygon of geometry.coordinates) {
            // Iterar sobre cada anillo en el polígono
            for (const ring of polygon) {
              if (this.isPointInPolygon(point, ring)) {
                return true;
              }
            }
          }
        } else if (geometry.type === 'Polygon') {
          // Iterar sobre cada anillo en el polígono
          for (const ring of geometry.coordinates) {
            if (this.isPointInPolygon(point, ring)) {
              return true;
            }
          }
        }
      }

      return false;
    }

    private isPointInPolygon(point: L.LatLng, polygon: number[][]): boolean {
      const x = point.lng;
      const y = point.lat;
      let inside = false;

      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i][0];
        const yi = polygon[i][1];
        const xj = polygon[j][0];
        const yj = polygon[j][1];

        const intersect = ((yi > y) !== (yj > y)) &&
          (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

        if (intersect) inside = !inside;
      }

      return inside;
    }
  }
