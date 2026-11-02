import { useState, useEffect, useCallback } from 'react';
import { Navigate, useParams, useNavigate } from 'react-router-dom';
import '../../styles/AnnonceConteneur.scss';
import '../../styles/ShowService.scss';
import iconRetour from '../../assets/iconRetour.svg';
import { NavLink, useLocation } from 'react-router-dom';
import conteneur from '../../assets/container.svg';
import avion from '../../assets/plane.svg';
import SimpleDatePicker from "../SimpleDatePicker";
import SelectDepart from "../SelectDepart";
import ButtonSubmit from "../ButtonSubmit";
import carte from "../../assets/carte2.svg";
import Carte from '../Carte';
import { format, parse } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import CardAnnonceContainer from '../CardAnnonceContainer';
import { useTranslation } from 'react-i18next';
import plane from "../../assets/plane.svg";
import container from "../../assets/container.svg";
import port1 from '../../assets/GSEZ-Port.webp';
import port2 from '../../assets/GSEZ-Port2.webp';
import port3 from '../../assets/GSEZ-Port3.webp';
import port4 from '../../assets/GSEZ-Port4.webp';
import aero1 from '../../assets/aero1.webp';
import aero2 from '../../assets/aero2.webp';
import aero3 from '../../assets/aero3.webp';
import { getToken } from '../sessionManager';
import SEO from '../SEO';
import useUserSession from '../useUserSession';
import SectionConnexion from '../SectionConnexion';


function ShowService({ data, error, isLoaded }) {
  const { user } = useUserSession();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const navigate = useNavigate();
  const { content } = useParams();
  const routeLocation = useLocation();
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'en' ? enUS : fr;

  // La consultation des annonces est ouverte aux visiteurs non connectés :
  // la connexion n'est demandée que pour les actions (like, contact, etc.)
  
  const [selectedTransport, setSelectedTransport] = useState('Kilos');
  const [selectedVille1, setSelectedVille1] = useState(null);
  const [selectedVille2, setSelectedVille2] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null); // État pour la date sélectionnée
  const [data2, setData2] = useState(data);
  const [isLoaded2, setIsLoaded2] = useState(isLoaded);
  const { formData } = routeLocation.state || {};

  const [likesData, setLikesData] = useState({});
  const token = getToken();

  const items = content === 'Kilos' ? data.kilos : data.containers;
  const port = [port1, port2, port3, port4];
  const aero = [aero1 , aero2, aero3]
  const getPortByIndex = (arr, num)=> {
    if (arr.length === 0) return null; // Vérifier que le tableau n'est pas vide
    const index = num % arr.length; // Calculer l'index avec le modulo
    return arr[index];
  }

  // Initialiser les états avec les données du formulaire si disponibles
  useEffect(() => {
    if (formData) {
      setSelectedTransport(formData.selectTransport === 'conteneurs' ? 'Conteneurs' : 'Kilos');
      setSelectedVille1({ ville: formData.villeDepart });
      setSelectedVille2({ ville: formData.villeArrivee });
      //const parsedDate = parse(formData.date1, 'MM/yyyy', new Date(), { locale: fr });
      setSelectedDate(formData.date1);
    }
  }, [formData]);

  useEffect(() => {
    if (routeLocation.state?.chemin === 'kilos') {
      setSelectedTransport('Kilos');
    } else if (routeLocation.state?.chemin === 'conteneurs') {
      setSelectedTransport('Conteneurs');
    } else {
      // Ne pas réinitialiser si formData est présent
      if (!formData) {
        setSelectedTransport('Kilos');
      }
    }

    if (data.kilos.length === 0 && data.containers.length === 0) {
      if (routeLocation.pathname === '/service') {
        fetch(`${process.env.REACT_APP_API_URL}/api/annonce/announces`, {
          method: 'POST'
        })
          .then(res => res.json())
          .then(
            (result) => {
              setIsLoaded2(true);
              setData2(result);
            },
            (error) => {
              setIsLoaded2(true);
            }
          );
      }
    }
  }, [routeLocation.pathname, data, formData]);

  // Fonction pour filtrer les villes par nom pour éliminer les doublons
  const filtrerVilles = (villes) => {
    const villesUnique = [];
    const villesSet = new Set();

    villes.forEach((ville) => {
      if (!villesSet.has(ville.ville)) {
        villesUnique.push(ville);
        villesSet.add(ville.ville);
      }
    });

    return villesUnique;
  };

  // Extraction et filtrage des villes/pays de départ et d'arrivée de data2
  // Pour les conteneurs, on utilise le pays (startCity2.country) au lieu de la ville
  const villes = selectedTransport === 'Kilos'
    ? filtrerVilles(data2.kilos.map((item, index) => ({ id: 2*(index+1), ville: item.startCity2.name, port: item.portDepart })))
    : filtrerVilles(data2.containers.map((item, index) => ({ id: 2*(index+1), ville: item.startCity2.country, port: item.portDepart })));

  const villesAE = selectedTransport === 'Kilos'
    ? filtrerVilles(data2.kilos.map((item, index) => ({ id: 2*(index+1)+1, ville: item.endCity2.name, port: item.portArrivee })))
    : filtrerVilles(data2.containers.map((item, index) => ({ id: 2*(index+1)+1, ville: item.endCity2.country, port: item.portArrivee })));

  // Réinitialisation des filtres lors du changement de transport
  const handleTransportChange = (key) => {
    setSelectedTransport(key);
    setSelectedVille1(null);
    setSelectedVille2(null);
    setSelectedDate(null); // Réinitialisation de la date
  };

  const handleSelect1 = (selectedVille, compareByName = false) => {
    setSelectedVille1(selectedVille);
    setSelectedVille2((prevSelected) =>
      prevSelected &&
      (prevSelected?.id === selectedVille?.id || 
      (compareByName && prevSelected?.ville === selectedVille?.ville)) 
      ? null 
      : prevSelected
    );
  };

  const handleSelect2 = (selectedVille, compareByName = false) => {
    setSelectedVille2(selectedVille);
    setSelectedVille1((prevSelected) =>
      prevSelected &&
      (prevSelected?.id === selectedVille?.id || 
      (compareByName && prevSelected?.ville === selectedVille?.ville)) 
      ? null 
      : prevSelected
    );
  };

  // Fonction pour gérer le changement de date
  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
  };

  const transportKeys = ['Conteneurs', 'Kilos'];
  const transportLabels = { 'Conteneurs': t('annonce.containers'), 'Kilos': t('annonce.kilos') };

// Filtrer les annonces en fonction des villes/pays sélectionnés et de la date
// Pour les conteneurs, on filtre par pays (startCity2.country) au lieu de ville
const filteredItems = (selectedTransport !== 'Kilos'
  ? data2.containers.filter((item) => {
    return (
      (!selectedVille1 || item.startCity2.country === selectedVille1.ville) &&
      (!selectedVille2 || item.endCity2.country === selectedVille2.ville) &&
      (!selectedDate || format(new Date(item.dateOfDeparture), 'MM/yyyy', { locale: dateLocale }) === format(new Date(selectedDate), 'MM/yyyy', { locale: dateLocale }))
    );
  })
  : data2.kilos.filter((item) => {
    return (
      (!selectedVille1 || item.startCity2.name === selectedVille1.ville) &&
      (!selectedVille2 || item.endCity2.name === selectedVille2.ville) &&
      (!selectedDate || format(new Date(item.dateOfDeparture), 'MM/yyyy', { locale: dateLocale }) === format(new Date(selectedDate), 'MM/yyyy', { locale: dateLocale }))
    );
  }))
  // Tri chronologique par date de départ croissante
  .sort((a, b) => new Date(a.dateOfDeparture) - new Date(b.dateOfDeparture));

  // Fetch likes for filtered items
  useEffect(() => {
    if (!token || filteredItems.length === 0) return;
    const ids = filteredItems.map(item => item._id);
    fetch(`${process.env.REACT_APP_API_URL}/api/like/counts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ announcementIds: ids })
    })
    .then(res => res.json())
    .then(result => { if (result.status === 0) setLikesData(result.likes || {}); })
    .catch(() => {});
  }, [filteredItems, token]);

  const handleLike = useCallback((id) => {
    if (!token) {
      setShowLoginModal(true);
      return;
    }
    // Un utilisateur ne peut pas liker sa propre annonce
    const likedItem = [...(data2.kilos || []), ...(data2.containers || [])].find(i => i._id === id);
    if (likedItem && user?.uid && String(likedItem.userId) === String(user.uid)) return;
    fetch(`${process.env.REACT_APP_API_URL}/api/like/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ announcementId: id })
    })
    .then(res => res.json())
    .then(result => {
      if (result.status === 0) {
        setLikesData(prev => ({ ...prev, [id]: { count: result.count, liked: result.liked } }));
      }
    })
    .catch(() => {});
  }, [token, data2, user]);

  return (
    <>
      <SEO
        titleKey="seo.serviceTitle"
        descriptionKey="seo.serviceDescription"
        path="/service"
      />
      <div className='ShowService'>
        <div className='ShowService_inside'>
          <div className='ShowService_inside1'>
            <NavLink to='/'>
              <img src={iconRetour} alt='Retour'/>
              <span>{t('common.back')}</span>
            </NavLink>
          </div>
          <div className='ShowService_inside2'>
            <span>{selectedVille1?.ville || ''} :</span>
            <span className='ShowService_inside2_marg'>{filteredItems.length} {t('showService.sharesOf')}</span>
            <span className='ShowService_inside2_marg'>{selectedTransport === 'Kilos' ? t('showService.kilos') : t('showService.containers')} {t('showService.found')}</span>
          </div>
          <div className='ShowService_inside3'>
            <div className='ShowService_inside3_service'>
              {selectedTransport === "Kilos" ? (<img src={avion} alt='conteneur'/>) : (<img src={conteneur} alt='plane'/>)}
              <span className="dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false">
                {transportLabels[selectedTransport]}
              </span>
              <ul className="dropdown-menu">
                {transportKeys.filter(key => key !== selectedTransport).map((key, index) => (
                  <li key={index} className="dropdown-item" onClick={() => handleTransportChange(key)}>{transportLabels[key]}</li>
                ))}
              </ul>
            </div>
            <form className='ShowService_inside3_form'>
              {selectedTransport === "Kilos" ? (
                <div className='ShowService_inside3_form_kilos'>
                  <SimpleDatePicker handleDateChange={handleDateChange} date={selectedDate} />
                  <SelectDepart
                    villes={villes}
                    onSelect={(ville) => handleSelect1(ville, true)}
                    selected={selectedVille1}
                    labeled={t('form.departureCity')}
                    compareByName={true}
                  />
                  <SelectDepart
                    villes={villesAE.filter(
                      (ville) => ville?.id !== selectedVille1?.id && ville?.ville !== selectedVille1?.ville
                    )}
                    onSelect={handleSelect2}
                    selected={selectedVille2}
                    labeled={t('form.arrivalCity')}
                  />
                  <ButtonSubmit classN='btn submitSearchContainer'/>
                </div>
              ) : (
                <div className='ShowService_inside3_form_conteneur'>
                  <SimpleDatePicker handleDateChange={handleDateChange} date={selectedDate} />
                  <SelectDepart
                    villes={villes}
                    onSelect={(ville) => handleSelect1(ville, true)}
                    selected={selectedVille1}
                    labeled={t('form.departureCountry')}
                    compareByName={true}
                  />
                  <SelectDepart
                    villes={villesAE}
                    onSelect={handleSelect2}
                    selected={selectedVille2}
                    labeled={t('form.arrivalCountry')}
                  />
                  <ButtonSubmit classN='btn submitSearchContainer'/>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
      <div className='ShowResult'>
        <div className='ShowResult_inside'>
          <div className='ShowResult_inside_left'>
            <ul className='inside_content_ul'>
              {error ?
                (<div>{t('show.error')}{error.message}</div>)
                : 
                (!isLoaded2 ?
                  <div>{t('show.loading')}</div>
                  :
                  (filteredItems.length>0 ? 
                    filteredItems.map((item, index) => {
                      const dateToFormat = new Date(item.dateOfDeparture);
                      const dateDepart = format(dateToFormat, "d MMMM yyyy", { locale: dateLocale });
                      return <CardAnnonceContainer
                        typeCard={selectedTransport === 'Kilos' ? 'kilo' : 'conteneur'}
                        port1={selectedTransport === 'Kilos' ?  getPortByIndex(aero, index) :  getPortByIndex(port, index)}
                        container={selectedTransport === 'Kilos' ? plane : container}
                        key={index}
                        nameStartCity={item.startCity2?.name}
                        codeStartCity={item.startCity2?.code}
                        nameEndCity={item.endCity2?.name}
                        codeEndCity={item.endCity2?.code}
                        countryStart={item.startCity2?.country}
                        countryEnd={item.endCity2?.country}
                        kilosCount={item.kilosCount}
                        company={item.company}
                        transitaire={item.transitaire}
                        dateDepart={dateDepart}
                        _id={item._id}
                        date={item.date}
                        views={item.views}
                        likes={likesData[item._id]?.count}
                        liked={likesData[item._id]?.liked}
                        onLike={token ? handleLike : undefined}
                      />;
                    })
                    :
                    <li className='inside_content_ul_alert'>{t('showService.noResults')}</li>
                  )
                )
              }
            </ul> 
          </div>
          <div className='ShowResult_inside_right'>
            <h3>
              <img src={carte} alt='carte'/>
              <span>{t('showService.map')}</span>
            </h3>
            <div className='ShowResult_inside_right_map'>
              <Carte selectedTransport={selectedTransport} data={filteredItems}/>
            </div>
          </div>
        </div>
      </div>
      <SectionConnexion
        show={showLoginModal}
        onHide={() => {
          setShowLoginModal(false);
        }}
      />
    </>
  );
}

export default ShowService;
