import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { GOOGLE_MAPS_API_KEY } from '../config/maps';

/**
 * SELECTOR DE UBICACIÓN — mapa de Google en un WebView donde el admin TOCA para
 * fijar/mover el marcador de una zona. Cada toque (o arrastre) reporta las
 * coordenadas a React Native vía postMessage. Funciona en Expo Go.
 */
export function MapaSelector({
  lat,
  lng,
  onPick,
  style,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <WebView
      style={style}
      originWhitelist={['*']}
      source={{ html: construirHtml(lat, lng) }}
      androidLayerType="hardware"
      onMessage={(e) => {
        try {
          const p = JSON.parse(e.nativeEvent.data);
          if (typeof p.lat === 'number' && typeof p.lng === 'number') {
            onPick(p.lat, p.lng);
          }
        } catch {
          // ignorar mensajes que no sean coordenadas
        }
      }}
    />
  );
}

function construirHtml(lat: number, lng: number): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>html, body, #map { height: 100%; margin: 0; padding: 0; background: #e8efe8; }</style>
</head>
<body>
  <div id="map"></div>
  <script>
    function initMap() {
      var map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: ${lat}, lng: ${lng} },
        zoom: 17,
        disableDefaultUI: true,
        zoomControl: true
      });
      var marker = new google.maps.Marker({
        position: { lat: ${lat}, lng: ${lng} },
        map: map,
        draggable: true
      });
      function post(p) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ lat: p.lat(), lng: p.lng() }));
        }
      }
      map.addListener('click', function (e) { marker.setPosition(e.latLng); post(e.latLng); });
      marker.addListener('dragend', function (e) { post(e.latLng); });
    }
  </script>
  <script async src="https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initMap"></script>
</body>
</html>`;
}
