import React from 'react';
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
  const port = [port1, port2, port3, port4];
  const aero = [aero1 , aero2, aero3]

  // Les paramètres du slider
  const settings = {
    dots: true,
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    speed: 800,
    autoplaySpeed: 5000,
    cssEase: "ease-in-out",
    pauseOnHover: true,
    waitForAnimate: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          centerMode: true,
          centerPadding: '30px',
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          centerMode: false,
        }
      }
    ]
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
