import React, { useState, useEffect, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import Slider from "react-slick";
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import CardAnnonceContainer from './CardAnnonceContainer';
import { useTranslation } from 'react-i18next';
import { getToken, getSessionData } from './sessionManager';

function AnnonceSection({ title, icon, data, chemin, settings, imageSrc, typeCard }) {
    const { t, i18n } = useTranslation();
    const dateLocale = i18n.language === 'en' ? enUS : fr;
    const [likesData, setLikesData] = useState({});
    const token = getToken();

    useEffect(() => {
        if (!token || !data || data.length === 0) return;
        const ids = data.map(item => item._id);
        fetch(`${process.env.REACT_APP_API_URL}/api/like/counts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ announcementIds: ids })
        })
        .then(res => res.json())
        .then(result => { if (result.status === 0) setLikesData(result.likes || {}); })
        .catch(() => {});
    }, [data, token]);

    const handleLike = useCallback((id) => {
        if (!token) return;
        // Un utilisateur ne peut pas liker sa propre annonce
        const session = getSessionData();
        const likedItem = (data || []).find(i => i._id === id);
        if (likedItem && session?.uid && String(likedItem.userId) === String(session.uid)) return;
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
    }, [token, data]);
    function getPortByIndex(arr, num) {
      if (arr.length === 0) return null; // Vérifier que le tableau n'est pas vide
      const index = num % arr.length; // Calculer l'index avec le modulo
      return arr[index];
    }
  return (
    <div className='inside'>
      <div className='inside_head'>
        <h1>
          <img src={icon} alt={`icone de ${typeCard}`} />
          <span className='title'>{title}</span>
        </h1>
        <NavLink className='showAll' to='/service' state={{chemin}}>
          <span>{t('annonce.seeAll')}</span>
        </NavLink>
      </div>
      <div className='inside_content'>
        {data.length === 0
          ? (<p className='inside_content_empty'>{t('annonce.noAds')}</p>)
          : data.length > 3
          ? (<ul className='slider-container'>
            <Slider {...settings} className='inside_content_ul'>
              {data.slice(0, 6).map((item, index) => {
                const dateToFormat = new Date(item.dateOfDeparture);
                const dateDepart = format(dateToFormat, "d MMMM yyyy", { locale: dateLocale });
                return (
                  <CardAnnonceContainer
                    port1={getPortByIndex(imageSrc, index)}
                    typeCard={typeCard}
                    key={index}
                    nameStartCity={item.startCity2?.name}
                    codeStartCity={item.startCity2?.code}
                    nameEndCity={item.endCity2?.name}
                    codeEndCity={item.endCity2?.code}
                    countryStart={item.startCity2?.country}
                    countryEnd={item.endCity2?.country}
                    dateDepart={dateDepart}
                    date={item.date}
                    _id={item._id}
                    index={index}
                    kilosCount={item.kilosCount}
                    company={item.company}
                    transitaire={item.transitaire}
                    views={item.views}
                    likes={likesData[item._id]?.count}
                    liked={likesData[item._id]?.liked}
                    onLike={token ? handleLike : undefined}
                  />
                );
              })}
            </Slider>
          </ul>)
          : (<ul className='inside_content_ul'>
            {data.map((item, index) => {
              const dateToFormat = new Date(item.dateOfDeparture);
              const dateDepart = format(dateToFormat, "d MMMM yyyy", { locale: dateLocale });
              return (
                <CardAnnonceContainer
                  port1={getPortByIndex(imageSrc, index)}
                  typeCard={typeCard}
                  key={index}
                  nameStartCity={item.startCity2?.name}
                  codeStartCity={item.startCity2?.code}
                  nameEndCity={item.endCity2?.name}
                  codeEndCity={item.endCity2?.code}
                  countryStart={item.startCity2?.country}
                  countryEnd={item.endCity2?.country}
                  dateDepart={dateDepart}
                  date={item.date}
                  _id={item._id}
                  index={index}
                  kilosCount={item.kilosCount}
                  company={item.company}
                  transitaire={item.transitaire}
                  views={item.views}
                  likes={likesData[item._id]?.count}
                  liked={likesData[item._id]?.liked}
                  onLike={token ? handleLike : undefined}
                />
              );
            })}
          </ul>)
        }
      </div>
    </div>
  );
}

export default AnnonceSection;
