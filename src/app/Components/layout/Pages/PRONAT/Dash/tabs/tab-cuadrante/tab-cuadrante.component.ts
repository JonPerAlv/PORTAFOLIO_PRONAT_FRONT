import { Component, AfterViewInit, ChangeDetectorRef, OnDestroy, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.markercluster';
import { lastValueFrom } from 'rxjs';
import { PRONATDASHFiltroCuadranteDTO } from 'src/app/Interfaces/pronat-dash-filtro-cuadrante-dto';
import { PRONATDASHGetECAsInAreaDTO } from 'src/app/Interfaces/pronat-dash-get-ecas-in-area-dto';
import { PRONATDASHGetProductoresInAreaPorSexoDTO } from 'src/app/Interfaces/pronat-dash-get-productores-in-area-por-sexo-dto';
import { DASHService } from 'src/app/Services/dash.service';
import { PageEvent } from '@angular/material/paginator';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { MatDialog } from '@angular/material/dialog';
import { ModalECAComponent } from 'src/app/Components/layout/Pages/PRONAT/Modales/modal-eca/modal-eca.component';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';

@Component({
    selector: 'app-tab-cuadrante',
    templateUrl: './tab-cuadrante.component.html',
    styleUrls: ['./tab-cuadrante.component.css'],
    standalone: false
})
export class TabCuadranteComponent implements AfterViewInit, OnDestroy {
  // --- ESTADO DE UI, DATOS Y FILTROS ---
  public loadingProgress: number = 0;
  public loadingMessage: string = 'Cargando datos...';
  public isSearching: boolean = false;
  public searchQuery: string = '';
  public searchBounds: L.LatLngBounds | null = null;
  public coordinatesText: string = 'Área visible actual';
  public totalProductoresHombres: number = 0;
  public totalProductoresMujeres: number = 0;
  public totalECAS: number = 0;
  public totalProductores: number = 0;
  public listaProductores: PRONATDASHGetProductoresInAreaPorSexoDTO[] = [];
  public listaECAS: PRONATDASHGetECAsInAreaDTO[] = [];

  // Filters
  // Filtros unificados para ambas tablas y mapa
  public filtroCategoria: string[] = [];
  public filtroCultivo: string[] = [];
  public filtroSexo: string[] = []; // Solo para productores
  public filtroCurp: string = ''; // Solo para productores
  public filtroEntidad: string[] = [];
  public filtroMunicipio: string[] = [];
  
  // Listas de opciones para los filtros
  public categorias: string[] = [];
  public cultivos: string[] = [];

  public filteredECAS: PRONATDASHGetECAsInAreaDTO[] = [];
  public filteredProductores: PRONATDASHGetProductoresInAreaPorSexoDTO[] = [];
  public isFiltering: boolean = false;

  // Pagination
  public pageSizeProd = 10;
  public pageIndexProd = 0;
  public pageSizeEca = 10;
  public pageIndexEca = 0;

  // Control de visibilidad de floating controls
  public showFloatingControls: boolean = true;
  public showCultivoIconsOnMap: boolean = false;

  // Diccionarios para referencia rápida de marcadores
  private productoresMarkerMap: Map<string, L.CircleMarker> = new Map();
  private ecasMarkerMap: Map<string, L.CircleMarker> = new Map();

  public entidadesFederativas: string[] = [];
  public municipios: string[] = [];

  // --- MAPA Y CLUSTERS ---
  private map!: L.Map;
  private marker: L.Marker | null = null;
  private markerClusterGroup!: L.MarkerClusterGroup;
  private cultivoClusterGroups: Map<string, L.MarkerClusterGroup> = new Map();
  private ecasLayerGroup!: L.LayerGroup;
  private productoresLayerGroup!: L.LayerGroup;
  private currentMarkers: L.Layer[] = [];

  // Batch processing optimizado
  private batchSize = 1000;
  private processingTimeout = 20;
  private renderingInProgress = false;

  private mexicoBounds = L.latLngBounds(
    L.latLng(14.55, -118.4),
    L.latLng(32.72, -86.7)
  );

  constructor(
    private cdr: ChangeDetectorRef,
    private dashservice: DASHService,
    private _UtilidadService: UtilidadService,
    private dialog: MatDialog,
    private router: Router
  ) { }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  // Abrir detalle de ECA en modal (solo para esta vista) - READ ONLY MODE
  public verDetalleECA(eca: PRONATDASHGetECAsInAreaDTO): void {
    const dialogRef = this.dialog.open(ModalECAComponent, {
      width: '900px',
      maxWidth: '95vw',
      height: '90vh',
      disableClose: false,
      data: { eca, soloLectura: true }
    });
    dialogRef.afterClosed().subscribe(() => {
      // No recarga necesaria aquí; es solo vista de detalle/edición puntual
    });
  }

  private cultivoIconMap: { [key: string]: string } = {
    'AMARANTO': 'assets/icons/cultivos/amaranto.svg',
    'ARROZ': 'assets/icons/cultivos/arroz.svg',
    'AVENA': 'assets/icons/cultivos/avena.svg',
    'BIOINSUMOS': 'assets/icons/cultivos/bioinsumos.svg',
    'CACAO': 'assets/icons/cultivos/cacao.svg',
    'CAFE': 'assets/icons/cultivos/cafe.svg',
    'CANA': 'assets/icons/cultivos/cana.svg',
    'CANA DE AZUCAR': 'assets/icons/cultivos/cana.svg',
    'CEBADA': 'assets/icons/cultivos/cebada.svg',
    'CEBOLLA': 'assets/icons/cultivos/cebolla.svg',
    'CHIA': 'assets/icons/cultivos/chia.svg',
    'CHILE': 'assets/icons/cultivos/chile.svg',
    'FRIJOL': 'assets/icons/cultivos/frijol.svg',
    'GRANO': 'assets/icons/cultivos/grano.svg',
    'JITOMATE': 'assets/icons/cultivos/jitomate.svg',
    'LECHE': 'assets/icons/cultivos/leche.svg',
    'MAIZ': 'assets/icons/cultivos/maiz.svg',
    'MIEL': 'assets/icons/cultivos/miel.svg',
    'MILPA': 'assets/icons/cultivos/milpa.svg',
    'SORGO': 'assets/icons/cultivos/sorgo.svg',
    'TRIGO': 'assets/icons/cultivos/trigoharinero.svg',
    'TRIGO HARINERO': 'assets/icons/cultivos/trigoharinero.svg',
    'BOVINOS': 'assets/icons/cultivos/leche.svg',
    'OVINOS': 'assets/icons/cultivos/leche.svg',
    'OTROS': 'assets/icons/cultivos/otro.svg'
  };

  private cultivoPalette: string[] = [
    '#2196F3', '#4CAF50', '#F44336', '#FF9800', '#9C27B0', '#00BCD4',
    '#795548', '#E91E63', '#607D8B', '#CDDC39', '#FF5722', '#009688'
  ];

  public getCultivoIcon(cultivo: string): string {
    const normalized = (cultivo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    return this.cultivoIconMap[normalized] || 'assets/icons/cultivos/otro.svg';
  }

  public getCultivoColor(cultivo: string): string {
    if (!cultivo) return this.cultivoPalette[0];
    let hash = 0;
    for (let i = 0; i < cultivo.length; i++) {
      hash = (hash * 31 + cultivo.charCodeAt(i)) >>> 0;
    }
    return this.cultivoPalette[hash % this.cultivoPalette.length];
  }

  // Navegar a detalle de productor (solo para esta vista)
  public verDetalleProductor(prod: PRONATDASHGetProductoresInAreaPorSexoDTO): void {
    if (!prod?.iCveProductor) return;
    this.router.navigate(['/pages/PRONAT_DatosProductor'], { state: { numero: prod.iCveProductor } });
  }

  public toggleCultivoIcons(): void {
    // Re-render markers with new style
    if (this.listaProductores.length > 0 || this.listaECAS.length > 0) {
      this.renderClustersOnly(this.listaProductores, this.listaECAS);
    }
  }

  private initMap(): void {
    this.map = L.map('map-cuadrante', {
      preferCanvas: true,
      zoomControl: false,
      fadeAnimation: false,
      zoomSnap: 0.5,
      zoomDelta: 0.5
    }).setView([23.6345, -102.5528], 5);

    L.control.zoom({
      position: 'topright'
    }).addTo(this.map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      detectRetina: true,
      maxZoom: 19,
      minZoom: 5
    }).addTo(this.map);

    this.initializeLayerGroups();

    this.map.on('moveend', () => {
      this.updateAreaInfo();
    });

    this.updateAreaInfo();
  }

  private initializeLayerGroups(): void {
    if (this.markerClusterGroup) {
      this.map.removeLayer(this.markerClusterGroup);
    }
    if (this.ecasLayerGroup) {
      this.map.removeLayer(this.ecasLayerGroup);
    }
    if (this.productoresLayerGroup) {
      this.map.removeLayer(this.productoresLayerGroup);
    }

    this.markerClusterGroup = L.markerClusterGroup({
      chunkedLoading: true,
      chunkInterval: 100,
      chunkDelay: 20,
      removeOutsideVisibleBounds: true,
      chunkProgress: (processed, total) => {
        if (this.renderingInProgress) {
          const progress = Math.min(80 + (processed / total) * 15, 95);
          this.loadingProgress = progress;
          this.loadingMessage = `Renderizando marcadores... ${processed}/${total}`;
          this.cdr.detectChanges();
        }
      },
      disableClusteringAtZoom: 16,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: false,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      animate: false,
      iconCreateFunction: this.createClusterIcon
    });

    this.ecasLayerGroup = L.layerGroup();
    this.productoresLayerGroup = L.layerGroup();

    this.map.addLayer(this.markerClusterGroup);
    this.map.addLayer(this.ecasLayerGroup);
    this.map.addLayer(this.productoresLayerGroup);

 const baseLayers = {
  '🗺️ Mapa Base (OSM)': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }),
  '🛰️ Satelital (Esri)': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles © Esri'
  }),
  '🧭 Claro (CartoDB Positron)': L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap & CartoDB'
  }),
  '🌃 Oscuro (CartoDB Dark)': L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap & CartoDB'
  }),
  '🛣️ Político y Calles (Esri)': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles © Esri'
  }),
  '📚 Enciclopédico (Wikimedia)': L.tileLayer('https://maps.wikimedia.org/osm-intl/{z}/{x}/{y}{r}.png', {
    attribution: '© Wikimedia Maps'
  })
};


    const overlays = {
      'Productores': this.markerClusterGroup,
      'ECAs': this.ecasLayerGroup
    };

    L.control.layers(baseLayers, overlays).addTo(this.map);
  }

  private createClusterIcon(cluster: L.MarkerCluster): L.DivIcon {
    const count = cluster.getChildCount();
    let size = 40;
    let color = '#e74c3c';

    if (count > 100) {
      size = 60;
      color = '#2980b9';
    } else if (count > 50) {
      size = 50;
      color = '#f39c12';
    }

    return L.divIcon({
      html: `<div style="
        width:${size}px;
        height:${size}px;
        background:${color};
        border-radius:50%;
        border:3px solid white;
        display:flex;
        align-items:center;
        justify-content:center;
        color:white;
        font-weight:bold;
        font-size:${size > 50 ? '16px' : '14px'};
        box-shadow:0 2px 6px rgba(0,0,0,0.3);
      ">${count}</div>`,
      className: '',
      iconSize: L.point(size, size, true)
    });
  }

  private updateAreaInfo(): void {
    this.searchBounds = this.map.getBounds();
    this.updateCoordinatesText();
  }

  private updateCoordinatesText(): void {
    if (this.searchBounds) {
      const center = this.searchBounds.getCenter();
      const zoom = this.map.getZoom();
      this.coordinatesText = `Centro: ${center.lat.toFixed(4)}, ${center.lng.toFixed(4)} | Zoom: ${zoom}`;
      this.cdr.detectChanges();
    }
  }

  public async buscarUbicacion(): Promise<void> {
    if (!this.searchQuery.trim()) return;

    this.isSearching = true;
    this.loadingMessage = 'Buscando ubicación...';
    this.loadingProgress = 10;
    this.cdr.detectChanges();

    try {
      const query = encodeURIComponent(this.searchQuery + ', México');
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1&countrycodes=mx`);
      const data = await response.json();

      if (data && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);

        if (this.mexicoBounds.contains([lat, lon])) {
          const latLng = L.latLng(lat, lon);

          this.map.flyTo(latLng, 15, {
            duration: 1,
            easeLinearity: 0.25
          });

          if (this.marker) {
            this.marker.setLatLng(latLng);
          } else {
            this.marker = L.marker(latLng, {
              draggable: true,
              icon: L.divIcon({
                className: 'custom-marker',
                html: `<div style="background:#2c7be5; width:24px; height:24px; border-radius:50%; border:3px solid white;"></div>`,
                iconSize: [24, 24]
              })
            }).addTo(this.map);

            this.marker.on('dragend', () => {
              const newPos = this.marker?.getLatLng();
              if (newPos) {
                this.map.flyTo(newPos, 15);
              }
            });
          }
        } else {
          alert('La ubicación debe estar dentro de México');
        }
      } else {
        alert('Ubicación no encontrada');
      }
    } catch (error) {
      console.error('Error en la búsqueda:', error);
      alert('Error al buscar la ubicación');
    } finally {
      this.isSearching = false;
      this.loadingProgress = 0;
      this.cdr.detectChanges();
    }
  }

  public async searchInArea(): Promise<void> {
    if (!this.searchBounds) return;

    this.isSearching = true;
    this.loadingProgress = 0;
    this.loadingMessage = 'Preparando búsqueda...';
    this.cdr.detectChanges();

    // Limpiar filtros unificados
    this.filtroCategoria = [];
    this.filtroCultivo = [];
    this.filtroSexo = [];
    this.filtroCurp = '';
    this.filtroEntidad = [];
    this.filtroMunicipio = [];

    const ne = this.searchBounds.getNorthEast();
    const sw = this.searchBounds.getSouthWest();
let usuario = this._UtilidadService.obtenerSesionUsuarioStorage(); // Ajustar según autenticación si es necesario
    const filtro: PRONATDASHFiltroCuadranteDTO = {
      latMin: sw.lat,
      latMax: ne.lat,
      lonMin: sw.lng,
      lonMax: ne.lng,
      iCveUsuario: usuario?.iCveUsuario  // Ajustar según autenticación si es necesario
    };

    try {
      // Paso 1: limpiar datos y mostrar leyenda
      this.listaProductores = [];
      this.listaECAS = [];
      this.totalProductores = 0;
      this.totalProductoresHombres = 0;
      this.totalProductoresMujeres = 0;
      this.totalECAS = 0;
      this.markerClusterGroup.clearLayers();
      this.ecasLayerGroup.clearLayers();
      this.currentMarkers = [];

      // Paso 2: obtener datos y poblar tablas
      this.loadingMessage = 'Obteniendo productores...';
      this.loadingProgress = 20;
      this.cdr.detectChanges();
      
      const productoresResponse = await lastValueFrom(this.dashservice.PRONAT_GetProductoresInAreaPorSexo(filtro));
      const resultadosProductores: PRONATDASHGetProductoresInAreaPorSexoDTO[] = productoresResponse.value || [];

      this.loadingMessage = 'Obteniendo ECAs...';
      this.loadingProgress = 40;
      this.cdr.detectChanges();
      const ecasResponse = await lastValueFrom(this.dashservice.PRONAT_DASH_GetECAsInArea(filtro));
      const resultadosECAs: PRONATDASHGetECAsInAreaDTO[] = ecasResponse.value || [];

      // Procesar y poblar tablas
      this.loadingMessage = 'Procesando información...';
      this.loadingProgress = 60;
      this.cdr.detectChanges();
      this.listaProductores = resultadosProductores;
      this.listaECAS = resultadosECAs;
      this.totalProductores = resultadosProductores.length;
      this.totalECAS = resultadosECAs.length;
      this.totalProductoresHombres = resultadosProductores.filter(p => p.cSexo === 'Hombre').length;
      this.totalProductoresMujeres = resultadosProductores.filter(p => p.cSexo === 'Mujer').length;
      
      // Inicializar opciones de filtros unificados
      this.categorias = Array.from(new Set([
        ...resultadosECAs.map(e => e.cDescCategoriaCultivo).filter(Boolean),
        ...resultadosProductores.map(p => p.cDescCategoriaCultivo).filter(Boolean)
      ]));
      this.cultivos = Array.from(new Set([
        ...resultadosECAs.map(e => e.cDescCultivoSistema).filter(Boolean),
        ...resultadosProductores.map(p => p.cDescCultivoSistema).filter(Boolean)
      ]));
      
      // Inicializar datos filtrados con todos los datos (listas completas)
      this.filteredECAS = this.listaECAS;
      this.filteredProductores = this.listaProductores;
      
      this.entidadesFederativas = Array.from(new Set([
        ...resultadosProductores.map(p => p.cDescEntidadFederativa).filter(Boolean),
        ...resultadosECAs.map(e => e.cDescEntidadFederativa).filter(Boolean)
      ]));
      this.updateMunicipios();

      // Paso 3: mostrar leyenda de renderizando y generar clusters
      this.loadingMessage = 'Renderizando clusters...';
      this.loadingProgress = 80;
      this.cdr.detectChanges();
      await this.renderClustersOnly(resultadosProductores, resultadosECAs);

      // Paso 4: clusters listos, cerrar pantalla de cargando
      this.loadingProgress = 100;
      this.loadingMessage = 'Clusters generados';
      this.isSearching = false;
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error al obtener datos:', error);
      alert('Ocurrió un error al obtener los datos');
      this.isSearching = false;
      this.cdr.detectChanges();
    }
  }

  private async renderClustersOnly(
    productores: PRONATDASHGetProductoresInAreaPorSexoDTO[],
    ecas: PRONATDASHGetECAsInAreaDTO[]
  ): Promise<void> {
    this.renderingInProgress = true;
    this.markerClusterGroup.clearLayers();
    this.ecasLayerGroup.clearLayers();
    this.currentMarkers = [];
    
    // Limpiar clusters de cultivos anteriores
    this.cultivoClusterGroups.forEach(group => {
      this.map.removeLayer(group);
    });
    this.cultivoClusterGroups.clear();

    // Si se muestran iconos de cultivo, agrupar por cultivo
    if (this.showCultivoIconsOnMap) {
      const productosPorCultivo = new Map<string, any[]>();
      productores.forEach(prod => {
        const cultivo = prod.cDescCultivoSistema || 'OTROS';
        if (!productosPorCultivo.has(cultivo)) {
          productosPorCultivo.set(cultivo, []);
        }
        productosPorCultivo.get(cultivo)!.push(prod);
      });
      
      // Crear un cluster por cada cultivo
      productosPorCultivo.forEach((prods, cultivo) => {
        const color = this.getCultivoColor(cultivo);
        const clusterGroup = L.markerClusterGroup({
          chunkedLoading: true,
          chunkInterval: 100,
          chunkDelay: 20,
          removeOutsideVisibleBounds: true,
          disableClusteringAtZoom: 16,
          maxClusterRadius: 50,
          spiderfyOnMaxZoom: false,
          showCoverageOnHover: false,
          zoomToBoundsOnClick: true,
          animate: false,
          iconCreateFunction: (cluster) => {
            const count = cluster.getChildCount();
            return L.divIcon({
              html: `<div style="background:${color};width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;box-shadow:0 2px 8px rgba(0,0,0,0.3);">${count}</div>`,
              className: 'custom-cluster-icon',
              iconSize: L.point(40, 40)
            });
          }
        });
        
        prods.forEach(prod => {
          if (prod.flatitud && prod.flongitud) {
            const iconUrl = this.getCultivoIcon(cultivo);
            const divIcon = L.divIcon({
              html: `
                <div style="position:relative;width:32px;height:32px;background:${color};border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,0.3);">
                  <img src="${iconUrl}" style="width:24px;height:24px;filter:brightness(0) invert(1);">
                </div>
              `,
              className: 'custom-cultivo-icon',
              iconSize: [32, 32],
              iconAnchor: [16, 16],
              popupAnchor: [0, -16]
            });
            const marker = L.marker([prod.flatitud, prod.flongitud], { icon: divIcon });
            marker.on('click', () => {
              if (this.map.getZoom() > 10) {
                marker.bindPopup(`
                  <div style="min-width: 180px; font-size: 13px;">
                    <h4 style="margin: 0 0 8px 0; color: #2c3e50;">👤 Productor</h4>
                    <p style="margin: 2px 0;"><strong>CURP:</strong> ${prod.cCURP || 'N/D'}</p>
                    <p style="margin: 2px 0;"><strong>Cultivo:</strong> ${prod.cDescCultivoSistema || 'N/D'}</p>
                    <p style="margin: 2px 0;"><strong>Sexo:</strong> ${prod.cSexo === 'H' ? '👨 Hombre' : '👩 Mujer'}</p>
                    <p style="margin: 2px 0;"><strong>Ubicación:</strong> ${prod.flatitud?.toFixed(8)}, ${prod.flongitud?.toFixed(8)}</p>
                  </div>
                `, { maxWidth: 250 }).openPopup();
              }
            });
            clusterGroup.addLayer(marker);
          }
        });
        
        this.cultivoClusterGroups.set(cultivo, clusterGroup);
        this.map.addLayer(clusterGroup);
      });
      
      // Renderizar ECAs como puntos normales (no por cultivo)
      for (const eca of ecas) {
        if (eca.flatitud && eca.flongitud) {
          const marker = L.circleMarker([eca.flatitud, eca.flongitud], {
            radius: 6,
            fillColor: '#7c3aed',
            color: '#fff',
            weight: 1,
            opacity: 0.8,
            fillOpacity: 0.9
          });
          marker.on('click', () => {
            if (this.map.getZoom() > 10) {
              marker.bindPopup(`
                <div style="min-width: 220px; font-size: 13px;">
                  <h4 style="margin: 0 0 8px 0; color: #7c3aed;">🏢 ECA</h4>
                  <p style="margin: 2px 0;"><strong>Clave:</strong> ${eca.cCveECA_SADER || 'N/D'}</p>
                  <p style="margin: 2px 0;"><strong>Nombre:</strong> ${eca.cNombreECA || 'N/D'}</p>
                  <p style="margin: 2px 0;"><strong>Categoría:</strong> ${eca.cDescCategoriaCultivo || 'N/D'}</p>
                  <p style="margin: 2px 0;"><strong>Cultivo:</strong> ${eca.cDescCultivoSistema || 'N/D'}</p>
                  <p style="margin: 2px 0;"><strong>Ubicación:</strong> ${eca.flatitud?.toFixed(4)}, ${eca.flongitud?.toFixed(4)}</p>
                </div>
              `, { maxWidth: 300 }).openPopup();
            }
          });
          this.ecasLayerGroup.addLayer(marker);
        }
      }
      
      this.renderingInProgress = false;
      this.loadingProgress = 100;
      this.cdr.detectChanges();
      return;
    }

    // Render productores como clusters (modo normal sin cultivos)
    if (productores.length > 0) {
      const totalBatches = Math.ceil(productores.length / this.batchSize);
      for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const start = batchIndex * this.batchSize;
        const end = Math.min(start + this.batchSize, productores.length);
        const batch = productores.slice(start, end);
        const markers: any[] = [];
        for (const prod of batch) {
          if (prod.flatitud && prod.flongitud) {
            let marker: any;
            
            if (this.showCultivoIconsOnMap) {
              // Crear marcador con icono de cultivo coloreado
              const iconUrl = this.getCultivoIcon(prod.cDescCultivoSistema);
              const color = this.getCultivoColor(prod.cDescCultivoSistema);
              const divIcon = L.divIcon({
                html: `
                  <div style="position:relative;width:32px;height:32px;background:${color};border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,0.3);">
                    <img src="${iconUrl}" style="width:24px;height:24px;filter:brightness(0) invert(1);">
                  </div>
                `,
                className: 'custom-cultivo-icon',
                iconSize: [32, 32],
                iconAnchor: [16, 16],
                popupAnchor: [0, -16]
              });
              marker = L.marker([prod.flatitud, prod.flongitud], { icon: divIcon });
            } else {
              // Crear marcador circular por sexo
              const color = prod.cSexo === 'H' ? '#3498db' : '#e91e63';
              marker = L.circleMarker([prod.flatitud, prod.flongitud], {
                radius: 5,
                fillColor: color,
                color: '#fff',
                weight: 1,
                opacity: 0.8,
                fillOpacity: 0.8
              });
            }
            
            marker.on('click', () => {
              if (this.map.getZoom() > 10) {
                marker.bindPopup(`
                  <div style=\"min-width: 180px; font-size: 13px;\">
                    <h4 style=\"margin: 0 0 8px 0; color: #2c3e50;\">👤 Productor</h4>
                    <p style=\"margin: 2px 0;\"><strong>CURP:</strong> ${prod.cCURP || 'N/D'}</p>
                    <p style=\"margin: 2px 0;\"><strong>Cultivo:</strong> ${prod.cDescCultivoSistema || 'N/D'}</p>
                    <p style=\"margin: 2px 0;\"><strong>Sexo:</strong> ${prod.cSexo === 'H' ? '👨 Hombre' : '👩 Mujer'}</p>
                    <p style=\"margin: 2px 0;\"><strong>Ubicación:</strong> ${prod.flatitud?.toFixed(8)}, ${prod.flongitud?.toFixed(8)}</p>
                  </div>
                `, { maxWidth: 250 }).openPopup();
              }
            });
            markers.push(marker);
            this.currentMarkers.push(marker);
          }
        }
        for (const marker of markers) {
          this.markerClusterGroup.addLayer(marker);
        }
        let progress = 80 + ((batchIndex + 1) / totalBatches) * 15;
        progress = Math.round(progress * 100) / 100;
        this.loadingProgress = Math.min(progress, 95);
        let percent = (end / productores.length) * 100;
        percent = Math.round(percent * 100) / 100;
        this.loadingMessage = `Renderizando clusters... ${end}/${productores.length} (${percent.toFixed(2)}%)`;
        this.cdr.detectChanges();
        if (batchIndex < totalBatches - 1) {
          await new Promise(resolve => setTimeout(resolve, this.processingTimeout));
        }
      }
    }

    // Render ECAs (sin popups automáticos)
    for (const eca of ecas) {
      if (eca.flatitud && eca.flongitud) {
        let marker: any;
        
        if (this.showCultivoIconsOnMap) {
          // Crear marcador con icono de cultivo coloreado
          const iconUrl = this.getCultivoIcon(eca.cDescCultivoSistema);
          const color = this.getCultivoColor(eca.cDescCultivoSistema);
          const divIcon = L.divIcon({
            html: `
              <div style="position:relative;width:32px;height:32px;background:${color};border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,0.3);">
                <img src="${iconUrl}" style="width:24px;height:24px;filter:brightness(0) invert(1);">
              </div>
            `,
            className: 'custom-cultivo-icon',
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -16]
          });
          marker = L.marker([eca.flatitud, eca.flongitud], { icon: divIcon });
        } else {
          // Crear marcador circular
          marker = L.circleMarker([eca.flatitud, eca.flongitud], {
            radius: 6,
            fillColor: '#7c3aed',
            color: '#fff',
            weight: 1,
            opacity: 0.8,
            fillOpacity: 0.9
          });
        }
        
        marker.on('click', () => {
          if (this.map.getZoom() > 10) {
            marker.bindPopup(`
              <div style=\"min-width: 220px; font-size: 13px;\">
                <h4 style=\"margin: 0 0 8px 0; color: #7c3aed;\">🏢 ECA</h4>
                <p style=\"margin: 2px 0;\"><strong>Clave:</strong> ${eca.cCveECA_SADER || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Nombre:</strong> ${eca.cNombreECA || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Categoría:</strong> ${eca.cDescCategoriaCultivo || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Cultivo:</strong> ${eca.cDescCultivoSistema || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Ubicación:</strong> ${eca.flatitud?.toFixed(4)}, ${eca.flongitud?.toFixed(4)}</p>
              </div>
            `, { maxWidth: 300 }).openPopup();
          }
        });
        this.ecasLayerGroup.addLayer(marker);
        this.currentMarkers.push(marker);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 200));
    this.renderingInProgress = false;
  }

  // Métodos de renderizado del mapa

  // Método unificado para aplicar filtros a ambas tablas y al mapa
  public aplicarFiltrosUnificados(): void {
    this.isFiltering = true;
    this.pageIndexProd = 0;
    this.pageIndexEca = 0;
    this.cdr.detectChanges();

    setTimeout(() => {
      try {
        // Filtrar productores
        let productoresFiltrados = this.listaProductores;
        
        if (this.filtroCategoria.length > 0) {
          productoresFiltrados = productoresFiltrados.filter(p => 
            this.filtroCategoria.includes(p.cDescCategoriaCultivo));
        }
        if (this.filtroCultivo.length > 0) {
          productoresFiltrados = productoresFiltrados.filter(p => 
            this.filtroCultivo.includes(p.cDescCultivoSistema));
        }
        if (this.filtroEntidad.length > 0) {
          productoresFiltrados = productoresFiltrados.filter(p => 
            this.filtroEntidad.includes(p.cDescEntidadFederativa));
        }
        if (this.filtroMunicipio.length > 0) {
          productoresFiltrados = productoresFiltrados.filter(p => 
            this.filtroMunicipio.includes(p.cDescMunicipio));
        }
        if (this.filtroSexo.length > 0) {
          productoresFiltrados = productoresFiltrados.filter(p => 
            this.filtroSexo.includes(p.cSexo));
        }
        if (this.filtroCurp && this.filtroCurp.trim().length > 0) {
          const q = this.filtroCurp.toLowerCase();
          productoresFiltrados = productoresFiltrados.filter(p => 
            (p.cCURP || '').toLowerCase().includes(q));
        }

        // Filtrar ECAs
        let ecasFiltradas = this.listaECAS;
        
        if (this.filtroCategoria.length > 0) {
          ecasFiltradas = ecasFiltradas.filter(eca => 
            this.filtroCategoria.includes(eca.cDescCategoriaCultivo));
        }
        if (this.filtroCultivo.length > 0) {
          ecasFiltradas = ecasFiltradas.filter(eca => 
            this.filtroCultivo.includes(eca.cDescCultivoSistema));
        }
        if (this.filtroEntidad.length > 0) {
          ecasFiltradas = ecasFiltradas.filter(eca => 
            this.filtroEntidad.includes(eca.cDescEntidadFederativa));
        }
        if (this.filtroMunicipio.length > 0) {
          ecasFiltradas = ecasFiltradas.filter(eca => 
            this.filtroMunicipio.includes(eca.cDescMunicipio));
        }

        // Actualizar arrays filtrados y totales
        this.filteredProductores = productoresFiltrados;
        this.filteredECAS = ecasFiltradas;
        this.totalProductores = productoresFiltrados.length;
        this.totalECAS = ecasFiltradas.length;
        this.totalProductoresHombres = productoresFiltrados.filter(p => p.cSexo === 'Hombre').length;
        this.totalProductoresMujeres = productoresFiltrados.filter(p => p.cSexo === 'Mujer').length;

        // Actualizar mapa con datos filtrados
        this.renderClustersOnly(productoresFiltrados, ecasFiltradas);

        this.isFiltering = false;
        this.cdr.detectChanges();
      } catch (error) {
        console.error('Error al aplicar filtros:', error);
        this.isFiltering = false;
        this.cdr.detectChanges();
      }
    }, 50);
  }

  // Método para limpiar filtros unificados
  public limpiarFiltrosUnificados(): void {
    this.filtroCategoria = [];
    this.filtroCultivo = [];
    this.filtroEntidad = [];
    this.filtroMunicipio = [];
    this.filtroSexo = [];
    this.filtroCurp = '';
    this.aplicarFiltrosUnificados();
  }

  // Métodos de renderizado del mapa (obsoletos, ahora se usa renderClustersOnly directamente)
  private renderFilteredECALayer() {
    this.ecasLayerGroup.clearLayers();
    this.ecasMarkerMap.clear();
    this.filteredECAS.forEach(eca => {
      if (eca.flatitud && eca.flongitud) {
        const marker = L.circleMarker([eca.flatitud, eca.flongitud], {
          radius: 6,
          fillColor: '#7c3aed',
          color: '#fff',
          weight: 1,
          opacity: 0.8,
          fillOpacity: 0.9
        });
        marker.on('click', () => {
          if (this.map.getZoom() > 10) {
            marker.bindPopup(`
              <div style=\"min-width: 220px; font-size: 13px;\">
                <h4 style=\"margin: 0 0 8px 0; color: #7c3aed;\">🏢 ECA</h4>
                <p style=\"margin: 2px 0;\"><strong>Clave:</strong> ${eca.cCveECA_SADER || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Nombre:</strong> ${eca.cNombreECA || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Categoría:</strong> ${eca.cDescCategoriaCultivo || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Cultivo:</strong> ${eca.cDescCultivoSistema || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Ubicación:</strong> ${eca.flatitud?.toFixed(4)}, ${eca.flongitud?.toFixed(4)}</p>
              </div>
            `, { maxWidth: 300 }).openPopup();
          }
        });
        this.ecasLayerGroup.addLayer(marker);
        if (eca.cCveECA_SADER) {
          this.ecasMarkerMap.set(eca.cCveECA_SADER, marker);
        }
      }
    });
  }

  private renderFilteredProductoresLayer() {
  this.markerClusterGroup.clearLayers();
  this.productoresMarkerMap.clear();
  this.filteredProductores.forEach(prod => {
      if (prod.flatitud && prod.flongitud) {
        const color = prod.cSexo === 'H' ? '#3498db' : '#e91e63';
        const marker = L.circleMarker([prod.flatitud, prod.flongitud], {
          radius: 5,
          fillColor: color,
          color: '#fff',
          weight: 1,
          opacity: 0.8,
          fillOpacity: 0.8
        });
        marker.on('click', () => {
          if (this.map.getZoom() > 10) {
            marker.bindPopup(`
              <div style=\"min-width: 180px; font-size: 13px;\">
                <h4 style=\"margin: 0 0 8px 0; color: #2c3e50;\">👤 Productor</h4>
                <p style=\"margin: 2px 0;\"><strong>CURP:</strong> ${prod.cCURP || 'N/D'}</p>
                <p style=\"margin: 2px 0;\"><strong>Sexo:</strong> ${prod.cSexo === 'H' ? '👨 Hombre' : '👩 Mujer'}</p>
                <p style=\"margin: 2px 0;\"><strong>Ubicación:</strong> ${prod.flatitud?.toFixed(4)}, ${prod.flongitud?.toFixed(4)}</p>
              </div>
            `, { maxWidth: 250 }).openPopup();
          }
        });
        this.markerClusterGroup.addLayer(marker);
        if (prod.cCURP) {
          this.productoresMarkerMap.set(prod.cCURP, marker);
        }
      }
    });
  }

  public resetMapView(): void {
    if (this.isSearching) return;

    this.map.flyTo([23.6345, -102.5528], 5, {
      duration: 1
    });

    this.listaProductores = [];
    this.listaECAS = [];
    this.totalProductores = 0;
    this.totalProductoresHombres = 0;
    this.totalProductoresMujeres = 0;
    this.totalECAS = 0;

    this.markerClusterGroup.clearLayers();
    this.ecasLayerGroup.clearLayers();
    this.currentMarkers = [];

    if (this.marker) {
      this.map.removeLayer(this.marker);
      this.marker = null;
    }

    this.searchQuery = '';
    this.updateAreaInfo();
  }

  // Pagination methods
  get pagedProductores() {
    const start = this.pageIndexProd * this.pageSizeProd;
    return this.listaProductores.slice(start, start + this.pageSizeProd);
  }

  get pagedECAS() {
    const start = this.pageIndexEca * this.pageSizeEca;
    return this.listaECAS.slice(start, start + this.pageSizeEca);
  }

  get pagedFilteredECAS() {
    const start = this.pageIndexEca * this.pageSizeEca;
    return this.filteredECAS.slice(start, start + this.pageSizeEca);
  }

  get pagedFilteredProductores() {
    const start = this.pageIndexProd * this.pageSizeProd;
    return this.filteredProductores.slice(start, start + this.pageSizeProd);
  }

  onPageChangeProd(event: PageEvent) {
    this.pageIndexProd = event.pageIndex;
    this.pageSizeProd = event.pageSize;
  // La paginación se aplica por el getter pagedFilteredProductores
  this.cdr.detectChanges();
  }


  onPageChangeEca(event: PageEvent) {
    this.pageIndexEca = event.pageIndex;
    this.pageSizeEca = event.pageSize;
  }
     
  downloadProductoresCSV(): void {
    if (!this.listaProductores.length) return;
    const headers = [ 'Entidad','Municipio', 'CURP', 'Sexo', 'Latitud', 'Longitud', 'Categoría', 'Cultivo'];
    const rows = this.listaProductores.map(p => [
      p.cDescEntidadFederativa || 'N/D',
      p.cDescMunicipio || 'N/D',
      p.cCURP || 'N/D',
      p.cSexo || 'N/D',
      p.flatitud ?? '',
      p.flongitud ?? '',
      p.cDescCategoriaCultivo || 'N/D',
      p.cDescCultivoSistema || 'N/D'
    ]);
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `productores_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  downloadECASCSV(): void {
    if (!this.listaECAS.length) return;
    const headers = ['Clave ECA', 'Nombre', 'Latitud', 'Longitud'];
    const rows = this.listaECAS.map(e => [
      e.cCveECA_SADER || 'N/D',
      e.cNombreECA || 'N/D',
      e.flatitud ?? '',
      e.flongitud ?? ''
    ]);
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ecas_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  public centrarEnProductor(prod: PRONATDASHGetProductoresInAreaPorSexoDTO): void {
    if (prod.flatitud && prod.flongitud && this.map) {
      this.map.setView([prod.flatitud, prod.flongitud], 16, { animate: true });

      setTimeout(() => {
        const mapDiv = document.getElementById('map-cuadrante');
        if (mapDiv) {
          mapDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        let marker: L.CircleMarker;
        if (prod.cCURP && this.productoresMarkerMap.has(prod.cCURP)) {
          marker = this.productoresMarkerMap.get(prod.cCURP)!;
        } else {
          const color = prod.cSexo === 'H' ? '#3498db' : '#e91e63';
          marker = L.circleMarker([prod.flatitud!, prod.flongitud!], {
            radius: 5,
            fillColor: color,
            color: '#fff',
            weight: 1,
            opacity: 0.8,
            fillOpacity: 0.8
          });
          this.markerClusterGroup.addLayer(marker);
          if (prod.cCURP) {
            this.productoresMarkerMap.set(prod.cCURP, marker);
          }
        }

        marker.unbindPopup();
        marker.bindPopup(`
          <div style=\"min-width: 180px; font-size: 13px;\">
            <h4 style=\"margin: 0 0 8px 0; color: #2c3e50;\">👤 Productor</h4>
            <p style=\"margin: 2px 0;\"><strong>CURP:</strong> ${prod.cCURP || 'N/D'}</p>
            <p style=\"margin: 2px 0;\"><strong>Sexo:</strong> ${prod.cSexo === 'H' ? '👨 Hombre' : '👩 Mujer'}</p>
            <p style=\"margin: 2px 0;\"><strong>Ubicación:</strong> ${prod.flatitud?.toFixed(8)}, ${prod.flongitud?.toFixed(8)}</p>
          </div>
        `, { maxWidth: 250 });
        marker.openPopup();
      }, 700);
    }
  }

  public centrarEnECA(eca: PRONATDASHGetECAsInAreaDTO): void {
    if (eca.flatitud && eca.flongitud && this.map) {
      this.map.setView([eca.flatitud, eca.flongitud], 16, { animate: true });

      setTimeout(() => {
        const mapDiv = document.getElementById('map-cuadrante');
        if (mapDiv) {
          mapDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        let marker: L.CircleMarker;

        if (eca.cCveECA_SADER && this.ecasMarkerMap.has(eca.cCveECA_SADER)) {
          marker = this.ecasMarkerMap.get(eca.cCveECA_SADER)!;
        } else {
          marker = L.circleMarker([eca.flatitud!, eca.flongitud!], {
            radius: 8,
            fillColor: '#7c3aed',
            color: '#fff',
            weight: 2,
            opacity: 0.9,
            fillOpacity: 0.8
          });

          this.markerClusterGroup.addLayer(marker);
          if (eca.cCveECA_SADER) {
            this.ecasMarkerMap.set(eca.cCveECA_SADER, marker);
          }
        }

        marker.unbindPopup();
        marker.bindPopup(`
          <div style=\"min-width: 220px; font-size: 13px;\">
            <h4 style=\"margin: 0 0 8px 0; color: #7c3aed;\">🏢 ECA</h4>
            <p style=\"margin: 2px 0;\"><strong>Clave:</strong> ${eca.cCveECA_SADER || 'N/D'}</p>
            <p style=\"margin: 2px 0;\"><strong>Nombre:</strong> ${eca.cNombreECA || 'N/D'}</p>
            <p style=\"margin: 2px 0;\"><strong>Categoría:</strong> ${eca.cDescCategoriaCultivo || 'N/D'}</p>
            <p style=\"margin: 2px 0;\"><strong>Cultivo:</strong> ${eca.cDescCultivoSistema || 'N/D'}</p>
            <p style=\"margin: 2px 0;\"><strong>Ubicación:</strong> ${eca.flatitud?.toFixed(4)}, ${eca.flongitud?.toFixed(4)}</p>
          </div>
        `, { maxWidth: 300 });
        marker.openPopup();
      }, 700);
    }
  }

  // Actualizar municipios cuando cambia la selección de entidad
  updateMunicipios() {
    if (this.filtroEntidad.length > 0) {
      this.municipios = Array.from(new Set([
        ...this.listaProductores
          .filter(p => this.filtroEntidad.includes(p.cDescEntidadFederativa))
          .map(p => p.cDescMunicipio)
          .filter(Boolean),
        ...this.listaECAS
          .filter(e => this.filtroEntidad.includes(e.cDescEntidadFederativa))
          .map(e => e.cDescMunicipio)
          .filter(Boolean)
      ]));
      this.filtroMunicipio = this.filtroMunicipio.filter(mun => this.municipios.includes(mun));
    } else {
      this.municipios = Array.from(new Set([
        ...this.listaProductores.map(p => p.cDescMunicipio).filter(Boolean),
        ...this.listaECAS.map(e => e.cDescMunicipio).filter(Boolean)
      ]));
    }
  }
  
  onEntidadChange() {
    this.updateMunicipios();
    this.filtroMunicipio = [];
  }
}