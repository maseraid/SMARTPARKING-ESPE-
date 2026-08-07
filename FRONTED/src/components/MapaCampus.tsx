import React, { useMemo } from 'react';
import { WebView } from 'react-native-webview';
import { GOOGLE_MAPS_API_KEY } from '../config/maps';
import type { MapaCampusProps } from './MapaCampus.types';

/**
 * MAPA — implementación NATIVA (iOS/Android) con GOOGLE MAPS (JavaScript API).
 * Se renderiza dentro de un WebView, por lo que FUNCIONA EN EXPO GO sin compilar.
 * Usa la "Maps JavaScript API" (debe estar habilitada en Google Cloud) con la
 * clave de `src/config/maps.ts`. Al tocar un marcador, avisa a React Native vía
 * postMessage para seleccionar la zona.
 */
export function MapaCampus({
  region,
  resumenes,
  onSelectZona,
  style,
}: MapaCampusProps) {
  const html = useMemo(() => {
    const marcadores = resumenes.map((r) => ({
      id: r.area.id,
      lat: r.area.latitud,
      lng: r.area.longitud,
      titulo: `${r.area.nombre} · ${r.disponibles} libres`,
      desc: r.area.descripcion,
      libre: r.disponibles > 0,
    }));
    return construirHtml(region.latitude, region.longitude, marcadores);
  }, [region, resumenes]);

  return (
    <WebView
      style={style}
      originWhitelist={['*']}
      source={{ html }}
      onMessage={(e) => onSelectZona(e.nativeEvent.data)}
      androidLayerType="hardware"
    />
  );
}

/** Construye el HTML con Google Maps JS y los marcadores por zona. */
function construirHtml(
  lat: number,
  lng: number,
  marcadores: {
    id: string;
    lat: number;
    lng: number;
    titulo: string;
    desc: string;
    libre: boolean;
  }[]
): string {
  const datos = JSON.stringify(marcadores);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>html, body, #map { height: 100%; margin: 0; padding: 0; background: #e8efe8; }</style>
</head>
<body>
  <div id="map"></div>
  <div id="err" style="position:absolute;top:0;left:0;right:0;background:#C62828;color:#fff;font:13px -apple-system,Roboto,sans-serif;padding:8px;display:none;z-index:9999;"></div>
  <script>
    function mostrarErr(t){ var e=document.getElementById('err'); if(!e) return; e.style.display='block'; e.textContent=String(t).slice(0,300); }
    var _err = console.error; console.error = function(){ try{ mostrarErr(Array.prototype.join.call(arguments,' ')); }catch(x){} _err.apply(console, arguments); };
    window.gm_authFailure = function(){ mostrarErr('gm_authFailure: la clave fue rechazada (revisa API habilitada, facturacion del proyecto y restricciones de la clave).'); };
    var marcadores = ${datos};
    function initMap() {
      var map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: ${lat}, lng: ${lng} },
        zoom: 16,
        disableDefaultUI: true,
        zoomControl: true
      });
      marcadores.forEach(function (m) {
        var color = m.libre ? '#2E7D32' : '#C62828';
        var marker = new google.maps.Marker({
          position: { lat: m.lat, lng: m.lng },
          map: map,
          title: m.titulo,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 11,
            fillColor: color,
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2
          }
        });
        var info = new google.maps.InfoWindow({
          content: '<b>' + m.titulo + '</b><br/>' + m.desc
        });
        marker.addListener('click', function () {
          info.open(map, marker);
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(m.id);
          }
        });
      });
    }
  </script>
  <script async src="https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initMap"></script>
</body>
</html>`;
}
