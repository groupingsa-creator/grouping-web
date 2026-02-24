import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AjoutAnnonce.scss';
import { useTranslation } from 'react-i18next';

const AjoutAnnonceLayout = ({ children, title, subtitle, step, background }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const goBack = () => {
        navigate(-1); // -1 revient à la page précédente
    };

    return (
        <div className='AjoutAnnonce'>
            <div className='AjoutAnnonce_inside'>
                <div className='AjoutAnnonce_inside_left'>
                    <div className='AjoutAnnonce_inside_left1'>
                        <div className='goBack' onClick={goBack}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="12.104" height="18.299" viewBox="0 0 12.104 18.299">
                                <path id="Tracé_816" data-name="Tracé 816" d="M2122.683,2320.957l-7.283,6.328,7.283,6.327" transform="translate(-2113.4 -2318.135)" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                            </svg>
                            <span>{t('common.back')}</span>
                        </div>
                    </div>
                    <div className='AjoutAnnonce_inside_left2'>
                        <div className={`AjoutAnnonce_inside_left2_step ${step >= 1 ? 'active' : ''}`}>1</div>
                        <div className='AjoutAnnonce_inside_left2_tiret'></div>
                        <div className={`AjoutAnnonce_inside_left2_step ${step >= 2 ? 'active' : ''}`}>2</div>
                        <div className='AjoutAnnonce_inside_left2_tiret'></div>
                        <div className={`AjoutAnnonce_inside_left2_step ${step >= 3 ? 'active' : ''}`}>3</div>
                    </div>
                    <div className='AjoutAnnonce_inside_left3'>
                        <span>{t('success.spaceChoice')}</span>
                        <span>{t('success.form')}</span>
                        <span>{t('success.confirmation')}</span>
                    </div>
                    {title && subtitle &&
                        <div className='AjoutAnnonce_inside_left4'>
                            <h2>{title}</h2>
                            <span>{subtitle}</span>
                        </div>
                    }
                    <>
                        {children}
                    </>
                </div>
                <div className={`AjoutAnnonce_inside_right step${background}`}>
                </div>
            </div>
        </div>
    );
};

export default AjoutAnnonceLayout;