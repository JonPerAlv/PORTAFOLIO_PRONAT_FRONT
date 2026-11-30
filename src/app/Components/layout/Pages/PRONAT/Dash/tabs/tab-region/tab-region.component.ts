import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { HttpClient } from '@angular/common/http';
import * as turf from '@turf/turf';
import { Feature, Polygon, MultiPolygon, FeatureCollection, GeoJsonProperties } from 'geojson';
import { ChartDataset, ChartOptions } from 'chart.js';
import { DASHDetalleCultivosDTO } from 'src/app/Interfaces/dash-detalle-cultivos-dto';
import { lastValueFrom } from 'rxjs';
import { DASHFiltrosDTO } from 'src/app/Interfaces/dash-filtros-dto';
import { DASHService } from 'src/app/Services/dash.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DASHTotalesDTO } from 'src/app/Interfaces/dash-totales-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';

interface StyledGeoJSONLayer extends L.Layer {
  feature: Feature<Polygon | MultiPolygon, GeoJsonProperties>;
  setStyle: (style: L.PathOptions) => this;
  getBounds: () => L.LatLngBounds;
  toGeoJSON: () => Feature<Polygon | MultiPolygon>;
}

const REGION_COLORS: { [key: number]: string } = {
  1: '#6D4C41', 2: '#008080', 3: '#003366', 4: '#B8860B',
  5: '#800000', 6: '#2F4F4F', 7: '#556B2F'
};

@Component({
    selector: 'app-tab-region',
    templateUrl: './tab-region.component.html',
    styleUrls: ['./tab-region.component.css'],
    standalone: false
})
export class TabRegionComponent implements OnInit, AfterViewInit {
  private map!: L.Map;
  private regionLayerGroup = L.layerGroup();
  public selectedRegion: { layer: StyledGeoJSONLayer, regionName: string, estados: string[], regionId: number } | null = null;
  private highlightLayer: L.Layer | null = null;
  private regionLayers: { [regionId: number]: StyledGeoJSONLayer } = {};
  public selectedRegionId: number | null = null;
  public isLoading = false;

  public totalProductores = 0;
  public totalECAs = 0;
  public relacionesActivas = 0;
  public promedioECAsPorTecnico = 0;
  public totalHombres = 0;
  public totalMujeres = 0;

  // Exponer Math para uso en template
  Math = Math;

  // Datos para gráficos - ahora tenemos 3 conjuntos de datos
  public datosTecnicos: DASHDetalleCultivosDTO[] = [];
  public datosProductores: DASHDetalleCultivosDTO[] = [];
  public datosECAs: DASHDetalleCultivosDTO[] = [];

  // Opciones para gráficos - 3 diferentes
  public barChartOptions: any; // Gráfica de barras para Técnicos
  public radarChartOptions: any; // Gráfica radial para Productores
  public pieChartOptions: any; // Gráfica de dona para ECAs

  // Colores e iconos para categorías
  categoryColors: any = {
    'GRANOS': '#4CAF50',
    'HORTALIZAS': '#FF9800',
    'PECUARIO': '#9C27B0',
    'PERENNES': '#2196F3',
    'SISTEMAS AGROFORESTALES': '#795548',
    'OTROS CULTIVOS': '#607D8B'
  };

  categoryIcons: any = {
    'GRANOS': 'fa-seedling',
    'HORTALIZAS': 'fa-carrot',
    'PECUARIO': 'fa-cow',
    'PERENNES': 'fa-tree',
    'SISTEMAS AGROFORESTALES': 'fa-leaf',
    'OTROS CULTIVOS': 'fa-box'
  };

  regiones = [
    { nombre: 'NORTE', regionId: 4 },
    { nombre: 'ORIENTE', regionId: 5 },
    { nombre: 'BAJIO', regionId: 1 },
    { nombre: 'CENTRO SUR', regionId: 3 },
    { nombre: 'CENTRO NORTE', regionId: 2 },
    { nombre: 'PENINSULA', regionId: 6 },
    { nombre: 'SUR', regionId: 7 }
  ];

  private regionMapping = [
    { estado: 25, nombre: 'NORTE', regionId: 4 },
    { estado: 26, nombre: 'NORTE', regionId: 4 },
    { estado: 8, nombre: 'NORTE', regionId: 4 },
    { estado: 10, nombre: 'NORTE', regionId: 4 },
    { estado: 6, nombre: 'ORIENTE', regionId: 5 },
    { estado: 14, nombre: 'ORIENTE', regionId: 5 },
    { estado: 18, nombre: 'ORIENTE', regionId: 5 },
    { estado: 32, nombre: 'ORIENTE', regionId: 5 },
    { estado: 24, nombre: 'BAJIO', regionId: 1 },
    { estado: 28, nombre: 'BAJIO', regionId: 1 },
    { estado: 30, nombre: 'BAJIO', regionId: 1 },
    { estado: 15, nombre: 'CENTRO SUR', regionId: 3 },
    { estado: 17, nombre: 'CENTRO SUR', regionId: 3 },
    { estado: 21, nombre: 'CENTRO SUR', regionId: 3 },
    { estado: 29, nombre: 'CENTRO SUR', regionId: 3 },
    { estado: 13, nombre: 'CENTRO NORTE', regionId: 2 },
    { estado: 16, nombre: 'CENTRO NORTE', regionId: 2 },
    { estado: 22, nombre: 'CENTRO NORTE', regionId: 2 },
    { estado: 11, nombre: 'CENTRO NORTE', regionId: 2 },
    { estado: 4, nombre: 'PENINSULA', regionId: 6 },
    { estado: 23, nombre: 'PENINSULA', regionId: 6 },
    { estado: 27, nombre: 'PENINSULA', regionId: 6 },
    { estado: 31, nombre: 'PENINSULA', regionId: 6 },
    { estado: 7, nombre: 'SUR', regionId: 7 },
    { estado: 12, nombre: 'SUR', regionId: 7 },
    { estado: 20, nombre: 'SUR', regionId: 7 }
  ];
  totalProductoresHombres: any;
  totalProductoresMujeres: any;
  totalTecnicos: any;
  totalTecnicosHombres: any;
  totalTecnicosMujeres: any;

  public filtroTabla: string = '';
  public dataSource = new MatTableDataSource<any>();
  
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private cultivoIconMap: Record<string, string> = {
    'ARROZ': 'assets/icons/cultivos/arroz.svg',
    'AMARANTO': 'assets/icons/cultivos/amaranto.svg',
    'MAIZ': 'assets/icons/cultivos/maiz.svg',
    'FRIJOL': 'assets/icons/cultivos/frijol.svg',
    'SORGO': 'assets/icons/cultivos/sorgo.svg',
    'CHIA': 'assets/icons/cultivos/chia.svg',
    'TRIGO HARINERO': 'assets/icons/cultivos/trigoharinero.svg',
    'JITOMATE': 'assets/icons/cultivos/jitomate.svg',
    'CEBOLLA': 'assets/icons/cultivos/cebolla.svg',
    'CHILE': 'assets/icons/cultivos/chile.svg',
    'LECHE': 'assets/icons/cultivos/leche.svg',
    'MIEL': 'assets/icons/cultivos/miel.svg',
    'CAÑA': 'assets/icons/cultivos/cana.svg',
    'CAFE': 'assets/icons/cultivos/cafe.svg',
    'CACAO': 'assets/icons/cultivos/cacao.svg',
    'CEBADA': 'assets/icons/cultivos/cebada.svg',
    'MILPA': 'assets/icons/cultivos/milpa.svg',
    'OTRO': 'assets/icons/cultivos/otro.svg',
    'AVENA': 'assets/icons/cultivos/avena.svg',
    'BIOINSUMOS': 'assets/icons/cultivos/bioinsumos.svg'
  };

  private cultivoPalette: string[] = [
    '#2196F3', '#4CAF50', '#F44336', '#FF9800', '#9C27B0', '#00BCD4',
    '#795548', '#E91E63', '#607D8B', '#CDDC39', '#FF5722', '#009688'
  ];

  constructor(
    private http: HttpClient,
    private dashservice: DASHService,
    private _UtilidadService: UtilidadService,
    private snackBar: MatSnackBar
  ) { }

  ngAfterViewInit(): void {
    if (this.dataSource) {
      this.dataSource.sort = this.sort;
      this.dataSource.paginator = this.paginator;
    }
  }

  ngOnInit(): void {
    this.initEmptyCharts();
    this.http.get('assets/estados.geojson').subscribe((data: any) => {
      this.initMap(data);
    });
  }

  private initEmptyCharts(): void {
    this.barChartOptions = this.createEmptyChartOptions('Técnicos por Cultivo');
    this.radarChartOptions = this.createEmptyChartOptions('Productores por Cultivo');
    this.pieChartOptions = this.createEmptyChartOptions('ECAs por Cultivo');
  }

  private createEmptyChartOptions(title: string): any {
    return {
      title: {
        text: title,
        left: 'center',
        top: 'center',
        textStyle: {
          color: '#999',
          fontWeight: 'normal',
          fontSize: 14
        }
      },
      series: [],
      graphic: {
        type: 'text',
        left: 'center',
        top: 'center',
        style: {
          text: 'Seleccione una región para ver los datos',
          fill: '#999',
          fontSize: 14
        }
      }
    };
  }

  aplicarFiltroTabla() {
    const todosDatos: any[] = [];
    
    // Agregar técnicos
    if (this.datosTecnicos) {
      this.datosTecnicos.forEach(item => {
        if (item.iTotal > 0) {
          todosDatos.push({
            ...item,
            tipo: 'Técnicos'
          });
        }
      });
    }
    
    // Agregar productores
    if (this.datosProductores) {
      this.datosProductores.forEach(item => {
        if (item.iTotal > 0) {
          todosDatos.push({
            ...item,
            tipo: 'Productores'
          });
        }
      });
    }
    
    // Agregar ECAs
    if (this.datosECAs) {
      this.datosECAs.forEach(item => {
        if (item.iTotal > 0) {
          todosDatos.push({
            ...item,
            tipo: 'ECAs'
          });
        }
      });
    }

    this.dataSource.data = todosDatos;
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;

    this.dataSource.filterPredicate = (data: any, filter: string) => {
      return (data.cDescCategoriaCultivo || '').toLowerCase().includes(filter) ||
             (data.cDescCultivoSistema || '').toLowerCase().includes(filter) ||
             (data.tipo || '').toLowerCase().includes(filter);
    };

    this.dataSource.filter = this.filtroTabla.trim().toLowerCase();
  }

  getCultivoIcon(cultivo: string): string {
    const normalized = (cultivo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    return this.cultivoIconMap[normalized] || 'assets/icons/cultivos/otro.svg';
  }

  getCultivoColor(cultivo: string): string {
    if (!cultivo) return this.cultivoPalette[0];
    let hash = 0;
    for (let i = 0; i < cultivo.length; i++) {
      hash = (hash * 31 + cultivo.charCodeAt(i)) >>> 0;
    }
    return this.cultivoPalette[hash % this.cultivoPalette.length];
  }

  private async loadDataForRegion(regionId: number | null): Promise<void> {
    if (!regionId) {
      this.snackBar.open('Debe seleccionar una región para la consulta', 'Cerrar', {
        duration: 3000
      });
      this.initEmptyCharts();
      return;
    }

    this.isLoading = true;

    try {
      await this.cargarTodasLasVistas(regionId);
      await this.calculateSummaryMetrics(regionId);
      this.updateCharts();
      this.aplicarFiltroTabla();
    } catch (error) {
      console.error('Error al cargar datos:', error);
      this.snackBar.open('Error al cargar datos', 'Cerrar', {
        duration: 3000
      });
      this.initEmptyCharts();
    } finally {
      this.isLoading = false;
    }
  }

  async calculateSummaryMetrics(regionId: number): Promise<void> {

    this.CargarProductores(regionId)
    this.CargarTecnicos(regionId)
    this.CargarECAS(regionId)



  }
  
  private async cargarTodasLasVistas(regionId: number) {
    let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    let cultivoFiltro = 0;
    if (usuario.iCveRol === 9) {
      cultivoFiltro = 11
    }
    if (usuario.iCveRol === 10) {
      cultivoFiltro = 12
    }
    if (usuario.iCveRol === 11) {
      cultivoFiltro = 21
    }

    const filtroTecnicos: DASHFiltrosDTO = {
      iTipoConsulta: 1,
      iTipoObjeto: 1,
      iCveEntidadFederativa: null,
      iCveRegion: regionId,
      iCveCultivoFiltro: cultivoFiltro
    };

    const filtroProductores: DASHFiltrosDTO = {
      iTipoConsulta: 1,
      iTipoObjeto: 2,
      iCveEntidadFederativa: null,
      iCveRegion: regionId,
      iCveCultivoFiltro: cultivoFiltro
    };

    const filtroECAs: DASHFiltrosDTO = {
      iTipoConsulta: 1,
      iTipoObjeto: 3,
      iCveEntidadFederativa: null,
      iCveRegion: regionId,
      iCveCultivoFiltro: cultivoFiltro
    };

    try {
      const [resTecnicos, resProductores, resECAs] = await Promise.all([
        lastValueFrom(this.dashservice.PRONAT_DASH_DetalleCultivos(filtroTecnicos)),
        lastValueFrom(this.dashservice.PRONAT_DASH_DetalleCultivos(filtroProductores)),
        lastValueFrom(this.dashservice.PRONAT_DASH_DetalleCultivos(filtroECAs))
      ]);

      this.datosTecnicos = resTecnicos.value || [];
      this.datosProductores = resProductores.value || [];
      this.datosECAs = resECAs.value || [];

      console.log('Técnicos cargados:', this.datosTecnicos.length);
      console.log('Productores cargados:', this.datosProductores.length);
      console.log('ECAs cargados:', this.datosECAs.length);

    } catch (error) {
      console.error('Error al cargar vistas:', error);
      this.datosTecnicos = [];
      this.datosProductores = [];
      this.datosECAs = [];
    }
  }
  
  private updateCharts(): void {
    this.initBarChart();
    this.initRadarChart();
    this.initPieChart();
  }
  async CargarProductores(regionId: any) {
    let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    let cultivoFiltro = 0;
    if (usuario.iCveRol === 9) {
      cultivoFiltro = 11
    }
    if (usuario.iCveRol === 10) {
      cultivoFiltro = 12
    }
    if (usuario.iCveRol === 11) {
      cultivoFiltro = 21
    }

    let filtro: DASHFiltrosDTO = {
      iTipoConsulta: 1,
      iTipoObjeto: 2,
      iCveEntidadFederativa: null,
      iCveRegion: regionId,
      iCveCultivoFiltro: cultivoFiltro

    };

    var response = await lastValueFrom(
      this.dashservice.PRONAT_DASH_ObtenTotales(filtro)
    );
    const resultados: DASHTotalesDTO = response.value || {};

    this.totalProductores = resultados.iTotal || 0;
    this.totalProductoresHombres = resultados.iTotalH || 0;
    this.totalProductoresMujeres = resultados.iTotalM || 0;
  }
  CargarTecnicos(regionID: any) {
    let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    let cultivoFiltro = 0;
    if (usuario.iCveRol === 9) {
      cultivoFiltro = 11
    }
    if (usuario.iCveRol === 10) {
      cultivoFiltro = 12
    }
    if (usuario.iCveRol === 11) {
      cultivoFiltro = 21
    }


    let filtro: DASHFiltrosDTO = {
      iTipoConsulta: 1,
      iTipoObjeto: 1,
      iCveEntidadFederativa: null,
      iCveRegion: regionID,
      iCveCultivoFiltro: cultivoFiltro
    };

    lastValueFrom(this.dashservice.PRONAT_DASH_ObtenTotales(filtro)).then(response => {
      const resultados: DASHTotalesDTO = response.value || {};

      this.totalTecnicos = resultados.iTotal || 0;
      this.totalTecnicosHombres = resultados.iTotalH || 0;
      this.totalTecnicosMujeres = resultados.iTotalM || 0;
    }).catch(error => {
      console.error('Error al cargar técnicos:', error);
    });
  }
  async CargarECAS(regionId: any) {
    let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    let cultivoFiltro = 0;
    if (usuario.iCveRol === 9) {
      cultivoFiltro = 11
    }
    if (usuario.iCveRol === 10) {
      cultivoFiltro = 12
    }
    if (usuario.iCveRol === 11) {
      cultivoFiltro = 21
    }


    let filtro: DASHFiltrosDTO = {
      iTipoConsulta: 1,
      iTipoObjeto: 3,
      iCveEntidadFederativa: null,
      iCveRegion: regionId,
      iCveCultivoFiltro: cultivoFiltro
    };

    lastValueFrom(this.dashservice.PRONAT_DASH_ObtenTotales(filtro)).then(response => {
      const resultados: DASHTotalesDTO = response.value || {};

      this.totalECAs = resultados.iTotal || 0;
    }).catch(error => {
      console.error('Error al cargar ECAs:', error);
    });
  }


  private initMap(geoJsonData: any): void {
    this.map = L.map('map').setView([23.6345, -102.5528], 5);
    this.regionLayerGroup.addTo(this.map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(this.map);

    const filteredFeatures = geoJsonData.features.filter(
      (f: any) => f.properties?.['year'] === '2021'
    );

    const regiones: { [regionId: number]: any[] } = {};

    for (const feature of filteredFeatures) {
      const code = parseInt(feature.properties?.['sta_code']?.[0]);
      const mapData = this.regionMapping.find(r => r.estado === code);
      if (!mapData) continue;

      feature.properties['regionId'] = mapData.regionId;
      feature.properties['regionName'] = mapData.nombre;
      feature.properties['estadoNombre'] = feature.properties?.['sta_name']?.[0];
      feature.properties['originalFeatures'] = filteredFeatures.filter(
        f => parseInt(f.properties?.['sta_code']?.[0]) === code
      );

      if (!regiones[mapData.regionId]) regiones[mapData.regionId] = [];
      regiones[mapData.regionId].push(feature);
    }

    Object.entries(regiones).forEach(([regionId, features]) => {
      if (features.length === 0) return;

      const regionName = features[0].properties?.['regionName'];
      const regionIdNum = Number(regionId);
      const regionColor = REGION_COLORS[regionIdNum];

      if (features.length === 1) {
        this.createSingleRegionLayer(features[0], regionName, regionIdNum, regionColor);
      } else {
        this.createCombinedRegionLayer(features, regionName, regionIdNum, regionColor);
      }
    });
  }

  private createSingleRegionLayer(feature: any, regionName: string, regionId: number, regionColor: string): void {
    const regionLayer = L.geoJSON(feature, {
      style: () => this.regionStyle(regionColor),
      onEachFeature: (feature, layer) => {
        const styledLayer = layer as unknown as StyledGeoJSONLayer;
        styledLayer.feature = feature as Feature<Polygon | MultiPolygon>;
        this.regionLayers[regionId] = styledLayer;

        styledLayer.on({
          click: (e: L.LeafletMouseEvent) => {
            const estados = [feature.properties?.['estadoNombre']];
            this.onRegionClick(styledLayer, regionName, estados, regionColor, regionId);
            this.showPopup(e.latlng, regionName, estados);
          },
          mouseover: () => styledLayer.setStyle(this.highlightStyle(regionColor)),
          mouseout: () => {
            if (!this.selectedRegion || this.selectedRegion.layer !== styledLayer) {
              styledLayer.setStyle(this.regionStyle(regionColor));
            }
          }
        });
      }
    });
    this.regionLayerGroup.addLayer(regionLayer);
  }

  private createCombinedRegionLayer(features: any[], regionName: string, regionId: number, regionColor: string): void {
    const featureCollection = turf.featureCollection(features.map(f => turf.feature(f.geometry)));
    const combined = turf.combine(featureCollection);
    const combinedFeature = combined.features[0] as Feature<Polygon | MultiPolygon>;

    combinedFeature.properties = {
      ...combinedFeature.properties,
      regionId,
      regionName,
      originalFeatures: features
    };

    const regionLayer = L.geoJSON(combinedFeature, {
      style: () => this.regionStyle(regionColor),
      onEachFeature: (feature, layer) => {
        const styledLayer = layer as unknown as StyledGeoJSONLayer;
        styledLayer.feature = feature as Feature<Polygon | MultiPolygon>;
        this.regionLayers[regionId] = styledLayer;

        styledLayer.on({
          click: (e: L.LeafletMouseEvent) => {
            const estados = features.map(f => f.properties?.['estadoNombre']);
            this.onRegionClick(styledLayer, regionName, estados, regionColor, regionId);
            this.showPopup(e.latlng, regionName, estados);
          },
          mouseover: () => styledLayer.setStyle(this.highlightStyle(regionColor)),
          mouseout: () => {
            if (!this.selectedRegion || this.selectedRegion.layer !== styledLayer) {
              styledLayer.setStyle(this.regionStyle(regionColor));
            }
          }
        });
      }
    });
    this.regionLayerGroup.addLayer(regionLayer);
  }

  onRegionDropdownChange(): void {
    if (!this.selectedRegionId) {
      this.clearSelection();
      this.snackBar.open('Debe seleccionar una región para la consulta', 'Cerrar', {
        duration: 3000
      });
      return;
    }

    const regionId = this.selectedRegionId;
    const layer = this.regionLayers[regionId];

    if (layer) {
      const regionName = layer.feature.properties?.['regionName'];
      const estados = this.getEstadosForRegion(regionId);
      const regionColor = REGION_COLORS[regionId];

      this.onRegionClick(layer, regionName, estados, regionColor, regionId);
    }
  }

  private getEstadosForRegion(regionId: number): string[] {
    const layer = this.regionLayers[regionId];
    if (!layer) return [];

    if (layer.feature.properties?.['originalFeatures']) {
      return layer.feature.properties['originalFeatures']
        .map((f: any) => f.properties?.['estadoNombre'])
        .filter(Boolean);
    }
    return layer.feature.properties?.['estadoNombre']
      ? [layer.feature.properties['estadoNombre']]
      : [];
  }

  private clearSelection(): void {
    if (this.selectedRegion?.layer) {
      const prevRegionId = this.selectedRegion.regionId;
      this.selectedRegion.layer.setStyle(this.regionStyle(REGION_COLORS[prevRegionId]));
    }

    if (this.highlightLayer) {
      this.regionLayerGroup.removeLayer(this.highlightLayer);
      this.highlightLayer = null;
    }

    this.selectedRegion = null;
    this.map.setView([23.6345, -102.5528], 5);
  }

  private showPopup(latlng: L.LatLng, regionName: string, estados: string[]): void {
    const popupContent = `
      <div class="region-popup">
        <h4>${regionName}</h4>
        <p>Estados: ${estados.join(', ')}</p>
      </div>
    `;

    L.popup()
      .setLatLng(latlng)
      .setContent(popupContent)
      .openOn(this.map);
  }

  private regionStyle(regionColor: string): L.PathOptions {
    return {
      fillColor: regionColor,
      weight: 1,
      color: 'white',
      dashArray: '3',
      fillOpacity: 0.6
    };
  }

  private highlightStyle(regionColor: string): L.PathOptions {
    return {
      fillColor: regionColor,
      weight: 3,
      color: '#ffffff',
      dashArray: '',
      fillOpacity: 0.8
    };
  }

  private onRegionClick(
    layer: StyledGeoJSONLayer,
    regionName: string,
    estados: string[],
    regionColor: string,
    regionId: number
  ): void {
    this.selectedRegionId = regionId;

    if (this.selectedRegion?.layer) {
      const prevRegionId = this.selectedRegion.regionId;
      this.selectedRegion.layer.setStyle(this.regionStyle(REGION_COLORS[prevRegionId]));
    }

    if (this.highlightLayer) {
      this.regionLayerGroup.removeLayer(this.highlightLayer);
      this.highlightLayer = null;
    }

    layer.setStyle({
      fillColor: regionColor,
      weight: 4,
      color: '#ffffff',
      fillOpacity: 0.9,
      dashArray: ''
    });

    this.highlightLayer = L.geoJSON(layer.feature, {
      style: {
        fillColor: regionColor,
        weight: 2,
        color: '#ffffff',
        fillOpacity: 0.3
      }
    });
    this.regionLayerGroup.addLayer(this.highlightLayer);

    this.selectedRegion = {
      layer,
      regionName: regionName || 'Región desconocida',
      estados: estados || [],
      regionId
    };

    this.map.fitBounds(layer.getBounds(), {
      padding: [50, 50],
      maxZoom: 7
    });

    this.loadDataForRegion(regionId);
  }

  // Gráfica de BARRAS para Técnicos
  private initBarChart() {
    if (!this.datosTecnicos || this.datosTecnicos.length === 0) {
      this.barChartOptions = this.createEmptyChartOptions('Técnicos por Cultivo');
      return;
    }

    const sortedData = this.datosTecnicos.slice().sort((a, b) => b.iTotal - a.iTotal);

    this.barChartOptions = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          const data = params[0];
          const cultivo = sortedData[data.dataIndex];
          return `
            <div style="padding: 10px;">
              <strong>${cultivo.cDescCultivoSistema}</strong><br>
              <div style="color: ${this.categoryColors[cultivo.cDescCategoriaCultivo]}; font-size: 11px; margin: 4px 0;">
                ${cultivo.cDescCategoriaCultivo}
              </div>
              <div style="font-size: 18px; font-weight: 700;">
                ${data.value.toLocaleString()} técnicos
              </div>
            </div>
          `;
        }
      },
      grid: {
        left: '25%',
        right: '10%',
        top: 20,
        bottom: 20,
        containLabel: false,
        height: Math.max(400, sortedData.length * 30)
      },
      xAxis: {
        type: 'value',
        axisLabel: {
          formatter: (value: number) => value.toLocaleString()
        }
      },
      yAxis: {
        type: 'category',
        data: sortedData.map(item => {
          const maxLength = 25;
          return item.cDescCultivoSistema.length > maxLength
            ? item.cDescCultivoSistema.substring(0, maxLength) + '...'
            : item.cDescCultivoSistema;
        }),
        axisLabel: {
          fontSize: 11
        }
      },
      series: [{
        type: 'bar',
        data: sortedData.map(item => ({
          value: item.iTotal,
          itemStyle: {
            color: this.categoryColors[item.cDescCategoriaCultivo],
            borderRadius: [0, 6, 6, 0]
          }
        })),
        barWidth: '60%',
        label: {
          show: true,
          position: 'right',
          formatter: (params: any) => params.value.toLocaleString(),
          fontSize: 11,
          fontWeight: 600
        }
      }]
    };
  }

  // Gráfica RADIAL (Radar) para Productores
  private initRadarChart() {
    console.log('initRadarChart - datosProductores:', this.datosProductores);
    
    if (!this.datosProductores || this.datosProductores.length === 0) {
      this.radarChartOptions = this.createEmptyChartOptions('Productores por Cultivo');
      return;
    }

    // Filtrar y ordenar por cultivo
    const sortedData = this.datosProductores.slice()
      .filter(item => item.iTotal > 0)
      .sort((a, b) => b.iTotal - a.iTotal)
      .slice(0, 12);

    console.log('initRadarChart - sortedData:', sortedData);

    if (sortedData.length === 0) {
      this.radarChartOptions = this.createEmptyChartOptions('Productores por Cultivo');
      return;
    }

    const maxValue = Math.max(...sortedData.map(c => c.iTotal));

    this.radarChartOptions = {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          if (!params || !params.length) return '';
          const param = params[0];
          const cultivoName = sortedData[param.dataIndex]?.cDescCultivoSistema || param.axisValue;
          return `
            <div style="padding: 10px;">
              <strong>${cultivoName}</strong><br>
              <div style="font-size: 18px; font-weight: 700; margin-top: 5px;">
                ${param.value?.toLocaleString() || 0} productores
              </div>
            </div>
          `;
        }
      },
      toolbox: {
        show: true,
        feature: {
          saveAsImage: { show: true, title: 'Guardar imagen' },
          restore: { show: true, title: 'Restaurar' },
          dataView: { show: false }
        },
        right: 20,
        top: 10
      },
      radar: {
        indicator: sortedData.map(item => ({
          name: item.cDescCultivoSistema.length > 15 ? item.cDescCultivoSistema.substring(0, 13) + '...' : item.cDescCultivoSistema,
          max: maxValue * 1.2
        })),
        shape: 'circle',
        radius: '65%',
        splitNumber: 4,
        name: {
          textStyle: {
            fontSize: 12,
            fontWeight: 600
          }
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(76, 175, 80, 0.1)', 'rgba(76, 175, 80, 0.2)',
                    'rgba(76, 175, 80, 0.3)', 'rgba(76, 175, 80, 0.4)']
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      series: [{
        type: 'radar',
        data: [{
          value: sortedData.map(item => item.iTotal),
          name: 'Productores',
          areaStyle: {
            color: 'rgba(76, 175, 80, 0.2)'
          },
          lineStyle: {
            color: '#4CAF50',
            width: 2
          },
          itemStyle: {
            color: (params: any) => {
              const cultivo = sortedData[params.dataIndex]?.cDescCultivoSistema;
              return this.getCultivoColor(cultivo);
            }
          },
          label: {
            show: true,
            formatter: (params: any) => {
              return params.value.toLocaleString();
            },
            fontSize: 10,
            fontWeight: 600,
            color: '#333'
          }
        }]
      }]
    };
  }

  // Gráfica de DONA para ECAs
  private initPieChart() {
    console.log('initPieChart - datosECAs:', this.datosECAs);
    
    if (!this.datosECAs || this.datosECAs.length === 0) {
      this.pieChartOptions = this.createEmptyChartOptions('ECAs por Cultivo');
      return;
    }

    // Filtrar y ordenar por cultivo
    const cultivoData = [...this.datosECAs]
      .filter(item => item.iTotal > 0)
      .sort((a, b) => b.iTotal - a.iTotal);

    console.log('initPieChart - cultivoData:', cultivoData);

    if (cultivoData.length === 0) {
      this.pieChartOptions = this.createEmptyChartOptions('ECAs por Cultivo');
      return;
    }

    this.pieChartOptions = {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          return `
            <div style="padding: 10px;">
              <strong>${params.name}</strong><br>
              <div style="font-size: 18px; font-weight: 700; margin-top: 5px;">
                ${params.value.toLocaleString()} ECAs
              </div>
              <div style="color: #666; font-size: 12px;">
                ${params.percent}%
              </div>
            </div>
          `;
        }
      },
      toolbox: {
        show: true,
        feature: {
          saveAsImage: { show: true, title: 'Guardar imagen' },
          restore: { show: true, title: 'Restaurar' }
        },
        right: 20,
        top: 10
      },
      legend: {
        orient: 'horizontal',
        bottom: 10,
        left: 'center',
        textStyle: {
          fontSize: 11
        },
        formatter: (name: string) => {
          return name.length > 25 ? name.substring(0, 23) + '...' : name;
        }
      },
      series: [{
        type: 'pie',
        radius: ['40%', '65%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: (params: any) => {
            const value = params.value.toLocaleString();
            const name = params.name.length > 15 ? params.name.substring(0, 13) + '...' : params.name;
            return `${name}\n${value}`;
          },
          fontSize: 10,
          fontWeight: 600,
          overflow: 'truncate'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        data: cultivoData.map(item => ({
          value: item.iTotal,
          name: item.cDescCultivoSistema,
          itemStyle: {
            color: this.getCultivoColor(item.cDescCultivoSistema)
          }
        }))
      }]
    };
  }

  getCategoryColor(category: string): string {
    return this.categoryColors[category] || '#607D8B';
  }

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'GRANOS': 'category',
      'HORTALIZAS': 'eco',
      'PECUARIO': 'pets',
      'PERENNES': 'park',
      'SISTEMAS AGROFORESTALES': 'forest',
      'OTROS CULTIVOS': 'more_horiz'
    };
    return icons[category] || 'more_horiz';
  }

  downloadCSV(): void {
    if (!this.dataSource.data?.length) {
      this.snackBar.open('No hay datos para descargar', 'Cerrar', { duration: 3000 });
      return;
    }

    try {
      const headers = ['Tipo', 'Categoría', 'Cultivo', 'Total'];
      const rows = this.dataSource.filteredData.map(item => [
        item.tipo,
        item.cDescCategoriaCultivo,
        item.cDescCultivoSistema,
        item.iTotal
      ]);
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Agrega BOM para soportar caracteres especiales
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      const fileName = `detalle_region_${this.selectedRegion?.regionName || 'region'}_${new Date().toISOString().split('T')[0]}.csv`;

      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error al descargar CSV:', error);
      this.snackBar.open('Error al descargar el archivo', 'Cerrar', { duration: 3000 });
    }
  }
}