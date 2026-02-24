import React, { useEffect, useState, useCallback } from 'react';
import '../styles/AnnonceConteneur.scss';
import plane from "../assets/plane.svg";
import container from "../assets/container.svg";
import port1 from '../assets/GSEZ-Port.webp';
import port2 from '../assets/GSEZ-Port2.webp';
import port3 from '../assets/GSEZ-Port3.webp';
import port4 from '../assets/GSEZ-Port4.webp';
import aero1 from '../assets/aero1.webp';
import aero2 from '../assets/aero2.webp';
import aero3 from '../assets/aero3.webp';
import aero4 from '../assets/aero4.webp';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import AnnonceSection from './AnnonceSection';
import { useTranslation } from 'react-i18next';


function AnnonceConteneur({ data, error, isLoaded }) {
  const { t } = useTranslation();
  const [slidesToShow, setSlidesToShow] = useState(3); // Valeur par défaut

  const port = [port1, port2, port3, port4];
  const aero = [aero1 , aero2, aero3]

  const updateSlidesToShow = useCallback(() => {
    const width = window.innerWidth;
    if (width <= 480) {
      setSlidesToShow(1);
    } else if (width <= 768) {
      setSlidesToShow(2);
    } else {
      setSlidesToShow(3);
    }
  }, []);

  useEffect(() => {
    // Initial call to set slidesToShow based on current window size
    updateSlidesToShow();

    // Listener to update slidesToShow on window resize
    window.addEventListener("resize", updateSlidesToShow);

    // Cleanup listener on component unmount
    return () => window.removeEventListener("resize", updateSlidesToShow);
  }, [updateSlidesToShow]);

  // Les paramètres du slider
  const settings = {
    className: "slider variable-width",
    dots: true,
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    speed: 2000,
    autoplaySpeed: 5000,
    cssEase: "linear",
    pauseOnHover: true,
    /* fade: true, */
    waitForAnimate: false
    ,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          initialSlide: 2
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      },
      {
        breakpoint: 320,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          fade: true
        }
      }
    ] /* */
  };
  // const [chemin, setChemin] = useState('');

  // const handleChemin = (chem) => {
  //   localStorage.setItem('chem', chem);
  // };

  // useEffect(() => {
  //   localStorage.setItem('chemin', chemin);
  // }, []);

  if (error) {
    return <div>{t('show.error')}{error.message}</div>;
  }

  if (!isLoaded) {
    return <div>{t('common.loading')}</div>;
  }

  return (
    <div className='annonceConteneur'>
      <AnnonceSection
        title={t('annonce.containerAds')}
        icon={container}
        data={data.containers}
        chemin="conteneurs"
        settings={settings}
        imageSrc={port}
        typeCard="conteneur"
      />
      <AnnonceSection
        title={t('annonce.kilosAds')}
        icon={plane}
        data={data.kilos}
        chemin="kilos"
        settings={settings}
        imageSrc={aero}
        typeCard="kilo"
      />
    </div>
  );
}

export default AnnonceConteneur;
