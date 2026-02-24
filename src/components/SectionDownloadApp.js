import React from 'react';
import '../styles/SectionDownloadApp.scss';
import appStore from '../assets/AppStore.webp';
import playStore from '../assets/PlayStore.webp';
import { useTranslation } from 'react-i18next';

function SectionDownloadApp() {
  const { t } = useTranslation();
  return (
    <div className='SectionDownloadApp'>
        <div className='SectionDownloadApp_inside'>
            <div className='SectionDownloadApp_inside_content'>
                <span className='SectionDownloadApp_inside_content_1'>{t('download.alwaysConnected')}</span>
                <span  className='SectionDownloadApp_inside_content_1'>{t('download.downloadApp')}</span>
                <div className='SectionDownloadApp_inside_content_1'>
                    <button className='btn'>
                        <img src={appStore} alt='lien pour le store'/>
                    </button>
                    <button className='btn btn2'>
                        <img src={playStore} alt='lien pour le store'/>
                    </button>
                </div>
                <div className='SectionDownloadApp_inside_content_2'>
                    <button className='btn'>
                        {t('download.download')}
                    </button>
                </div>
            </div>

        </div>

    </div>
  )
}

export default SectionDownloadApp
