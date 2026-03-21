import React, { useEffect, useRef } from 'react';
import Modal from 'react-bootstrap/Modal';
import 'leaflet/dist/leaflet.css';
import '../styles/SectionCarte.scss';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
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

// Composant pour adapter les bornes de la carte aux marqueurs (une seule fois par changement de données)
function FitBounds({ data }) {
  const map = useMap();
  const lastKeyRef = useRef(null);

  useEffect(() => {
    if (!data) return;

    const positions = [];

    data?.kilos?.forEach((kilo) => {
      if (kilo.coords?.latitude && kilo.coords?.longitude) {
        positions.push([Number(kilo.coords.latitude), Number(kilo.coords.longitude)]);
      }
    });

    data?.containers?.forEach((container) => {
      if (container.coords?.latitude && container.coords?.longitude) {
        positions.push([Number(container.coords.latitude), Number(container.coords.longitude)]);
      }
    });

    const key = positions.map(p => p.join(',')).join(';');
    if (key === lastKeyRef.current) return;
    lastKeyRef.current = key;

    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [data, map]);

  return null;
}

function SectionCarte(props) {
  return (
    <Modal
      {...props}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Body>
        <div id="map" style={{ width: '100%', height: '500px' }}>
          <MapContainer
            center={[0, 0]}
            zoom={2}
            minZoom={2}
            maxZoom={19}
            scrollWheelZoom={true}
            zoomControl={true}
            style={{ width: '100%', height: '500px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              minZoom={2}
              maxZoom={19}
            />
            <FitBounds data={props?.data} />
            {props?.data?.kilos?.map((item, index) => (
              <Marker
                key={`kilo-${index}`}
                position={[Number(item.coords?.latitude), Number(item.coords?.longitude)]}
                icon={kiloIcon}
              />
            ))}
            {props?.data?.containers?.map((item, index) => (
              <Marker
                key={`container-${index}`}
                position={[Number(item.coords?.latitude), Number(item.coords?.longitude)]}
                icon={conteneurIcon}
              />
            ))}
          </MapContainer>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default SectionCarte;
