import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import '../styles/Carte.scss';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import marqueur_conteneur from '../assets/marqueur_conteneur.svg';
import marqueur_kilo from '../assets/marqueur_kilo.svg';

// Icônes personnalisées pour les marqueurs
const kiloIcon = new L.Icon({
  iconUrl: marqueur_kilo,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const conteneurIcon = new L.Icon({
  iconUrl: marqueur_conteneur,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// Force le recalcul de la taille de la carte après le montage
function InvalidateSize() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }, [map]);
  return null;
}

// Composant pour adapter les bornes de la carte aux marqueurs (une seule fois par changement de données)
function FitBounds({ data, selectedTransport }) {
  const map = useMap();
  const lastKeyRef = useRef(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const positions = data
      .filter((item) => item.coords?.latitude && item.coords?.longitude)
      .map((item) => [Number(item.coords.latitude), Number(item.coords.longitude)]);

    // Créer une clé unique basée sur les positions et le transport pour ne fitBounds qu'au changement réel
    const key = selectedTransport + '|' + positions.map(p => p.join(',')).join(';');
    if (key === lastKeyRef.current) return;
    lastKeyRef.current = key;

    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [data, selectedTransport, map]);

  return null;
}

function Carte({ selectedTransport, data }) {
  const items = data?.filter((item) => item.coords?.latitude && item.coords?.longitude) || [];
  const icon = selectedTransport === 'Kilos' ? kiloIcon : conteneurIcon;

  return (
    <div id="map" style={{ width: '100%', height: '100%' }}>
      <MapContainer
        center={[0, 0]}
        zoom={2}
        minZoom={2}
        maxZoom={19}
        scrollWheelZoom={true}
        zoomControl={true}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          minZoom={2}
          maxZoom={19}
        />
        <InvalidateSize />
        <FitBounds data={data} selectedTransport={selectedTransport} />
        {items.map((item, index) => (
          <Marker
            key={index}
            position={[Number(item.coords.latitude), Number(item.coords.longitude)]}
            icon={icon}
          />
        ))}
      </MapContainer>
    </div>
  );
}

export default Carte;
