import React, { useState, useEffect } from 'react';
import '../styles/Carte.scss';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import marqueur_conteneur from '../assets/marqueur_conteneur.svg';
import marqueur_kilo from '../assets/marqueur_kilo.svg';

const containerStyle = { width: '100%', height: '793px' };

function Carte({ selectedTransport, data }) {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY
  });

  const [map, setMap] = useState(null);

  useEffect(() => {
    if (isLoaded && map && data) {
      const bounds = new window.google.maps.LatLngBounds();

      // Ajouter les coordonnées des kilos ou containers dans les bornes selon le transport sélectionné
      if (selectedTransport === 'Kilos') {
        data?.forEach((kilo) => {
          if (kilo.coords?.latitude && kilo.coords?.longitude) {
            bounds.extend({ lat: Number(kilo.coords.latitude), lng: Number(kilo.coords.longitude) });
          }
        });
      } else {
        data?.forEach((container) => {
          if (container.coords?.latitude && container.coords?.longitude) {
            bounds.extend({ lat: Number(container.coords.latitude), lng: Number(container.coords.longitude) });
          }
        });
      }

      // Si des marqueurs existent, adapter la carte aux bornes
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds);
      }
    }
  }, [selectedTransport, isLoaded, map, data]); // Recalculer chaque fois que les données, selectedTransport, isLoaded ou la carte changent

  const onLoad = (mapInstance) => {
    setMap(mapInstance);
  };

  const onUnmount = () => {
    setMap(null);
  };

  return isLoaded && (
    <div id="map" style={{ width: '100%' }}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        onLoad={onLoad}
        onUnmount={onUnmount}
      >
        {selectedTransport === 'Kilos' && data?.map((item, index) => (
          <MarkerF
            key={index}
            position={{ lat: Number(item.coords?.latitude), lng: Number(item.coords?.longitude) }}
            icon={marqueur_kilo}
          />
        ))}

        {selectedTransport === 'Conteneurs' && data?.map((item, index) => (
          <MarkerF
            key={index}
            position={{ lat: Number(item.coords?.latitude), lng: Number(item.coords?.longitude) }}
            icon={marqueur_conteneur}
          />
        ))}
      </GoogleMap>
    </div>
  );
}

export default Carte;

