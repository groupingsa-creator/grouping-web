import React from 'react';
import { useState, useEffect } from "react";
import SectionConnexion from "./SectionConnexion";
import SectionCarte from './SectionCarte';
import '../styles/Footer.scss';
import useUserSession from './useUserSession';
import { useTranslation } from 'react-i18next';

import { firebaseSignOut } from './firebaseConfig';

function Footer({data, error}) {
    const { user, setUser } = useUserSession();
    const { t } = useTranslation();
    //state permettant de stocker la valeur qui permet d'afficher ou non l'icon de connexion
    const [isCon, setIsCon]= useState(false);
    
    useEffect(() => {
      //console.log(user, isCon)
      if (isCon) {
        handleModalHide()
      }
      setIsCon(!!user); // Met à jour isCon en fonction de l'état de user (true si user est défini, false sinon)
    }, [user]);
    //state permettant d'afficher le popup de connexion
    const [modalShow, setModalShow] = useState(false);
    //state permettant d'afficher le popup de la carte
    const [modalShow2, setModalShow2] = useState(false);
    //comportement lorsqu'on affiche/ferme le popup de connexion
    const handleModalShow = () => {
        setModalShow(true)
    };
    const handleModalHide = () => {
        setModalShow(false)
    };
    //comportement lorsqu'on affiche/ferme le popup de la carte
    const handleModalShow2 = () => {
        setModalShow2(true)
    };
    const handleModalHide2 = () => {
        setModalShow2(false)
    };

    const handleSignOut = async () => {
      try {
        await firebaseSignOut(); // Utilisation de la fonction firebaseSignOut pour déconnecter l'utilisateur
        localStorage.clear(); // on vide le localStorage
        setUser(null)
      } catch (error) {
        // Error silenced
      }
    };

  return (
    <>
        <div className='Footer'>
            <div className='Footer_inside'>
                <div className='Footer_inside1'>
                    <div className='Footer_inside1_a'>
                        <div className='Footer_inside1_c_span'><span>{t('footer.about')}</span> <span className='fw-bold'>{t('footer.grouping')}</span></div>
                        <span className='Footer_inside1_c_span'>{t('footer.contactUs')}</span>
                    </div>
                    <div className='Footer_inside1_b'>
                    {isCon ?
                        (<span  className='Footer_inside1_login Footer_inside1_c_span' onClick={handleSignOut}>{t('nav.logout')}</span>)
                        :
                        (<span  className='Footer_inside1_login Footer_inside1_c_span' onClick={handleModalShow}>{t('footer.signUp')}</span>)
                    }
                        <span className='Footer_inside1_login Footer_inside1_c_span' onClick={handleModalShow}>{t('footer.addAd')}</span>
                        <span  className='Footer_inside1_login Footer_inside1_c_span' onClick={handleModalShow2}>{t('footer.onMap')}</span>
                    </div>
                    <div className='Footer_inside1_c'>
                        <span className='Footer_inside1_c_span'>{t('footer.terms')}</span>
                        <span className='Footer_inside1_c_span'>{t('footer.legal')}</span>
                        <span className='Footer_inside1_c_span'>{t('footer.faq')}</span>
                    </div>

                </div>
                <div className='Footer_inside2'>
                    <span>{t('footer.copyright')}</span>
                </div>
                
            </div>
        </div>
        {!isCon &&
            <SectionConnexion show={modalShow} onHide={handleModalHide}/>
        }
        <SectionCarte
            show={modalShow2}
            onHide={handleModalHide2}
            data={data} error={error}
        />
    </>
  )
}

export default Footer