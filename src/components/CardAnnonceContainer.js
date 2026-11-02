import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import '../styles/AnnonceConteneur.scss';
import plane from "../assets/plane.svg";
import container from "../assets/container.svg";
import calendar from '../assets/calendar.svg';
import compagnie from '../assets/compagnie.svg';
import vue from '../assets/vue.svg';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle, faHeart as faHeartSolid, faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import useElapsedTime from './useElapsedTime';
import { useTranslation } from 'react-i18next';
import { getCountryCode } from '../utils/countryFlags';

export default function CardAnnonceContainer({port1, typeCard, nameStartCity, nameEndCity, codeEndCity, codeStartCity, kilosCount, company, dateDepart,_id,index,date, countryStart, countryEnd, transitaire, views, isOwner, onEdit, likes, liked, onLike}) {
    const [postDate, setPostDate] = useState(null);
    const elapsedTime = useElapsedTime(date);
    const { t } = useTranslation();
    //console.log(date, elapsedTime)

    const handleDate = ()=>{
        setPostDate(date)
        //console.log(date, elapsedTime)
    }
    
    // useEffect(() => {
    //     console.log(date, elapsedTime)
    // }, [date])
    
    

    return (
    <li className='inside_content_li'>
        <div className='inside_content_li_img'>
            <img src={port1} alt='conteneur sur un bateau'/>
        </div>
        <div className='inside_content_li_infos'>
            <div className='inside_content_li_infos1'>
                <div className='dateDepart'>
                    <img src={calendar} alt='calendrier'/>
                    <span>{t('annonce.departureDate')}</span>
                    <span className='dateDepart_D'>{dateDepart}</span>
                </div>
            </div>
            {typeCard==='kilo' && 
                (<div className='inside_content_li_infosKilo'>
                    <div className='inside_content_li_infosKilo_item'>
                        <span className='kilo_number'>{kilosCount}</span>
                        <span>{t('annonce.kgAvailable')}</span>
                    </div>
                </div>)
            }
            <div className='inside_content_li_infos2'>
                <div className='departArrivee'>
                    <div className='departArrivee1'>
                        <span className='departArrivee1_ville'>
                            {getCountryCode(countryStart) && <span className={`fi fi-${getCountryCode(countryStart)}`} style={{marginRight: typeCard !== 'conteneur' ? '5px' : '0', fontSize: typeCard === 'conteneur' ? '20px' : '14px'}}></span>}
                            {typeCard !== 'conteneur' && codeStartCity}
                        </span>
                        <span className='departArrivee1_trans'>{typeCard === 'conteneur' ? countryStart : nameStartCity}</span>
                    </div>
                    <div className='departArrivee2'>
                        <div className='departArrivee2_spin1'>
                            <span className='departArrivee2_spin1_in'></span>
                        </div>
                        <span className='departArrivee2_tiret'>- - - -</span>
                        <div className='departArrivee2_vect'>
                            <img src={typeCard==="conteneur" ? container : plane} alt="icone de conteneur"/>
                        </div>
                        <span className='departArrivee2_tiret'>- - - -</span>
                        <span className='departArrivee2_spin2'></span>
                    </div>
                    <div className='departArrivee1'>
                        <span className='departArrivee1_ville'>
                            {getCountryCode(countryEnd) && <span className={`fi fi-${getCountryCode(countryEnd)}`} style={{marginRight: typeCard !== 'conteneur' ? '5px' : '0', fontSize: typeCard === 'conteneur' ? '20px' : '14px'}}></span>}
                            {typeCard !== 'conteneur' && codeEndCity}
                        </span>
                        <span className='departArrivee1_trans'>{typeCard === 'conteneur' ? countryEnd : nameEndCity}</span>
                    </div>
                </div>
            </div>
            <div className='inside_content_li_infos3'>
                <NavLink
                    className='btn inside_content_li_infos3_plus'
                    to={`/service/${typeCard === 'kilo' ? 'Kilos' : 'Conteneurs'}/${_id}`}
                >
                    {t('annonce.moreInfo')}
                </NavLink>
            </div>
            <div className='inside_content_li_infos4'>
                <div className='inside_content_li_infos4_compagnie'>
                    <img src={compagnie} alt='compagnie'/>
                    <span>{typeCard === 'conteneur' && transitaire ? transitaire : company}</span>
                </div>
                <div className='inside_content_li_infos4_dateVu'>
                    <div>
                        <span className="dateVu-label">{t('annonce.published')}</span>
                        <span>{t('annonce.timeAgo', { time: elapsedTime })}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faCircle} className="point"/>
                    </div>
                    <div>
                        <span>{views || 0} </span>
                        <span className="dateVu-label">{t('annonce.views')}</span>
                    </div>
                    <div>
                        <img src={vue} alt='vue'/>
                    </div>
                    {onLike && (
                    <div className='inside_content_li_infos4_like' onClick={(e) => { e.preventDefault(); onLike(_id); }}>
                        <span>{likes || 0} </span>
                        <FontAwesomeIcon icon={liked ? faHeartSolid : faHeartRegular} className={liked ? 'heart liked' : 'heart'}/>
                    </div>
                    )}
                </div>
                {isOwner && onEdit && (
                    <div className='inside_content_li_infos4_edit' title={t('show.editAd')} onClick={(e) => { e.preventDefault(); onEdit(_id); }}>
                        <FontAwesomeIcon icon={faEllipsisVertical} />
                        <span>{t('show.editAd')}</span>
                    </div>
                )}
            </div>
        </div>
    </li>
  )
}
