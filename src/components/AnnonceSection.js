import React from 'react';
import { NavLink } from 'react-router-dom';
import Slider from "react-slick";
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import CardAnnonceContainer from './CardAnnonceContainer';
import { useTranslation } from 'react-i18next';

function AnnonceSection({ title, icon, data, chemin, settings, imageSrc, typeCard }) {
    const { t, i18n } = useTranslation();
    const dateLocale = i18n.language === 'en' ? enUS : fr;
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
                    dateDepart={dateDepart}
                    date={item.date}
                    _id={item._id}
                    index={index}
                    kilosCount={item.kilosCount}
                    company={item.company}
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
                  dateDepart={dateDepart}
                  date={item.date}
                  _id={item._id}
                  index={index}
                  kilosCount={item.kilosCount}
                  company={item.company}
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
