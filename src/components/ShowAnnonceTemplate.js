import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../styles/ShowAnnonce.scss';
import iconRetour from '../../assets/iconRetour.svg';
import aero1 from '../../assets/aero1.webp';
import port1 from '../../assets/GSEZ-Port.webp';
import CardAnnonceContainer from '../CardAnnonceContainer';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';

function ShowAnnonceTemplate({ user, handleSignOut, goBack, data, error, isLoaded }) {
    const { t } = useTranslation();
    return (
        <div className='ShowAnnonce'>
            <div className='ShowAnnonce_left'>
                <div className='ShowAnnonce_left_top'>
                    <div className='ShowAnnonce_left_top1'>
                        <div className='goBack' onClick={goBack}>
                          <img src={iconRetour} alt='Retour'/>
                        </div>
                    </div>
                    <div className='ShowAnnonce_left_top2'>
                        <img className="tof_profile" src={user?.photoURL} width="55" height="55" alt="" />
                    </div>
                    <div className='ShowAnnonce_left_top3'>
                        <span className='ShowAnnonce_left_top3_name'>{user?.displayName}</span>
                        <span className='ShowAnnonce_left_top3_mail'>{user?.email}</span>
                        <span className='ShowAnnonce_left_top3_location'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="7.154" height="9.027" viewBox="0 0 7.154 9.027">
                                <g id="Groupe_1704" data-name="Groupe 1704" transform="translate(0.5 0.5)">
                                    <g id="Groupe_1329" data-name="Groupe 1329" transform="translate(1.537 1.43)">
                                    <rect id="Rectangle_533" data-name="Rectangle 533" width="2.177" height="2.177" rx="1.088" transform="translate(1.539 0) rotate(45)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    </g>
                                    <path id="Tracé_918" data-name="Tracé 918" d="M2312.431,1197.09a3.078,3.078,0,0,1,3.074,3.161c-.116,2.793-3.074,4.676-3.074,4.676" transform="translate(-2309.354 -1197.09)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    <path id="Tracé_919" data-name="Tracé 919" d="M2299.212,1216.687q.057.183.129.36a7.857,7.857,0,0,0,2.749,3.21" transform="translate(-2299.013 -1212.421)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    <path id="Tracé_920" data-name="Tracé 920" d="M2301.375,1197.09a3.078,3.078,0,0,0-3.074,3.161" transform="translate(-2298.298 -1197.09)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                </g>
                            </svg>
                            <span> {user?.city || ''}</span>
                        </span>
                        <span className='ShowAnnonce_left_top3_follower'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="8.672" height="7.737" viewBox="0 0 8.672 7.737">
                                <g id="Groupe_1705" data-name="Groupe 1705" transform="translate(0.5 0.5)">
                                    <circle id="Ellipse_106" data-name="Ellipse 106" cx="1.468" cy="1.468" r="1.468" transform="translate(3.642 1.565)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    <path id="Tracé_631" data-name="Tracé 631" d="M2687.535,3847.453h0a2.237,2.237,0,0,0-2.236-2.236h-.7a2.236,2.236,0,0,0-2.236,2.236h0" transform="translate(-2679.863 -3840.717)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    <circle id="Ellipse_107" data-name="Ellipse 107" cx="1.129" cy="1.129" r="1.129" transform="translate(0.878)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    <path id="Tracé_632" data-name="Tracé 632" d="M2672.236,3834.112h-.538a1.72,1.72,0,0,0-1.721,1.721h0" transform="translate(-2669.977 -3831.853)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                    <path id="Tracé_633" data-name="Tracé 633" d="M2677.563,3834.112h.538a1.715,1.715,0,0,1,1.307.6" transform="translate(-2676.031 -3831.853)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                </g>
                            </svg>
                            <span> 0</span>
                        </span>
                    </div>
                </div>
                <div className='ShowAnnonce_left_content'>
                    <NavLink className='ShowAnnonce_left_content_item'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="28.018" height="12.587" viewBox="0 0 28.018 12.587">
                            <g id="Groupe_1715" data-name="Groupe 1715" transform="translate(1.5 1.5)">
                                <g id="Groupe_355" data-name="Groupe 355">
                                <line id="Ligne_159" data-name="Ligne 159" x2="2.835" transform="translate(0 9.587)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
                                <line id="Ligne_160" data-name="Ligne 160" x2="24.876" transform="translate(0 4.793)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
                                <line id="Ligne_161" data-name="Ligne 161" x2="25.018" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
                                </g>
                            </g>
                        </svg>
                        <span>{t('showAnnonceTemplate.myAds')}</span>
                    </NavLink>
                    <NavLink className='ShowAnnonce_left_content_item' to='/'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="22.298" height="19.261" viewBox="0 0 22.298 19.261">
                            <g id="Groupe_2409" data-name="Groupe 2409" transform="translate(0 0)">
                                <path id="Tracé_893" data-name="Tracé 893" d="M2482.2,1030.8v3.746a2.411,2.411,0,0,0,2.411,2.411h17.477a2.411,2.411,0,0,0,2.411-2.411v-7.5h-6.8a4.462,4.462,0,0,1-8.7,0h-6.8" transform="translate(-2482.204 -1017.698)" fill="#033e8c"/>
                                <path id="Tracé_894" data-name="Tracé 894" d="M2491.755,1022.863a3.825,3.825,0,0,0,3.729-2.979h5.823l-3.04-7.651h-13.022l-3.041,7.651h5.823A3.826,3.826,0,0,0,2491.755,1022.863Z" transform="translate(-2480.606 -1012.232)" fill="#033e8c"/>
                            </g>
                        </svg>
                        <span>{t('showAnnonceTemplate.home')}</span>
                    </NavLink>
                </div>
                <div className='ShowAnnonce_left_footer'>
                    <button className='ShowAnnonce_left_footer_deconnexion' onClick={handleSignOut}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="11.593" height="12.892" viewBox="0 0 11.593 12.892">
                            <g id="Groupe_1714" data-name="Groupe 1714" transform="translate(0.5 0.5)">
                                <path id="Tracé_334" data-name="Tracé 334" d="M2604.241,841.982l.152,0c.324,0,.635.007.946,0a2.44,2.44,0,0,1,2.376,2.622q0,4.107,0,8.214a2.445,2.445,0,0,1-2.647,2.629q-4.344,0-8.688,0a2.444,2.444,0,0,1-2.641-2.628q0-4.109,0-8.218a2.438,2.438,0,0,1,2.663-2.616c.306.009.612,0,.917,0Z" transform="translate(-2596.287 -841.982)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                <line id="Ligne_230" data-name="Ligne 230" x2="6.915" transform="translate(1.613 5.947)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                                <path id="Tracé_335" data-name="Tracé 335" d="M2608.258,849.013l1.783,1.793c.339.34.676.681,1.02,1.016.116.111.228.232.37.363l-3.25,3.261" transform="translate(-2606.664 -847.011)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
                            </g>
                        </svg>
                        <span>{t('showAnnonceTemplate.logout')}</span>
                    </button>
                </div>
            </div>
            <div className='ShowAnnonce_right'>
                <div className='ShowAnnonce_right_top'>
                    <div className='ShowAnnonce_right_top1'>
                        <h1>{t('showAnnonceTemplate.ourAds')}</h1>
                    </div>
                    <div className='ShowAnnonce_right_top2'>
                        <div className='ShowAnnonce_right_top2_nav'>
                            <span className='ShowAnnonce_right_top2_nav_active'>{t('showAnnonceTemplate.recent')}</span>
                            <span>{t('showAnnonceTemplate.featured')}</span>
                        </div>
                    </div>
                </div>
                <div className='ShowAnnonce_right_bottom'>
                    {isLoaded ? (
                        data.map((annonce) => (
                            <CardAnnonceContainer
                                key={annonce.id}
                                id={annonce.id}
                                title={annonce.title}
                                description={annonce.description}
                                city={annonce.city}
                                user={annonce.user}
                                date={format(new Date(annonce.date), 'dd MMM yyyy')}
                            />
                        ))
                    ) : (
                        <div>{t('showAnnonceTemplate.loadingData')}</div>
                    )}
                    {error && <div className='error'>{error}</div>}
                </div>
            </div>
        </div>
    );
}

export default ShowAnnonceTemplate;
