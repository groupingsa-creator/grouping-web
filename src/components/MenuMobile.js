import React from 'react';
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import Modal from 'react-bootstrap/Modal';
import '../styles/MenuMobile.scss';
import { GoPlus } from "react-icons/go";
import { PiUserPlus } from "react-icons/pi";
import { CiSearch } from "react-icons/ci";
import { FiFileText } from "react-icons/fi";
import { RxQuestionMarkCircled } from "react-icons/rx";
import tofProfil from '../assets/profile.png';
import { useTranslation } from 'react-i18next';

function MenuMobile({user, show, onHide, isCon }) {
    const { t } = useTranslation();

    const handleNavClick = () => {
        if (show) onHide(); // Fermer le modal si la fonction onHide est fournie
      };

  return (
    <Modal show={show} onHide={onHide} size="xs" className='MenuMobile'>
      <Modal.Header closeButton>
        <Modal.Title>
            <span>{t('menu.title')}</span>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
          {isCon ?
            <NavLink onClick={handleNavClick} className='MenuMobile_link' to='/'>
                
                    <img
                    className="MenuMobile_link_img"
                    src={(user && user.photoURL && user.photoURL!==null) ? user.photoURL : tofProfil} 
                    onError={(e) => {
                    e.target.src = tofProfil; // tofSubstitution est votre URL d'image de substitution
                    }}
                    width="15"
                    height="15"
                    alt="profile"
                />
                <span className='MenuMobile_link_span'>{t('menu.myAccount')}</span>
            </NavLink> :
            <NavLink onClick={handleNavClick} className='MenuMobile_link' to='/'>
                <PiUserPlus className='MenuMobile_link_icon'/>
                <span className='MenuMobile_link_span'>{t('menu.createAccount')}</span>
            </NavLink>
          }
          <NavLink onClick={handleNavClick} className='MenuMobile_link' to='/ajoutAnnonce'>
            <GoPlus className='MenuMobile_link_icon'/>
            <span className='MenuMobile_link_span'>{t('menu.postAd')}</span>
          </NavLink>
          <NavLink className='MenuMobile_link' to='/'>
            <CiSearch className='MenuMobile_link_icon'/>
            <span className='MenuMobile_link_span'>{t('menu.searchAd')}</span>
          </NavLink>
          <NavLink className='MenuMobile_link' to='/'>
            <FiFileText className='MenuMobile_link_icon'/>
            <span className='MenuMobile_link_span'>{t('menu.terms')}</span>
          </NavLink>
          <NavLink className='MenuMobile_link' to='/'>
            <FiFileText className='MenuMobile_link_icon'/>
            <span className='MenuMobile_link_span'>{t('menu.legal')}</span>
          </NavLink>
          <NavLink className='MenuMobile_link' to='/'>
            <RxQuestionMarkCircled className='MenuMobile_link_icon'/>
            <span className='MenuMobile_link_span'>{t('menu.helpFaq')}</span>
          </NavLink>
      </Modal.Body>
    </Modal>
  )
}

export default MenuMobile