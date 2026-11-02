import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../../styles/ShowPartage.scss';
import iconRetour from '../../assets/iconRetour.svg';
import container from "../../assets/container.svg";
import calendar from '../../assets/calendar.svg';
import plane from "../../assets/plane.svg";
import compagnie from '../../assets/compagnie.svg';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { faEnvelope, faEye } from '@fortawesome/free-regular-svg-icons';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { enUS } from 'date-fns/locale';
import image from '../../assets/Image.png';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { faHeart as faHeartSolid } from '@fortawesome/free-solid-svg-icons';
import { NavLink } from 'react-bootstrap';
import SectionConnexion from "../SectionConnexion";
import SectionTracking from "../SectionTracking";
import useUserSession from '../useUserSession';
import { getToken } from '../sessionManager';
import useElapsedTime from '../useElapsedTime';
import tofProfil from '../../assets/profile.png';
import { getCountryCode } from '../../utils/countryFlags';
import SEO from '../SEO';

function ShowPartage({ data, error, isLoaded, setIsLoaded, setLoading }) {
  const { t, i18n } = useTranslation();
  //state permettant d'afficher le popup de connexion
  const [modalShow, setModalShow] = useState(false);
  const [dataAllAnnounces, setDataAllAnnounces] = useState({});
  const [dateDepart, setDateDepart] = useState('');
  const [item, setItem] = useState({})
  const { content, id } = useParams();
  const navigate = useNavigate();
  const { user } = useUserSession();
  const token = user?.token || getToken();
  const [postDate, setPostDate] = useState(null);
  //state permettant de stocker la valeur qui permet d'afficher ou non l'icon de connexion
  const [isCon, setIsCon]= useState(false);
  const elapsedTime = useElapsedTime(postDate);
  //on choisit un etat pour savoir si le bouton de conversation a été cliqué
  const [isClicked, setIsClicked] = useState(false);
  const [wasConnectedBefore, setWasConnectedBefore] = useState(!!user);
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [trackingShow, setTrackingShow] = useState(false);


  //comportement lorsqu'on affiche/ferme le popup de connexion
  const handleModalShow = () => {
    setIsClicked(true)
    if (!isCon) {
      setModalShow(true)
    }
    else{
      navigate('/chat', { state: { dataAllAnnounces } });
    }
  };
  const handleModalHide = () => {
      setModalShow(false)
  };

    
  useEffect(() => {
    if (isClicked && user) {
      if (!wasConnectedBefore) {
        // User just logged in from this page - suppress congrats notification, show showGoChat
        sessionStorage.setItem('suppress_congrats', '1');
        navigate('/showGoChat', {
          state: {
            dataAllAnnounces,
            returnUrl: `/service/${content}/${id}`
          }
        });
      } else {
        navigate('/chat', { state: { dataAllAnnounces } });
      }
    }
  }, [isClicked, user]);

  // useEffect(() => {
  //   //if (!isLoaded) return;

  //   const item = content === 'Kilos'
  //     ? data.kilos?.find(item => item._id === id)
  //     : data.containers?.find(item => item._id === id);
  //   console.log(item)

  //   if (!item) {
  //     navigate('/');
  //     return;
  //   }
  // }, [isLoaded, data, content, id, navigate]);

  
  /* useEffect(() => {
    if (isLoaded) {
      alert('On affiche')
      setLoading(false)
    }
  }, [isLoaded])  */

  //on affiche les details des annonces
  useEffect(() => {
    //setIsLoaded(false);
    //setLoading(true)
    /* alert('On n\'affiche pas') */
    // Générer ou récupérer un identifiant unique pour le tracking des vues
    let deviceId = localStorage.getItem('deviceId');
    if (!deviceId) {
      deviceId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('deviceId', deviceId);
    }
    fetch(`${process.env.REACT_APP_API_URL}/api/annonce/getannoncee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id, phoneId: deviceId })
    })
        .then(res => res.json())
        .then(
            (result) => {
                setIsLoaded(true);
                setDataAllAnnounces(result);
                setPostDate(result.annonce.date);
                setLoading(false)
            },
            (error) => {
                setIsLoaded(true);
                setLoading(false)
                //setError(error);
            }
        );
  }, [id]);

  
  useEffect(() => {
    setItem(dataAllAnnounces.annonce);
  }, [dataAllAnnounces]); // Dépend de dataAllAnnounces

  useEffect(() => {
    if (item && item.dateOfDeparture) {
      const dateToFormat = new Date(item.dateOfDeparture);
      const dateDepart1 = format(dateToFormat, "d MMMM yyyy", { locale: i18n.language === 'en' ? enUS : fr });
      setDateDepart(dateDepart1);
    }
  }, [item, i18n.language]);

  const handleCon = ()=>setIsCon(!!user);
  useEffect(() => {
    if (isCon) {
      handleModalHide()
    }
    handleCon(); // Met à jour isCon en fonction de l'état de user (true si user est défini, false sinon)
  }, [user]);


  // Fetch like status for this announcement
  useEffect(() => {
    if (!token || !id) return;
    fetch(`${process.env.REACT_APP_API_URL}/api/like/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ announcementId: id })
    })
    .then(res => res.json())
    .then(result => {
      if (result.status === 0) {
        setLikeCount(result.count);
        setLiked(result.liked);
      }
    })
    .catch(() => {});
  }, [id, token]);

  const handleLike = () => {
    if (!token) return;
    // Un utilisateur ne peut pas liker sa propre annonce
    if (item?.userId && user?.uid && String(item.userId) === String(user.uid)) return;
    fetch(`${process.env.REACT_APP_API_URL}/api/like/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ announcementId: id })
    })
    .then(res => res.json())
    .then(result => {
      if (result.status === 0) {
        setLikeCount(result.count);
        setLiked(result.liked);
      }
    })
    .catch(() => {});
  };

  const goBack = () => {
    navigate(-1); // -1 revient à la page précédente
  };

  // SEO dynamique
  const isKilos = content === 'Kilos';
  const seoTitleKey = item?.startCity2
    ? (isKilos ? 'seo.detailKilosTitle' : 'seo.detailContainerTitle')
    : 'seo.detailFallbackTitle';
  const seoDescKey = item?.startCity2
    ? (isKilos ? 'seo.detailKilosDescription' : 'seo.detailContainerDescription')
    : 'seo.detailFallbackDescription';
  const seoParams = item?.startCity2 ? {
    pieds: item.pieds,
    kilos: item.kilosCount,
    depart: item.startCity2?.country || item.startCity2?.name || '',
    arrivee: item.endCity2?.country || item.endCity2?.name || '',
    date: dateDepart,
  } : {};

  const adJsonLd = item?.startCity2 ? {
    "@context": "https://schema.org",
    "@type": "Offer",
    "name": isKilos
      ? `${item.kilosCount}kg ${item.startCity2?.name} - ${item.endCity2?.name}`
      : `${item.pieds}ft container ${item.startCity2?.country} - ${item.endCity2?.country}`,
    "url": `https://groupingpro.com/service/${content}/${id}`,
    "seller": {
      "@type": "Person",
      "name": dataAllAnnounces?.user?.name || ''
    },
    "availableAtOrFrom": {
      "@type": "Place",
      "name": item.startCity2?.name || item.startCity2?.country || ''
    },
    "areaServed": {
      "@type": "Place",
      "name": item.endCity2?.name || item.endCity2?.country || ''
    }
  } : null;

  return (
    <>
      <SEO
        titleKey={seoTitleKey}
        descriptionKey={seoDescKey}
        path={`/service/${content}/${id}`}
        titleParams={seoParams}
        descriptionParams={seoParams}
        jsonLd={adJsonLd}
      />
      <div className='ShowPartage'>
        <div className='ShowPartage_inside'>
          <div className={`ShowPartage_inside_header ${content === 'Kilos' ? 'ShowPartage_inside_background1' : 'ShowPartage_inside_background2'}`}>
            <div className='ShowPartage_inside_header_in'>
              {error ? (
                <div>{t('showPartage.error')} : {error.message}</div>
              ) : !isLoaded ? (
                <div>{t('showPartage.loading')}...</div>
              ) : (
                <>
                  <div className='ShowPartage_inside_header_in1'>
                    <div className='goBack' onClick={goBack}>
                      <img src={iconRetour} alt='Retour'/>
                      <span>{t('showPartage.back')}</span>
                    </div>
                  </div>
                  <div className='ShowPartage_inside_header_in2'>
                    <div className='dateDepart'>
                      <div className='dateDepart'>
                          <img src={calendar} alt='calendrier'/>
                          <span>{t('showPartage.departureDate')} : </span>
                          <span className='dateDepart_D'>{dateDepart}</span>
                      </div>
                    </div>
                  </div>
                  {content === 'Kilos' &&
                    <div className='ShowPartage_inside_header_inKilo'>
                      <div className='ShowPartage_inside_header_inKilo_item'>
                          <span className='kilo_number'>{item?.kilosCount}</span>
                          <span>{t('annonce.kgAvailable')}</span>
                      </div>
                    </div>
                  }
                  <div className='ShowPartage_inside_header_in3'>
                    <div className='departArrivee'>
                        <div className='departArrivee1'>
                            <span className='departArrivee1_ville'>
                                {getCountryCode(item?.startCity2?.country) && <span className={`fi fi-${getCountryCode(item?.startCity2?.country)} ${content === 'Conteneurs' ? 'flag-container' : ''}`} style={{marginRight: content !== 'Conteneurs' ? '6px' : '0'}}></span>}
                                {content !== 'Conteneurs' && item?.startCity2?.code}
                            </span>
                            <span className='departArrivee1_trans'>{content === 'Conteneurs' ? item?.startCity2?.country : item?.startCity2?.name}</span>
                        </div>
                        <div className='departArrivee2'>
                            <div className='departArrivee2_spin1'>
                                <span className='departArrivee2_spin1_in'></span>
                            </div>
                            <span className='departArrivee2_tiret'>- - - -</span>
                            <div className='departArrivee2_vect'>
                                <img src={content === 'Kilos' ? plane : container} alt="icone de conteneur"/>
                            </div>
                            <span className='departArrivee2_tiret'>- - - -</span>
                            <span className='departArrivee2_spin2'></span>
                        </div>
                        <div className='departArrivee1'>
                            <span className='departArrivee1_ville'>
                                {getCountryCode(item?.endCity2?.country) && <span className={`fi fi-${getCountryCode(item?.endCity2?.country)} ${content === 'Conteneurs' ? 'flag-container' : ''}`} style={{marginRight: content !== 'Conteneurs' ? '6px' : '0'}}></span>}
                                {content !== 'Conteneurs' && item?.endCity2?.code}
                            </span>
                            <span className='departArrivee1_trans'>{content === 'Conteneurs' ? item?.endCity2?.country : item?.endCity2?.name}</span>
                        </div>
                    </div>
                  </div>
                  <div className='ShowPartage_inside_header_in4'>
                    <div className='ShowPartage_inside_header_in4_compagnie'>
                    {content === 'Kilos' &&
                        <>
                          <img src={compagnie} alt='compagnie'/>
                          <span>{item?.company}</span>
                        </>
                    }
                    {content === 'Conteneurs' && item?.transitaire &&
                        <>
                          <img src={compagnie} alt='compagnie'/>
                          <span>{item?.transitaire}</span>
                        </>
                    }
                    </div>
                    <div className='ShowPartage_inside_header_in4_dateVu'>
                        <div>
                            <span>{t('showPartage.published')} </span>
                            <span>{t('showPartage.timeAgo', { time: elapsedTime })}</span>
                        </div>
                        <div>
                            <FontAwesomeIcon icon={faCircle} className="point"/>
                        </div>
                        <div>
                            <span>{dataAllAnnounces?.annonce?.views || 0} </span>
                            <span>{t('showPartage.views')}</span>
                        </div>
                        <div>
                            <FontAwesomeIcon icon={faEye} className="eye"/>
                        </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className='ShowPartage_inside_content'>
            <div className='ShowPartage_inside_content_in'>
              {error ? (
                <div>{t('showPartage.error')} : {error.message}</div>
              ) : !isLoaded ? (
                <div>{t('showPartage.loading')}...</div>
              ) : (
                <>
                  <div className='ShowPartage_inside_content_in_left'>
                    <h3>{t('showPartage.characteristics')}</h3>
                    {
                      content === 'Kilos' ?
                      (
                        <>
                          <p>
                            <span>{t('showPartage.availableWeight')} :</span>
                            <span>{item?.kilosCount} kg</span>
                          </p>
                          {
                            item?.kiloPrice && 
                            (
                              <p>
                                <span>{t('showPartage.pricePerKilo')} :</span>
                                <span>{item?.kiloPrice} {item?.devise || '$'}</span>
                              </p>
                            )
                          }
                        </>
                      ):
                      (
                        <>
                          <p>
                            <span>{t('showPartage.size')} :</span>
                            <span>{item?.pieds} {t('showPartage.feet')}</span>
                          </p>
                          {item?.volume &&
                            <p>
                              <span>{t('showPartage.volume')} :</span>
                              <span>{item?.volume} m2</span>
                            </p>
                          }
                        </>
                      )
                    }
                    {item?.transitaire && (
                      <p>
                        <span>{t('showPartage.transitaire')} :</span>
                        <span>{item.transitaire}</span>
                      </p>
                    )}
                    {content === 'Conteneurs' && item?.bookingReference && (
                      <button type='button' className='ShowPartage_trackBtn' onClick={() => setTrackingShow(true)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="10" r="3"/>
                          <path d="M12 2a8 8 0 0 0-8 8c0 5.4 8 12 8 12s8-6.6 8-12a8 8 0 0 0-8-8z"/>
                        </svg>
                        <span>{t('showPartage.trackContainer')}</span>
                      </button>
                    )}
                    <h3 className='ShowPartage_infosH3'>{t('showPartage.additionalInfo')}</h3>
                    <p className='ShowPartage_infos'>{item?.description || t('showPartage.none')}</p>
                  </div>
                  <div className='ShowPartage_inside_content_in_right'>
                      <h3>{t('showPartage.owner')}</h3>
                      <div className='ShowPartage_inside_content_in_right1'>
                        <div className='vr'></div>
                        <div className='ShowPartage_inside_content_in_right1_id'>
                            <div className='ShowPartage_inside_content_in_right1_id_photo'>
                              <img src={dataAllAnnounces.user?.photo || tofProfil} alt="photo de profil" />
                            </div>
                            <div className='ShowPartage_inside_content_in_right1_id_civilite'>
                              <h4><strong>{dataAllAnnounces.user?.name}</strong></h4>
                              <span className='nbPartage'>{content === 'Kilos' ?  dataAllAnnounces.sum+' '+t('showPartage.sharedBaggage') : dataAllAnnounces.sum+' '+t('showPartage.sharedContainers')} </span>
                            </div>
                        </div>
                        <div className='ShowPartage_inside_content_in_right1_like' onClick={handleLike} style={{cursor: token ? 'pointer' : 'default'}}>
                          <span>{likeCount}</span> <FontAwesomeIcon icon={liked ? faHeartSolid : faHeartRegular} className={liked ? 'liked' : ''}/>
                        </div>
                        <div className='ShowPartage_inside_content_in_right1_chat'>
                          <div className='btnChat' onClick={handleModalShow}>
                            <FontAwesomeIcon icon={faEnvelope}/>
                            <span>{t('showPartage.startDiscussion')}</span>
                          </div>
                        </div>
                      </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {!isCon &&
        <SectionConnexion show={modalShow} onHide={handleModalHide}/>
      }
      <SectionTracking
        show={trackingShow}
        onHide={() => setTrackingShow(false)}
        initialBookingRef={item?.bookingReference || ''}
      />
    </>
  );
}

export default ShowPartage;