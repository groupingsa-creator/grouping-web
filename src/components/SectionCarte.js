import React, { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import '../styles/SectionCarte.scss';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import marqueur_conteneur from '../assets/marqueur_conteneur.svg';
import marqueur_kilo from '../assets/marqueur_kilo.svg';

const containerStyle = { width: '100%', height: '500px' };

function SectionCarte(props) {
  const [map, setMap] = useState(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY
  });

  useEffect(() => {
    if (isLoaded && map && props?.data) {
      const bounds = new window.google.maps.LatLngBounds();

      // Ajouter les coordonnées des kilos et containers dans les bornes
      props?.data?.kilos?.forEach((kilo) => {
        if (kilo.coords?.latitude && kilo.coords?.longitude) {
          bounds.extend({ lat: Number(kilo.coords.latitude), lng: Number(kilo.coords.longitude) });
        }
      });

      props?.data?.containers?.forEach((container) => {
        if (container.coords?.latitude && container.coords?.longitude) {
          bounds.extend({ lat: Number(container.coords.latitude), lng: Number(container.coords.longitude) });
        }
      });

      // Si des marqueurs existent, adapter la carte aux bornes
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds);
      }
    }
  }, [props.data, isLoaded, map]); // Recalculer chaque fois que les données, isLoaded ou la carte changent

  const onLoad = (mapInstance) => {
    setMap(mapInstance);
  };

  const onUnmount = () => {
    setMap(null);
  };

  return isLoaded && (
    <Modal
      {...props}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Body>
        <div id="map" style={{ width: '100%', height: '500px' }}>
          <GoogleMap
            mapContainerStyle={containerStyle}
            onLoad={onLoad}
            onUnmount={onUnmount}
          >
            {props?.data?.kilos?.map((item, index) => (
              <MarkerF
                key={index}
                position={{ lat: Number(item.coords?.latitude), lng: Number(item.coords?.longitude) }}
                icon={marqueur_kilo}
              />
            ))}
            {props?.data?.containers?.map((item, index) => (
              <MarkerF
                key={index}
                position={{ lat: Number(item.coords?.latitude), lng: Number(item.coords?.longitude) }}
                icon={marqueur_conteneur}
              />
            ))}
          </GoogleMap>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default SectionCarte;
