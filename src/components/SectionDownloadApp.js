import React from 'react';
import '../styles/SectionDownloadApp.scss';
import appStore from '../assets/AppStore.webp';
import playStore from '../assets/PlayStore.webp';
import { useTranslation } from 'react-i18next';

// Lien officiel de l'application Android
const PLAY_STORE_URL = process.env.REACT_APP_PLAYSTORE_URL || 'https://play.google.com/store/apps/details?id=com.grouping2025';
// Lien officiel de l'application iOS
const APP_STORE_URL = process.env.REACT_APP_APPSTORE_URL || 'https://apps.apple.com/us/app/grouping/id6502964428';

function SectionDownloadApp() {
  const { t } = useTranslation();

  const openUrl = (url) => {
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className='SectionDownloadApp'>
        <div className='SectionDownloadApp_inside'>
            <div className='SectionDownloadApp_inside_content'>
                <span className='SectionDownloadApp_inside_content_1'>{t('download.alwaysConnected')}</span>
                <span  className='SectionDownloadApp_inside_content_1'>{t('download.downloadApp')}</span>
                <div className='SectionDownloadApp_inside_content_1'>
                    {APP_STORE_URL && (
                        <button className='btn' onClick={() => openUrl(APP_STORE_URL)}>
                            <img src={appStore} alt="Télécharger sur l'App Store"/>
                        </button>
                    )}
                    <button className='btn btn2' onClick={() => openUrl(PLAY_STORE_URL)}>
                        <img src={playStore} alt='Disponible sur Google Play'/>
                    </button>
                </div>
                <div className='SectionDownloadApp_inside_content_2'>
                    <button className='btn' onClick={() => openUrl(PLAY_STORE_URL)}>
                        {t('download.download')}
                    </button>
                </div>
            </div>

        </div>

    </div>
  )
}

export default SectionDownloadApp
