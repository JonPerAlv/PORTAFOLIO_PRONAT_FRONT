import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { HttpClient } from '@angular/common/http';
import { UnidadesService } from 'src/app/Services/unidades.service';
import { lastValueFrom } from 'rxjs';
import { CatEntidadFederativaDTO } from 'src/app/Interfaces/cat-entidad-federativa-dto';
import { DASHService } from 'src/app/Services/dash.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DASHDetalleCultivosDTO } from 'src/app/Interfaces/dash-detalle-cultivos-dto';
import { UtilidadService } from 'src/app/Reutilizable/utilidad.service';
import * as echarts from 'echarts/core';
import { RadarChart, PieChart } from 'echarts/charts';
import { LegendComponent } from 'echarts/components';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';

// Registrar componentes de ECharts que se usan
echarts.use([RadarChart, PieChart, LegendComponent]);

interface StyledGeoJSONLayer extends L.Layer {
  feature: any;
  setStyle: (style: L.PathOptions) => this;
  getBounds: () => L.LatLngBounds;
}

@Component({
    selector: 'app-tab-entidad',
    templateUrl: './tab-entidad.component.html',
    styleUrls: ['./tab-entidad.component.css'],
    standalone: false
})
export class TabEntidadComponent implements OnInit, AfterViewInit {
  private map!: L.Map;
  private geoJsonLayer!: L.GeoJSON;
  public selectedState: { feature: any, layer: StyledGeoJSONLayer } | null = null;
  private colorMap: { [key: string]: string } = {};
  
  // Exponer Math para uso en template
  Math = Math;
  public entidades: CatEntidadFederativaDTO[] = [];
  public selectedEntidadId: number | '' = '';
  private stateLayers: { [key: string]: StyledGeoJSONLayer } = {};
  private entidadIdToStateCodeMap: { [key: number]: string } = {};
  private stateCodeToEntidadIdMap: { [key: string]: number } = {};
  private readonly SELECTED_STATE_COLOR = '#28A745';

  // Datos estadísticos
  public totalTecnicos = 0;
  public totalTecnicosHombres = 0;
  public totalTecnicosMujeres = 0;
  public totalProductores = 0;
  public totalProductoresHombres = 0;
  public totalProductoresMujeres = 0;
  public totalECAs = 0;

  private isMapLocked: boolean = false;


  // Vista seleccionada - REMOVIDO, ahora cargamos todas

  // Datos para gráficos - ahora tenemos 3 conjuntos de datos
  public datosTecnicos: DASHDetalleCultivosDTO[] = [];
  public datosProductores: DASHDetalleCultivosDTO[] = [];
  public datosECAs: DASHDetalleCultivosDTO[] = [];
  public isLoading = false;

  // Opciones para gráficos - 3 diferentes
  public barChartOptions: any; // Gráfica de barras para Técnicos
  public radarChartOptions: any; // Gráfica radial para Productores
  public pieChartOptions: any; // Gráfica de dona para ECAs
  
  // KPIs de ratios - REMOVIDO por solicitud del usuario
  
  // Mapa de iconos de cultivos
  cultivoIconMap: Record<string, string> = {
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

  public filtroTabla: string = '';
  public dataSource = new MatTableDataSource<any>();
  
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private cultivoPalette: string[] = [
    '#2196F3', '#4CAF50', '#F44336', '#FF9800', '#9C27B0', '#00BCD4',
    '#795548', '#E91E63', '#607D8B', '#CDDC39', '#FF5722', '#009688'
  ];

  constructor(
    private http: HttpClient,
    private _DASHService: DASHService,
    private _UnidadesService: UnidadesService,
    private _UtilidadService: UtilidadService,
    private snackBar: MatSnackBar
  ) { }

  ngAfterViewInit(): void {
    if (this.dataSource) {
      this.dataSource.sort = this.sort;
      this.dataSource.paginator = this.paginator;
    }
  }

async ngOnInit(): Promise<void> {
    this.initEmptyCharts();
    try {
      let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();

      const response = await lastValueFrom(this._UnidadesService.Leer_CatEntidadFederativa());
      const rol = usuario.iCveRol;
      const entidadUsuario = usuario.iCveEntidadFederativa;

      // Filtrar entidades según el rol
      if (rol === 2 || rol === 7) {
        // Solo mostrar la entidad del usuario
        this.entidades = (response.value || []).filter(
          (e: any) => e.iCveEntidadFederativa === entidadUsuario
        );
        // Seleccionar automáticamente la entidad
        this.selectedEntidadId = entidadUsuario;
        
        // Crear los mapeos necesarios
        this.createMappings();
        
        // Cargar el GeoJSON y luego seleccionar automáticamente la entidad
        this.loadGeoJSONWithAutoSelect(entidadUsuario);
      } else {
        // Mostrar todas las entidades
        this.entidades = response.value || [];
        this.createMappings();
        this.loadGeoJSON();
      }
    } catch (error) {
      console.error('Error al cargar entidades:', error);
      this.snackBar.open('Error al cargar entidades federativas', 'Cerrar', { duration: 3000 });
    }
}

private loadGeoJSONWithAutoSelect(entidadId: number): void {
    // Bloquear el mapa para usuarios con rol 2 o 7
    let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
    this.isMapLocked = usuario.iCveRol === 2 || usuario.iCveRol === 7;

    console.log('Intentando cargar GeoJSON desde: assets/estados.geojson');
    this.http.get('assets/estados.geojson').subscribe({
        next: (data: any) => {
            console.log('GeoJSON cargado exitosamente', data);
            this.initMap(data);
            this.autoSelectState(entidadId);
            
            // Si el mapa está bloqueado, cambiar el cursor
            if (this.isMapLocked) {
                const mapElement = document.getElementById('map');
                if (mapElement) {
                    mapElement.style.cursor = 'default';
                }
            }
        },
        error: (error) => {
            console.error('Error al cargar el GeoJSON:', error);
            console.error('URL completa:', window.location.origin + '/assets/estados.geojson');
            this.snackBar.open('Error al cargar el mapa. Verifique la consola para más detalles.', 'Cerrar', { duration: 5000 });
        }
    });
}

private async autoSelectState(entidadId: number): Promise<void> {
    const stateCode = this.entidadIdToStateCodeMap[entidadId];
    const layer = this.stateLayers[stateCode];

    if (layer) {
      // onStateSelect ya carga estadísticas y datos detallados
      await this.onStateSelect(layer);
    } else {
      console.warn(`No se encontró la capa para la entidad ${entidadId}`);
    }
}

  private initEmptyCharts(): void {
    this.barChartOptions = this.createEmptyChartOptions('Técnicos por Cultivo');
    this.radarChartOptions = this.createEmptyChartOptions('Productores por Categoría');
    this.pieChartOptions = this.createEmptyChartOptions('ECAs por Categoría');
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
          text: 'Seleccione una entidad para ver los datos',
          fill: '#999',
          fontSize: 14
        }
      }
    };
  }

  private createMappings(): void {
    this.entidades.forEach(entidad => {
      const stateCode = entidad.iCveEntidadFederativa.toString().padStart(2, '0');
      this.entidadIdToStateCodeMap[entidad.iCveEntidadFederativa] = stateCode;
      this.stateCodeToEntidadIdMap[stateCode] = entidad.iCveEntidadFederativa;
    });
  }

  private loadGeoJSON(): void {
    console.log('Intentando cargar GeoJSON desde: assets/estados.geojson');
    this.http.get('assets/estados.geojson').subscribe({
      next: (data: any) => {
        console.log('GeoJSON cargado exitosamente', data);
        this.initMap(data);
      },
      error: (error) => {
        console.error('Error al cargar el GeoJSON:', error);
        console.error('URL completa:', window.location.origin + '/assets/estados.geojson');
        console.error('Status:', error.status, 'Message:', error.message);
        this.snackBar.open('Error al cargar el mapa. Verifique la consola para más detalles.', 'Cerrar', { duration: 5000 });
      }
    });
  }

private initMap(geoJsonData: any): void {
    const filteredFeatures = geoJsonData.features.filter((feature: any) => feature.properties?.year === "2022");
    this.generateColorMap(filteredFeatures);

    this.map = L.map('map', {
        zoomControl: !this.isMapLocked,
        dragging: !this.isMapLocked,
        touchZoom: !this.isMapLocked,
        scrollWheelZoom: !this.isMapLocked,
        doubleClickZoom: !this.isMapLocked,
        boxZoom: !this.isMapLocked,
        keyboard: !this.isMapLocked
    }).setView([23.6345, -102.5528], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
    }).addTo(this.map);

    this.geoJsonLayer = L.geoJSON(filteredFeatures, {
        style: (feature) => this.getStyle(feature),
        onEachFeature: (feature, layer) => this.onEachFeature(feature, layer as StyledGeoJSONLayer)
    }).addTo(this.map);
}

  async onDropdownChange(): Promise<void> {
    if (this.selectedEntidadId === '') {
      this.clearSelection();
      return;
    }

    const stateCode = this.entidadIdToStateCodeMap[this.selectedEntidadId];
    const layer = this.stateLayers[stateCode];

    if (layer) {
      await this.onStateSelect(layer);
    }
  }

  private async onStateSelect(layer: StyledGeoJSONLayer): Promise<void> {
    // Reset previous selection
    if (this.selectedState?.layer) {
      const stateCode = this.selectedState.feature.properties?.sta_code;
      const originalColor = stateCode ? this.colorMap[stateCode] : '#3388ff';
      this.selectedState.layer.setStyle(this.getStyle(this.selectedState.feature));
    }

    // Set new selection
    this.selectedState = {
      feature: layer.feature,
      layer: layer
    };

    // Update dropdown
    const stateCode = layer.feature.properties?.sta_code;
    if (stateCode && this.stateCodeToEntidadIdMap[stateCode]) {
      this.selectedEntidadId = this.stateCodeToEntidadIdMap[stateCode];
    }

    // Apply selected style
    layer.setStyle({
      weight: 3,
      color: '#FFFFFF',
      fillColor: this.SELECTED_STATE_COLOR,
      fillOpacity: 0.9,
      dashArray: ''
    });

    // Center map
    this.fitMapToLayer(layer);

    // Cargar estadísticas generales y datos detallados
    await Promise.all([
      this.cargarEstadisticasEntidad(+this.selectedEntidadId),
      this.cargarTodasLasVistas()
    ]);
  }

  private fitMapToLayer(layer: StyledGeoJSONLayer): void {
    if (layer.getBounds) {
      this.map.fitBounds(layer.getBounds(), {
        padding: [50, 50],
        maxZoom: 8
      });
    } else {
      const tempLayer = L.geoJSON(layer.feature.geometry);
      this.map.fitBounds(tempLayer.getBounds(), {
        padding: [50, 50],
        maxZoom: 8
      });
    }
  }

  getSelectedStateName(): string {
    return this.selectedState?.feature?.properties?.sta_name?.[0] || '';
  }

  private clearSelection(): void {
    if (this.selectedState?.layer) {
      const stateCode = this.selectedState.feature.properties?.sta_code;
      const originalColor = stateCode ? this.colorMap[stateCode] : '#3388ff';
      this.selectedState.layer.setStyle(this.getStyle(this.selectedState.feature));
    }

    this.selectedState = null;
    this.selectedEntidadId = '';
    this.map.setView([23.6345, -102.5528], 5);
    
    // Resetear estadísticas generales
    this.totalTecnicos = 0;
    this.totalTecnicosHombres = 0;
    this.totalTecnicosMujeres = 0;
    this.totalProductores = 0;
    this.totalProductoresHombres = 0;
    this.totalProductoresMujeres = 0;
    this.totalECAs = 0;
    
    // Resetear datos detallados
    this.datosTecnicos = [];
    this.datosProductores = [];
    this.datosECAs = [];
    this.initEmptyCharts();
  }

  private generateColorMap(features: any[]): void {
    const colorPalette = [
      '#2E4057', '#3B6AA0', '#5C87B2', '#8CA6C0', '#B0C4DE',
      '#4A4A7C', '#6E7FAA', '#A3ADD7', '#C1C9E3', '#4A7A5B',
      '#679775', '#91B59B', '#B9CFB9', '#D3E1D3', '#6A4B3C',
      '#8C6D57', '#B3977F', '#D1BFAF', '#E6D6C1', '#7E4A56',
      '#A0606D', '#C59DA5', '#DEBFC6', '#EEDFE3', '#464646',
      '#737373', '#A6A6A6', '#D1D1D1', '#3D5A62', '#658897'
    ];

    features.forEach((feature, index) => {
      const stateCode = feature.properties?.sta_code;
      if (stateCode) {
        this.colorMap[stateCode] = colorPalette[index % colorPalette.length];
      }
    });
  }

  private getStyle(feature?: any): L.PathOptions {
    const stateCode = feature?.properties?.sta_code;
    const fillColor = stateCode ? this.colorMap[stateCode] : '#3388ff';

    return {
      fillColor: fillColor,
      weight: 1,
      opacity: 1,
      color: 'white',
      dashArray: '3',
      fillOpacity: 0.7
    };
  }

private onEachFeature(feature: any, layer: StyledGeoJSONLayer): void {
    const stateCode = feature.properties?.sta_code;
    if (stateCode) {
        this.stateLayers[stateCode] = layer;
    }

    // Solo agregar eventos si el mapa no está bloqueado
    if (!this.isMapLocked) {
        layer.on({
            click: (e) => {
                this.onStateClick(e, feature, layer);
            },
            mouseover: (e) => {
                const pathLayer = e.target as StyledGeoJSONLayer;
                pathLayer.setStyle({
                    weight: 2,
                    color: '#ffffff',
                    fillOpacity: 0.9
                });
            },
            mouseout: (e) => {
                if (!this.selectedState || this.selectedState.layer !== e.target) {
                    const pathLayer = e.target as StyledGeoJSONLayer;
                    pathLayer.setStyle(this.getStyle(feature));
                }
            }
        });
    }

    if (feature.properties && feature.properties.sta_name?.length) {
        layer.bindTooltip(feature.properties.sta_name[0], {
            permanent: false,
            direction: 'auto',
            className: 'state-tooltip'
        });
    }
}

  private onStateClick(e: L.LeafletMouseEvent, feature: any, layer: StyledGeoJSONLayer): void {
    this.onStateSelect(layer);
  }

  async onDetalleChange() {
    // Cargar todas las vistas autom\u00e1ticamente
    if (this.selectedEntidadId) {
      await this.cargarTodasLasVistas();
    }
  }

  private async cargarTodasLasVistas() {
    if (!this.selectedEntidadId) return;
    
    this.isLoading = true;
    try {
      let usuario = this._UtilidadService.obtenerSesionUsuarioStorage();
      let cultivoFiltro = 0;
      if (usuario.iCveRol === 9) cultivoFiltro = 11;
      if (usuario.iCveRol === 10) cultivoFiltro = 12;
      if (usuario.iCveRol === 11) cultivoFiltro = 21;

      // Cargar T\u00e9cnicos
      const filtroTecnicos = {
        iTipoConsulta: 2,
        iTipoObjeto: 1,
        iCveEntidadFederativa: +this.selectedEntidadId,
        iCveRegion: null,
        iCveCultivoFiltro: cultivoFiltro
      };
      const responseTecnicos = await lastValueFrom(this._DASHService.PRONAT_DASH_DetalleCultivos(filtroTecnicos));
      
      if (usuario.iCveRol === 9) {
        responseTecnicos.value = responseTecnicos.value.filter((t: any) => t.iCveCultivoSistema === 11);
      } else if (usuario.iCveRol === 10) {
        responseTecnicos.value = responseTecnicos.value.filter((t: any) => t.iCveCultivoSistema === 12);
      } else if (usuario.iCveRol === 11) {
        responseTecnicos.value = responseTecnicos.value.filter((t: any) => t.iCveCultivoSistema === 21);
      }
      this.datosTecnicos = responseTecnicos.value || [];

      // Cargar Productores y ECAs en paralelo
      const filtroProductores = {
        iTipoConsulta: 2,
        iTipoObjeto: 2,
        iCveEntidadFederativa: +this.selectedEntidadId,
        iCveRegion: null,
        iCveCultivoFiltro: cultivoFiltro
      };

      const filtroECAs = {
        iTipoConsulta: 2,
        iTipoObjeto: 3,
        iCveEntidadFederativa: +this.selectedEntidadId,
        iCveRegion: null,
        iCveCultivoFiltro: cultivoFiltro
      };

      // Ejecutar ambas peticiones en paralelo
      const [responseProductores, responseECAs] = await Promise.all([
        lastValueFrom(this._DASHService.PRONAT_DASH_DetalleCultivos(filtroProductores)),
        lastValueFrom(this._DASHService.PRONAT_DASH_DetalleCultivos(filtroECAs))
      ]);
      
      if (usuario.iCveRol === 9) {
        responseProductores.value = responseProductores.value.filter((t: any) => t.iCveCultivoSistema === 11);
      } else if (usuario.iCveRol === 10) {
        responseProductores.value = responseProductores.value.filter((t: any) => t.iCveCultivoSistema === 12);
      } else if (usuario.iCveRol === 11) {
        responseProductores.value = responseProductores.value.filter((t: any) => t.iCveCultivoSistema === 21);
      }
      this.datosProductores = responseProductores.value || [];
      
      if (usuario.iCveRol === 9) {
        responseECAs.value = responseECAs.value.filter((t: any) => t.iCveCultivoSistema === 11);
      } else if (usuario.iCveRol === 10) {
        responseECAs.value = responseECAs.value.filter((t: any) => t.iCveCultivoSistema === 12);
      } else if (usuario.iCveRol === 11) {
        responseECAs.value = responseECAs.value.filter((t: any) => t.iCveCultivoSistema === 21);
      }
      this.datosECAs = responseECAs.value || [];

      // Aplicar filtro a tabla combinada
      this.aplicarFiltroTabla();

      // Actualizar todas las gr\u00e1ficas
      if (this.datosTecnicos.length === 0 && this.datosProductores.length === 0 && this.datosECAs.length === 0) {
        this.snackBar.open('No se encontraron datos para la entidad seleccionada', 'Cerrar', { duration: 3000 });
        this.initEmptyCharts();
      } else {
        this.updateCharts();
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      this.snackBar.open('Error al cargar datos', 'Cerrar', { duration: 3000 });
      this.initEmptyCharts();
    } finally {
      this.isLoading = false;
    }
  }

  private updateCharts(): void {
    this.initBarChart(); // Técnicos
    this.initRadarChart(); // Productores
    this.initPieChart(); // ECAs
  }

  // Gráfica de BARRAS para Técnicos
  private initBarChart() {
    if (!this.datosTecnicos || this.datosTecnicos.length === 0) {
      this.barChartOptions = this.createEmptyChartOptions('T\u00e9cnicos por Cultivo');
      return;
    }

    const sortedData = [...this.datosTecnicos].sort((a, b) => b.iTotal - a.iTotal);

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
                ${data.value.toLocaleString()} t\u00e9cnicos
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

  // Gr\u00e1fica RADIAL (Radar) para Productores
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

  // Gr\u00e1fica de DONA para ECAs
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

  async cargarEstadisticasEntidad(entidadId: number) {
    try {
      await Promise.all([
        this.cargarTecnicosEntidad(entidadId),
        this.cargarProductoresEntidad(entidadId),
        this.cargarECAsEntidad(entidadId)
      ]);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      this.snackBar.open('Error al cargar estadísticas', 'Cerrar', { duration: 3000 });
    }
  }

  async cargarTecnicosEntidad(entidadId: number) {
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
    const filtro = {
      iTipoConsulta: 2,
      iTipoObjeto: 1,
      iCveEntidadFederativa: entidadId,
      iCveRegion: null,
      iCveCultivoFiltro: cultivoFiltro
    };
    const response = await lastValueFrom(this._DASHService.PRONAT_DASH_ObtenTotales(filtro));
    const resultados = response.value || {};
    this.totalTecnicos = resultados.iTotal || 0;
    this.totalTecnicosHombres = resultados.iTotalH || 0;
    this.totalTecnicosMujeres = resultados.iTotalM || 0;
  }

  async cargarProductoresEntidad(entidadId: number) {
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

    const filtro = {
      iTipoConsulta: 2,
      iTipoObjeto: 2,
      iCveEntidadFederativa: entidadId,
      iCveRegion: null,
      iCveCultivoFiltro: cultivoFiltro
    };
    const response = await lastValueFrom(this._DASHService.PRONAT_DASH_ObtenTotales(filtro));
    const resultados = response.value || {};
    this.totalProductores = resultados.iTotal || 0;
    this.totalProductoresHombres = resultados.iTotalH || 0;
    this.totalProductoresMujeres = resultados.iTotalM || 0;
  }

  async cargarECAsEntidad(entidadId: number) {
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

    const filtro = {
      iTipoConsulta: 2,
      iTipoObjeto: 3,
      iCveEntidadFederativa: entidadId,
      iCveRegion: null,
      iCveCultivoFiltro: cultivoFiltro
    };
    const response = await lastValueFrom(this._DASHService.PRONAT_DASH_ObtenTotales(filtro));
    const resultados = response.value || {};
    this.totalECAs = resultados.iTotal || 0;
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
      const fileName = `detalle_entidad_${this.selectedEntidadId}_${new Date().toISOString().split('T')[0]}.csv`;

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

  aplicarFiltroTabla() {
    // Combinar datos de las 3 fuentes con etiqueta de tipo y filtrar iTotal > 0
    const todosDatos = [
      ...this.datosTecnicos.filter(d => d.iTotal > 0).map(d => ({ ...d, tipo: 'Técnicos' })),
      ...this.datosProductores.filter(d => d.iTotal > 0).map(d => ({ ...d, tipo: 'Productores' })),
      ...this.datosECAs.filter(d => d.iTotal > 0).map(d => ({ ...d, tipo: 'ECAs' }))
    ];

    // Usar setTimeout para asegurar que la tabla esté renderizada
    setTimeout(() => {
      this.dataSource.data = todosDatos;
      if (this.sort) {
        this.dataSource.sort = this.sort;
      }
      if (this.paginator) {
        this.dataSource.paginator = this.paginator;
      }
      
      // Aplicar filtro personalizado
      this.dataSource.filterPredicate = (data: any, filter: string) => {
        const searchStr = filter.toLowerCase();
        return (data.cDescCategoriaCultivo || '').toLowerCase().includes(searchStr) ||
               (data.cDescCultivoSistema || '').toLowerCase().includes(searchStr) ||
               (data.tipo || '').toLowerCase().includes(searchStr);
      };
      
      this.dataSource.filter = this.filtroTabla.trim().toLowerCase();
    }, 0);
  }

  getCultivoIcon(cultivo: string): string {
    if (!cultivo) {
      console.warn('getCultivoIcon: cultivo vacío, usando icono por defecto');
      return 'assets/icons/cultivos/otro.svg';
    }
    
    const normalized = cultivo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
    const icon = this.cultivoIconMap[normalized];
    
    if (!icon) {
      console.warn(`getCultivoIcon: No se encontró icono para "${cultivo}" (normalizado: "${normalized}"), usando icono por defecto`);
      return 'assets/icons/cultivos/otro.svg';
    }
    
    return icon;
  }

  getCultivoColor(cultivo: string): string {
    if (!cultivo) return this.cultivoPalette[0];
    let hash = 0;
    for (let i = 0; i < cultivo.length; i++) {
      hash = (hash * 31 + cultivo.charCodeAt(i)) >>> 0;
    }
    return this.cultivoPalette[hash % this.cultivoPalette.length];
  }

  getCategoryIcon(category: string): string {
    const iconMap: {[key: string]: string} = {
      'GRANOS': 'grass',
      'HORTALIZAS': 'eco',
      'PECUARIO': 'pets',
      'PERENNES': 'park',
      'SISTEMAS AGROFORESTALES': 'forest',
      'OTROS CULTIVOS': 'category'
    };
    return iconMap[category] || 'category';
  }
}
