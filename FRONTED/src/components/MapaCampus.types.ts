import type { StyleProp, ViewStyle } from 'react-native';
import type { ResumenArea } from '../controllers/useAreasController';

/** Región del mapa centrada en el campus. */
export interface RegionMapa {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

/**
 * Props del mapa del campus. La implementación es específica por plataforma:
 * - `MapaCampus.tsx`     → nativo (iOS/Android): OpenStreetMap + Leaflet en WebView.
 * - `MapaCampus.web.tsx` → fallback web: panel con "pines" tocables por zona.
 */
export interface MapaCampusProps {
  region: RegionMapa;
  resumenes: ResumenArea[];
  /** Se invoca al tocar el marcador de una zona. */
  onSelectZona: (areaId: string) => void;
  style?: StyleProp<ViewStyle>;
}
