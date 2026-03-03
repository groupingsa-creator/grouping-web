import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AjoutAnnonceLayout from '../AjoutAnnonceLayout';
import SEO from '../SEO';

const AjoutAnnonce = () => {
    const { t } = useTranslation();

    return (
    <>
    <SEO
        titleKey="seo.addAdTitle"
        descriptionKey="seo.addAdDescription"
        path="/ajoutAnnonce"
    />
    <AjoutAnnonceLayout
        title={t('ajout.mainTitle')}
        subtitle={t('ajout.subtitle')}
        step={1}
        background={1}
    >
        <div className='AjoutAnnonce_inside_left5'>
            <NavLink to='/ajoutAnnonce/kilo' className='AjoutAnnonce_inside_left5_item'>
                <span>{t('ajout.kilosBaggage')}</span>
                <svg
                    id="suitcase-alt"
                    xmlns="http://www.w3.org/2000/svg"
                    width="119.914"
                    height="98.218"
                    viewBox="0 0 119.914 98.218"
                    className="svg-icon"
                >
                    <path
                        id="suitcase-alt-2"
                        data-name="suitcase-alt"
                        d="M94.932,16.37h-5.5C87.108,7.043,77.015,0,64.953,0H54.961C42.9,0,32.8,7.043,30.483,16.37h-5.5C11.207,16.37,0,25.549,0,36.832V77.756C0,89.039,11.207,98.218,24.982,98.218h5V36.832c0-2.263,2.238-4.092,5-4.092s5,1.829,5,4.092V98.218H79.943V36.832c0-2.263,2.233-4.092,5-4.092s5,1.829,5,4.092V98.218h5c13.775,0,24.982-9.179,24.982-20.462V36.832C119.914,25.549,108.707,16.37,94.932,16.37Zm-54.1,0c2.064-4.764,7.615-8.185,14.13-8.185h9.993c6.515,0,12.066,3.421,14.13,8.185Z"
                        transform="translate(0)"
                        fill="currentColor"
                    />
                </svg>
            </NavLink>
            <NavLink to='/ajoutAnnonce/container' className='AjoutAnnonce_inside_left5_item'>
                <span>{t('ajout.containerSpaces')}</span>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="149.945"
                    height="86.118"
                    viewBox="0 0 149.945 86.118"
                    className="svg-icon"
                >
                    <g id="Composant_3_12" data-name="Composant 3 – 12" transform="translate(5 5)">
                        <rect id="Rectangle_15" data-name="Rectangle 15" width="2.69" height="73.638" transform="translate(0 0.877)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_16" data-name="Rectangle 16" width="2.69" height="73.638" transform="translate(38.861 0.594)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_1077" data-name="Rectangle 1077" width="2.69" height="73.638" transform="translate(19.845)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_17" data-name="Rectangle 17" width="2.69" height="73.638" transform="translate(58.706 1.043)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_18" data-name="Rectangle 18" width="2.69" height="73.638" transform="translate(78.55 0.178)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_19" data-name="Rectangle 19" width="2.69" height="73.638" transform="translate(137.254 0.877)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_1076" data-name="Rectangle 1076" width="2.69" height="73.638" transform="translate(97.566 0.594)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <rect id="Rectangle_1078" data-name="Rectangle 1078" width="2.69" height="73.638" transform="translate(117.41 1.043)" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <line id="Ligne_41" data-name="Ligne 41" x2="139.734" transform="translate(0 0.216)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <line id="Ligne_42" data-name="Ligne 42" x2="2.24" transform="translate(85.873 1.043)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <line id="Ligne_43" data-name="Ligne 43" x2="2.24" transform="translate(1.187 1.043)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                        <line id="Ligne_44" data-name="Ligne 44" x2="139.734" transform="translate(0 73.638)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10"/>
                    </g>
                </svg>
            </NavLink>
        </div>
    </AjoutAnnonceLayout>
    </>
    );
};

export default AjoutAnnonce;
