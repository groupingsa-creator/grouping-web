import React, { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { faEye } from '@fortawesome/free-regular-svg-icons';
import calendar from '../assets/calendar.svg';
import plane from "../assets/plane.svg";
import conteneur from '../assets/container.svg';
import compagnie from '../assets/compagnie.svg';
import useElapsedTime from './useElapsedTime';
import { useTranslation } from 'react-i18next';
import { getCountryCode } from '../utils/countryFlags';

function DepartImminentContent({data, selectedTransport}) {
    const elapsedTime = useElapsedTime(data.date);
    const { t } = useTranslation();

    useEffect(() => {
      //console.log(data, data.date, elapsedTime)


    }, [data])

  return (
    <>
        <div className='inside_content_right_in1'>
            <div className='dateDepart'>
                <img src={calendar} alt='calendrier'/>
                <span>{t('annonce.departureDate')}</span>
                <span className='dateDepart_D'>{data?.dateOfDeparture}</span>
            </div>
        </div>
        <div className='inside_content_right_inKilo'>
            {selectedTransport==='Avion' && (<div className='inside_content_right_inKilo_item'>
                <span className='kilo_number'>{data?.kilosCount}</span>
                <span>{t('annonce.kgAvailable')}</span>
            </div>)}
            <div className='inside_content_right_inKilo_item inside_content_right_inKilo_item-dI'>
                <span>{t('annonce.imminentDeparture')}</span>
            </div>
        </div>
        <div className='inside_content_right_in2'>
            <div className='departArrivee'>
                <div className='departArrivee1'>
                    <span className='departArrivee1_ville'>
                        {getCountryCode(data?.countryStart) && <span className={`fi fi-${getCountryCode(data?.countryStart)} ${selectedTransport === 'Bateau' ? 'flag-icon-bateau-sm' : 'flag-icon-avion-sm'}`}></span>}
                        {selectedTransport !== 'Bateau' && data?.codeStart}
                    </span>
                    <span className='departArrivee1_trans' style={selectedTransport === 'Bateau' ? {fontWeight: 900} : {}}>{selectedTransport === 'Bateau' ? data?.countryStart : data?.startCity}</span>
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
                        {getCountryCode(data?.countryEnd) && <span className={`fi fi-${getCountryCode(data?.countryEnd)} ${selectedTransport === 'Bateau' ? 'flag-icon-bateau-sm' : 'flag-icon-avion-sm'}`}></span>}
                        {selectedTransport !== 'Bateau' && data?.codeEnd}
                    </span>
                    <span className='departArrivee1_trans' style={selectedTransport === 'Bateau' ? {fontWeight: 900} : {}}>{selectedTransport === 'Bateau' ? data?.countryEnd : data?.endCity}</span>
                </div>
            </div>
        </div>
        <div className='inside_content_right_in4'>
            <div className='inside_content_right_in4_compagnie'>
                <img src={compagnie} alt='compagnie'/>
                <span>{selectedTransport === 'Bateau' && data?.transitaire ? data?.transitaire : data?.company}</span>
            </div>
            <div className='inside_content_right_in4_dateVu'>
                <div className="dateVu-published">
                    <span className="dateVu-label">{t('annonce.published')}</span>
                    <span>{t('annonce.timeAgo', { time: elapsedTime })}</span>
                </div>
                <div className="dateVu-point">
                    <FontAwesomeIcon icon={faCircle} className="point"/>
                </div>
                <div className="dateVu-views">
                    <span>{data?.views || 0} </span>
                    <span className="dateVu-label">{t('annonce.views')}</span>
                </div>
                <div className="dateVu-eye">
                    <FontAwesomeIcon icon={faEye} className="eye"/>
                </div>
            </div>
        </div>
    </>
  )
}

export default DepartImminentContent
