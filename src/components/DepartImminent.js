import React, { useState, useEffect } from 'react';
import '../styles/DepartImminent.scss';
import calendar from '../assets/calendar.svg';
import plane from "../assets/plane.svg";
import conteneur from '../assets/container.svg';
import compagnie from '../assets/compagnie.svg';
import useElapsedTime from './useElapsedTime';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { faEye } from '@fortawesome/free-regular-svg-icons';
import DepartImminentContent from './DepartImminentContent';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { getCountryCode } from '../utils/countryFlags';
import { useNavigate } from 'react-router-dom';



function DepartImminent({ data, error, isLoaded, setGoogleCon,  googleCon}) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dateLocale = i18n.language === 'en' ? enUS : fr;
  const [selectedTransport, setSelectedTransport] = useState('Avion');
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [simplifiedData, setSimplifiedData] = useState([]);
  const transportKeys = ['Avion', 'Bateau'];
  const transportLabels = { 'Avion': t('annonce.plane'), 'Bateau': t('annonce.boat') };
  const [countries, setCountries] = useState([]);
  const [classNames, setClassNames] = useState(['inside_content_right_in-a', 'inside_content_right_in-b', 'inside_content_right_in-c', 'inside_content_right_in-d'])
  //date de la premiere annonce de depart imminent
  const [dateFirst, setDateFirst]=useState(null)
  const elapsedTime = useElapsedTime(dateFirst);
  //filtrage de donnees pour recuperer les donnes les plus recentes
  const handleChangeClass = (classN)=>{
    setClassNames(classN)
  }

  useEffect(() => {    // Filtrer les classes en fonction du transport sélectionné
    const classKilo = ['inside_content_right_in-a', 'inside_content_right_in-b', 'inside_content_right_in-c', 'inside_content_right_in-d'];
    const classContainer = ['inside_content_right_in-a2', 'inside_content_right_in-b2', 'inside_content_right_in-c2', 'inside_content_right_in-d2'];
    if(selectedTransport === 'Avion'){
      handleChangeClass(classKilo)
    }
    else{
      handleChangeClass(classContainer)

    }
  }, [selectedTransport])

  useEffect(() => {
    // Filtrer les données en fonction du transport sélectionné
    const filteredData = selectedTransport === 'Avion'
      ? data.kilos.filter(kilo => kilo.status === 'kilos')
      : data.containers.filter(container => container.status === 'container');

    // Tri par date de départ en ordre décroissant (les plus récents d'abord)
    filteredData.sort((a, b) => new Date(a.dateOfDeparture) - new Date(b.dateOfDeparture));

    // Récupérer les 5 plus récents
    const recentData = filteredData.slice(0, 5);

    // Vérifier si selectedCountry n'est pas null
    if (selectedCountry !== null) {
      // Trouver l'index de l'élément dont endCity correspond à selectedCountry
      const index = recentData.findIndex(item => item.endCity === selectedCountry);

      // Si cet élément existe, le mettre en première position
      if (index !== -1) {
        const [selectedItem] = recentData.splice(index, 1);
        recentData.unshift(selectedItem);
      }
    }

    //on recupere les villes correspondantes ...recentData.map(kilo => kilo.startCity2.name), et ...recentData.map(container => container.startCity2.name),

    const countriesM = selectedTransport === 'Avion'
    ? Array.from(new Set(
        [...recentData.map(kilo => kilo.endCity2.name)]
      ))
    : Array.from(new Set(
        [...recentData.map(container => container.endCity2.name)]
      ));

    setCountries(countriesM)

    // Extraction des informations spécifiques
    const simplifyData = recentData.map(item => {
      const dateToFormat = new Date(item.dateOfDeparture);
      const dateDepart = format(dateToFormat, "d MMMM yyyy", { locale: dateLocale });
      return {
        _id: item._id,
        startCity: item.startCity,
        endCity: item.endCity,
        dateOfDeparture: dateDepart,
        kilosCount: item.kilosCount || '', // selon que ce soit kilo ou container
        kiloPrice: item.kiloPrice || '', // même principe pour le prix
        company: item.company || '',
        transitaire: item.transitaire || '',
        codeStart : item.startCity2.code,
        codeEnd : item.endCity2.code,
        countryStart: item.startCity2.country,
        countryEnd: item.endCity2.country,
        date : item.date,
        views: item.views || 0
      };
    });
    //on met à jour le temps ecouler depuis le post de l'annonce
    setDateFirst(simplifiedData[0]?.date)

    setSimplifiedData(simplifyData);
  }, [isLoaded, selectedTransport, selectedCountry]);


  // useEffect pour mettre à jour selectedCountry après chargement des données
  useEffect(() => {
    if (isLoaded && countries.length > 0 && !selectedCountry) {
      setSelectedCountry(countries[0]);
    }
  }, [isLoaded, selectedTransport, countries]);

  // Filtrage des données selon le transport et le pays sélectionné
  // const filteredData = selectedTransport === 'Avion'
  // ? data?.kilos?.filter(kilo => kilo.startCity2.name === selectedCountry) || []
  // : data?.containers?.filter(container => container.startCity2.name === selectedCountry) || [];


  const handleTransportChange = (key) => {
    setSelectedCountry(null); // Réinitialise selectedCountry lorsqu'on change de transport
    setSelectedTransport(key);
  };

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.textContent);
  };

  return (
    <div className='DepartImminent'>
      <div className='inside'>
        <div className='inside_head'>
          <h1>
            <span className='title'>{t('annonce.imminentDepartures')}</span>
          </h1>
          <div className='filter'>
            <div className="filter_type btn-group">
              <span className="dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false">
                {transportLabels[selectedTransport]}
              </span>
              <ul className="dropdown-menu">
                {transportKeys.filter(key => key !== selectedTransport).map((key, index) => (
                  <li key={index} className="dropdown-item" onClick={() => handleTransportChange(key)}>{transportLabels[key]}</li>
                ))}
              </ul>
            </div>
            <div className="filter_countries btn-group">
              <span className="dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false">
                {selectedCountry}
              </span>
              <ul className="dropdown-menu">
                {countries.filter(country => country !== selectedCountry).map((country, index) => (
                    <li key={index} className="dropdown-item" onClick={handleCountryChange}>
                        {country}
                    </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className='inside_content'>
          <div className='inside_content_left'>
              <div className={selectedTransport==='Avion' ? 'inside_content_left_in inside_content_left_in_kilo' : 'inside_content_left_in inside_content_left_in_container'} onClick={() => simplifiedData[0]?._id && navigate(`/service/${selectedTransport === 'Avion' ? 'Kilos' : 'Conteneurs'}/${simplifiedData[0]._id}`)} style={{cursor: 'pointer'}}>
                  <div className='inside_content_left_in1'>
                      <div className='dateDepart'>
                          <img src={calendar} alt='calendrier'/>
                          <span>{t('annonce.departureDate')}</span>
                          <span className='dateDepart_D'>{simplifiedData[0]?.dateOfDeparture}</span>
                      </div>
                  </div>
                  <div className='inside_content_left_inKilo'>
                      {selectedTransport==='Avion' && (<div className='inside_content_left_inKilo_item'>
                          <span className='kilo_number'>{simplifiedData[0]?.kilosCount}</span>
                          <span>{t('annonce.kgAvailable')}</span>
                      </div>)}
                      <div className='inside_content_left_inKilo_item inside_content_left_inKilo_item-dI'>
                          <span>{t('annonce.imminentDeparture')}</span>
                      </div>
                  </div>
                  <div className='inside_content_left_in2'>
                      <div className='departArrivee'>
                          <div className='departArrivee1'>
                              <span className='departArrivee1_ville'>
                                  {getCountryCode(simplifiedData[0]?.countryStart) && <span className={`fi fi-${getCountryCode(simplifiedData[0]?.countryStart)} ${selectedTransport === 'Bateau' ? 'flag-icon-bateau' : 'flag-icon-avion'}`}></span>}
                                  {selectedTransport !== 'Bateau' && simplifiedData[0]?.codeStart}
                              </span>
                              <span className='departArrivee1_trans' style={selectedTransport === 'Bateau' ? {fontWeight: 900} : {}}>{selectedTransport === 'Bateau' ? simplifiedData[0]?.countryStart : simplifiedData[0]?.startCity}</span>
                          </div>
                          <div className='departArrivee2'>
                              <div className='departArrivee2_spin1'>
                                  <span className='departArrivee2_spin1_in'></span>
                              </div>
                              <span className='departArrivee2_tiret'>- - - -</span>
                              <div className='departArrivee2_vect'>
                                  <img src={selectedTransport === 'Avion' ? plane : conteneur} alt="icone de conteneur ou avion"/>
                              </div>
                              <span className='departArrivee2_tiret'>- - - -</span>
                              <span className='departArrivee2_spin2'></span>
                          </div>
                          <div className='departArrivee1'>
                              <span className='departArrivee1_ville'>
                                  {getCountryCode(simplifiedData[0]?.countryEnd) && <span className={`fi fi-${getCountryCode(simplifiedData[0]?.countryEnd)} ${selectedTransport === 'Bateau' ? 'flag-icon-bateau' : 'flag-icon-avion'}`}></span>}
                                  {selectedTransport !== 'Bateau' && simplifiedData[0]?.codeEnd}
                              </span>
                              <span className='departArrivee1_trans' style={selectedTransport === 'Bateau' ? {fontWeight: 900} : {}}>{selectedTransport === 'Bateau' ? simplifiedData[0]?.countryEnd : simplifiedData[0]?.endCity}</span>
                          </div>
                      </div>
                  </div>
                  <div className='inside_content_left_in4'>
                      <div className='inside_content_left_in4_compagnie'>
                          <img src={compagnie} alt='compagnie'/>
                          <span>{selectedTransport === 'Bateau' && simplifiedData[0]?.transitaire ? simplifiedData[0]?.transitaire : simplifiedData[0]?.company}</span>
                      </div>
                      <div className='inside_content_left_in4_dateVu'>
                          <div className="dateVu-published">
                              <span className="dateVu-label">{t('annonce.published')}</span>
                              <span>{t('annonce.timeAgo', { time: elapsedTime })}</span>
                          </div>
                          <div className="dateVu-point">
                              <FontAwesomeIcon icon={faCircle} className="point"/>
                          </div>
                          <div className="dateVu-views">
                              <span>{simplifiedData[0]?.views || 0} </span>
                              <span className="dateVu-label">{t('annonce.views')}</span>
                          </div>
                          <div className="dateVu-eye">
                              <FontAwesomeIcon icon={faEye} className="eye"/>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
          <div className='inside_content_right'>
              {classNames.map((className, index) => (
                <div key={index} className={`inside_content_right_in ${className}`} onClick={() => simplifiedData[index+1]?._id && navigate(`/service/${selectedTransport === 'Avion' ? 'Kilos' : 'Conteneurs'}/${simplifiedData[index+1]._id}`)} style={{cursor: simplifiedData[index+1] ? 'pointer' : 'default'}}>
                  {simplifiedData[index+1] && (
                    <DepartImminentContent data={simplifiedData[index+1]} selectedTransport={selectedTransport} />
                  )
                  // : (
                  //   <p>Données non disponibles</p> // Optionnel : afficher un message par défaut si la donnée n'existe pas
                  // )
                  }
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DepartImminent;
