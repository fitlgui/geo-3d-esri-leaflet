import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';

import Map from '@arcgis/core/Map';
import SceneView from '@arcgis/core/views/SceneView';
import SceneLayer from '@arcgis/core/layers/SceneLayer';
// Se você fizesse questão do Bing com a sua chave, importaria: 
// import BingMapsLayer from '@arcgis/core/layers/BingMapsLayer';

@Component({
  selector: 'apps-map',
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.scss']
})
export class MapsComponent implements OnInit, OnDestroy {

  @ViewChild('mapViewNode', { static: true }) private mapViewEl!: ElementRef;
  public view: SceneView | any = null;

  constructor() { }

  ngOnInit(): void {
    this.initializeMap();
  }

  async initializeMap() {
    try {
      // 1. Mudamos o basemap para 'satellite' (ou 'hybrid' se quiser o nome das ruas por cima)
      const map = new Map({
        basemap: 'satellite', // Satélite + Rótulos de ruas
        ground: 'world-elevation' // Mantemos o relevo 3D!
      });

      // 2. Camada Pública de Árvores 3D (OpenStreetMap 3D Trees da Esri)
      const treesLayer = new SceneLayer({
        url: "https://tiles.arcgis.com/tiles/P3ePLMYs2RVChkJx/arcgis/rest/services/OpenStreetMap_3D_Trees_v1/SceneServer",
        title: "Árvores 3D"
      });

      // 3. Vamos manter os prédios 3D para dar o contexto urbano completo
      const buildingsLayer = new SceneLayer({
        url: "https://tiles.arcgis.com/tiles/P3ePLMYs2RVChkJx/arcgis/rest/services/Buildings_3D/SceneServer"
      });

      // Adicionamos ambas as camadas ao mapa
      map.addMany([buildingsLayer, treesLayer]);

      // 4. Inicializando a câmera (Vamos apontar para uma área verde famosa, como o Central Park ou o Ibirapuera)
      this.view = new SceneView({
        container: this.mapViewEl.nativeElement,
        map: map,
        camera: {
          position: {
            longitude: -46.6610, 
            latitude: -23.5874, 
            z: 800
          }, // Coordenadas perto do Parque Ibirapuera (SP)
          tilt: 70,     // Bem inclinado para vermos o volume das árvores
          heading: 0
        },
        // Adicionando um efeito de iluminação solar realista
        environment: {
            lighting: {
              type: "sun",
              date: new Date("March 1, 2026 15:00:00 UTC-0300") // Sombras geradas no meio da tarde!
            }
        }
      });

      await this.view.when();
      console.log('Geozinho diz: Satélite, Árvores 3D e Sombras carregados com sucesso!');

    } catch (error) {
      console.error('Ops! Erro ao carregar o mapa: ', error);
    }
  }

  ngOnDestroy(): void {
    if (this.view) {
      this.view.destroy();
    }
  }
}