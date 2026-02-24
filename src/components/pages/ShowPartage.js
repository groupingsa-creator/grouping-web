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
import { faHeart } from '@fortawesome/free-regular-svg-icons';
import { NavLink } from 'react-bootstrap';
import SectionConnexion from "../SectionConnexion";
import useUserSession from '../useUserSession';
import { getToken } from '../sessionManager';
import useElapsedTime from '../useElapsedTime';
import tofProfil from '../../assets/profile.png';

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
    if (isClicked && user?.state !== undefined) {
      if (user.state===1) {
        navigate('/showGoChat');
      } else {
        navigate('/showGoChat');
      }
    }
  }, [isClicked, user]); // Dépend de dataAllAnnounces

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
    fetch(`${process.env.REACT_APP_API_URL}/api/annonce/getannonce`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json' // Ajoutez les en-têtes appropriés pour le JSON
        },
        body: JSON.stringify({ id }) // Assurez-vous que le corps est une chaîne JSON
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


  const goBack = () => {
    navigate(-1); // -1 revient à la page précédente
  };

  return (
    <>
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
                            <span className='departArrivee1_ville'>{item?.startCity2?.code}</span>
                            <span className='departArrivee1_trans'>{item?.startCity2?.name}</span>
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
                            <span className='departArrivee1_ville'>{item?.endCity2?.code}</span>
                            <span className='departArrivee1_trans'>{item?.endCity2?.name}</span>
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
                            <span>1200 </span>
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
                                <span>{item?.kiloPrice+' $'}</span>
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
                              <span className='mail'>{dataAllAnnounces.user?.email}</span>
                              <span className='nbPartage'>{content === 'Kilos' ?  dataAllAnnounces.sum+' '+t('showPartage.sharedBaggage') : dataAllAnnounces.sum+' '+t('showPartage.sharedContainers')} </span>
                            </div>
                        </div>
                        <div className='ShowPartage_inside_content_in_right1_like'>
                          <span>23</span> <FontAwesomeIcon icon={faHeart}/>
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
    </>
  );
}

export default ShowPartage;