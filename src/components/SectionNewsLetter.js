import React from 'react';
import '../styles/SectionNewsLetter.scss';
import { useTranslation } from 'react-i18next';

function SectionNewsLetter() {
  const { t } = useTranslation();
  return (
    <div className='SectionNewsLetter'>
        <div className='SectionNewsLetter_inside'>
            <div className='SectionNewsLetter_inside1'>
                <span>{t('newsletter.dontMissAnything')}</span>
            </div>
            <div className='SectionNewsLetter_inside2'>
                <span>{t('newsletter.subscribe')}</span>
            </div>
            <div className='SectionNewsLetter_inside3'>
                <form>
                    <input type="email" className="form-control" id="exampleFormControlInput1" placeholder={t('newsletter.yourEmail')}/>
                    <button type='submit' className='btn'>{t('newsletter.subscribeBtn')}</button>
                </form>
            </div>

        </div>
    </div>
  )
}

export default SectionNewsLetter
