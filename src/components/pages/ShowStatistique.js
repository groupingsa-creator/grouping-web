import React, { useEffect, useState, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../../styles/ShowAnnonce.scss';
import iconRetour from '../../assets/iconRetour.svg';
import useUserSession from '../useUserSession';
import { firebaseSignOut } from '../firebaseConfig';
import tofProfil from '../../assets/profile.png';
import { useTranslation } from 'react-i18next';
import { getToken } from '../sessionManager';
import SEO from '../SEO';
import LegalModals from '../LegalModals';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

function ShowStatistique({setGoogleCon, googleCon, data, dataUser, error, isLoaded }) {
    const { t } = useTranslation();
    const { user, loading, setUser } = useUserSession();
    const periodKeys = ['24h', '1month', '3months', '6months'];
    const periodLabels = { '24h': t('time.24h'), '1month': t('time.1month'), '3months': t('time.3months'), '6months': t('time.6months') };
    const [selectedPeriod, setSelectedPeriod] = useState('6months');
    const [conversationCount, setConversationCount] = useState(0);
    const [legalModal, setLegalModal] = useState(null);

    const handlePeriodChange = (key) => {
      setSelectedPeriod(key);
    };
    const navigate = useNavigate();
    const goBack = () => {
      navigate(-1);
    };
    const handleSignOut = async () => {
      try {
        await firebaseSignOut();
        setGoogleCon('');
        localStorage.clear();
        setUser(null);
      } catch (error) {
        // Error silenced
      }
    };

    // Fetch conversation count
    useEffect(() => {
      const token = getToken();
      if (token) {
        fetch(`${process.env.REACT_APP_API_URL}/api/message/getuserconversationcount`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        })
          .then(res => res.json())
          .then(result => {
            setConversationCount(result.count || 0);
          })
          .catch(() => {});
      }
    }, []);

    // Filter data by period
    const getDateThreshold = (period) => {
      const now = new Date();
      switch (period) {
        case '24h': return new Date(now.getTime() - 24 * 60 * 60 * 1000);
        case '1month': return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        case '3months': return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        case '6months': return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        default: return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
      }
    };

    const filteredContainers = useMemo(() => {
      if (!dataUser?.containers) return [];
      const threshold = getDateThreshold(selectedPeriod);
      return dataUser.containers.filter(item => new Date(item.date) >= threshold);
    }, [dataUser?.containers, selectedPeriod]);

    const filteredKilos = useMemo(() => {
      if (!dataUser?.kilos) return [];
      const threshold = getDateThreshold(selectedPeriod);
      return dataUser.kilos.filter(item => new Date(item.date) >= threshold);
    }, [dataUser?.kilos, selectedPeriod]);

    // Generate last 6 months labels
    const monthsData = useMemo(() => {
      const months = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
          label: d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
          month: d.getMonth(),
          year: d.getFullYear(),
        });
      }
      return months;
    }, []);

    // Count announcements per month
    const containersByMonth = useMemo(() => {
      return monthsData.map(m => {
        return (dataUser?.containers || []).filter(item => {
          const d = new Date(item.date);
          return d.getMonth() === m.month && d.getFullYear() === m.year;
        }).length;
      });
    }, [dataUser?.containers, monthsData]);

    const kilosByMonth = useMemo(() => {
      return monthsData.map(m => {
        return (dataUser?.kilos || []).filter(item => {
          const d = new Date(item.date);
          return d.getMonth() === m.month && d.getFullYear() === m.year;
        }).length;
      });
    }, [dataUser?.kilos, monthsData]);

    // Bar Chart data
    const barChartData = {
      labels: monthsData.map(m => m.label),
      datasets: [
        {
          label: t('show.containers'),
          data: containersByMonth,
          backgroundColor: 'rgba(3, 62, 140, 0.7)',
          borderColor: '#033E8C',
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: t('show.kilosLabel'),
          data: kilosByMonth,
          backgroundColor: 'rgba(242, 140, 15, 0.7)',
          borderColor: '#F28C0F',
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    };

    const barChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 },
        },
      },
    };

    // Doughnut Chart data
    const totalContainers = dataUser?.containers?.length || 0;
    const totalKilos = dataUser?.kilos?.length || 0;

    const doughnutData = {
      labels: [t('show.containers'), t('show.kilosLabel')],
      datasets: [
        {
          data: [totalContainers, totalKilos],
          backgroundColor: ['#033E8C', '#F28C0F'],
          borderColor: ['#ffffff', '#ffffff'],
          borderWidth: 3,
          hoverOffset: 8,
        },
      ],
    };

    const doughnutOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
      },
    };

    // Line Chart data
    const lineChartData = {
      labels: monthsData.map(m => m.label),
      datasets: [
        {
          label: t('show.totalAds'),
          data: monthsData.map((_, i) => containersByMonth[i] + kilosByMonth[i]),
          borderColor: '#033E8C',
          backgroundColor: 'rgba(3, 62, 140, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#033E8C',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
        },
      ],
    };

    const lineChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 },
        },
      },
    };

    return (
        <>
        <SEO titleKey="seo.homeTitle" descriptionKey="seo.homeDescription" path="/showStatistique" noIndex />
        <div className='ShowAnnonce'>
            <div className='ShowAnnonce_left'>
                <div className='ShowAnnonce_left_top'>
                    <div className='ShowAnnonce_left_top1'>
                        <div className='goBack' onClick={goBack}>
                            <img src={iconRetour} alt='Retour'/>
                        </div>
                    </div>
                    <div className='ShowAnnonce_left_top2'>
                        <img className="tof_profile" src={(user && user.photoURL && user.photoURL!==null) ? user.photoURL : tofProfil} width="55" height="55" alt="" />
                    </div>
                    <div className='ShowAnnonce_left_top3'>
                        <span className='ShowAnnonce_left_top3_name'>{user?.name}</span>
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
                    <NavLink className='ShowAnnonce_left_content_item' to='/showAnnonce'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="28.018" height="12.587" viewBox="0 0 28.018 12.587">
                            <g id="Groupe_1715" data-name="Groupe 1715" transform="translate(1.5 1.5)">
                                <g id="Groupe_355" data-name="Groupe 355">
                                <line id="Ligne_159" data-name="Ligne 159" x2="2.835" transform="translate(0 9.587)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
                                <line id="Ligne_160" data-name="Ligne 160" x2="24.876" transform="translate(0 4.793)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
                                <line id="Ligne_161" data-name="Ligne 161" x2="25.018" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
                                </g>
                            </g>
                        </svg>
                        <span>{t('show.myAds')}</span>
                    </NavLink>
                    <NavLink className='ShowAnnonce_left_content_item' to='/chat'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="22.298" height="19.261" viewBox="0 0 22.298 19.261">
                            <g id="Groupe_2409" data-name="Groupe 2409" transform="translate(0 0)">
                                <path id="Tracé_893" data-name="Tracé 893" d="M2482.2,1030.8v3.746a2.411,2.411,0,0,0,2.411,2.411h17.477a2.411,2.411,0,0,0,2.411-2.411v-7.5h-6.8a4.462,4.462,0,0,1-8.7,0h-6.8" transform="translate(-2482.204 -1017.698)" fill="#033e8c"/>
                                <path id="Tracé_894" data-name="Tracé 894" d="M2491.755,1022.863a3.825,3.825,0,0,0,3.729-2.979h5.823l-3.04-7.651h-13.022l-3.041,7.651h5.823A3.826,3.826,0,0,0,2491.755,1022.863Z" transform="translate(-2480.606 -1012.232)" fill="#033e8c"/>
                            </g>
                        </svg>
                        <span>{t('show.inbox')}</span>
                    </NavLink>
                    <NavLink className='ShowAnnonce_left_content_item'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="23.911" height="18" viewBox="0 0 23.911 18">
                            <path id="bars-progress" d="M4,11H20c5.276-.138,5.272-7.863,0-8H4C-1.276,3.138-1.272,10.863,4,11ZM22,7a2,2,0,0,1-2,2H16V5h4A2,2,0,0,1,22,7Zm-2,6H4c-5.276.138-5.272,7.863,0,8H20C25.276,20.862,25.272,13.137,20,13Zm0,6H10V15H20A2,2,0,0,1,20,19Z" transform="translate(-0.045 -3)" fill="#fff"/>
                        </svg>
                        <span>{t('show.statistics')}</span>
                    </NavLink>
                    <NavLink className='ShowAnnonce_left_content_item' to='/showPayment'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="20" viewBox="0 0 24 20">
                            <path id="wallet" d="M21,6H5A3.012,3.012,0,0,1,2.765,5,3,3,0,0,1,5,4H23a1,1,0,0,0,0-2H5A5,5,0,0,0,0,7V17a5,5,0,0,0,5,5H21a3,3,0,0,0,3-3V9A3,3,0,0,0,21,6Zm-1,9a1,1,0,0,1,0-2A1,1,0,0,1,20,15Z" transform="translate(0 -2)" fill="#033e8c"/>
                        </svg>
                        <span>{t('show.payment')}</span>
                    </NavLink>
                    <NavLink className='ShowAnnonce_left_content_item' to='/profil'>
                        <svg id="Groupe_1714" data-name="Groupe 1714" xmlns="http://www.w3.org/2000/svg" width="22.298" height="22.298" viewBox="0 0 22.298 22.298">
                            <path id="Tracé_891" data-name="Tracé 891" d="M3258.093,1772.023v-4.2h-3.375a8.016,8.016,0,0,0-.791-1.913l2.385-2.385-2.969-2.97-2.385,2.386a8.12,8.12,0,0,0-1.914-.8v-3.369h-4.2v3.369a8.108,8.108,0,0,0-1.913.8l-2.385-2.386-2.97,2.97,2.386,2.385a8,8,0,0,0-.791,1.913h-3.376v4.2h3.376a8,8,0,0,0,.791,1.913l-2.386,2.385,2.97,2.97,2.385-2.386a8.107,8.107,0,0,0,1.913.8v3.37h4.2v-3.37a8.119,8.119,0,0,0,1.914-.8l2.385,2.386,2.969-2.97-2.385-2.385a8.02,8.02,0,0,0,.791-1.913Z" transform="translate(-3235.795 -1758.774)" fill="#033e8c"/>
                            <g id="Groupe_1300" data-name="Groupe 1300" transform="translate(7.433 8.052)">
                                <circle id="Ellipse_199" data-name="Ellipse 199" cx="3.599" cy="3.599" r="3.599" transform="translate(0 0)" fill="#fff"/>
                            </g>
                        </svg>
                        <span>{t('show.settings')}</span>
                    </NavLink>
                </div>
                <div className='ShowAnnonce_left_footer'>
                    <div className='ShowAnnonce_left_footer_item'>
                        <span>{t('show.helpSupport')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="9.875" height="15.741" viewBox="0 0 9.875 15.741">
                            <path id="Tracé_816" data-name="Tracé 816" d="M5.046,0,0,5.042l5.046,5.042" transform="translate(2 2.828)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                        </svg>
                    </div>
                    <div className='ShowAnnonce_left_footer_item' onClick={() => setLegalModal('terms')} style={{cursor: 'pointer'}}>
                        <span>{t('show.terms')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="9.875" height="15.741" viewBox="0 0 9.875 15.741">
                            <path id="Tracé_816" data-name="Tracé 816" d="M5.046,0,0,5.042l5.046,5.042" transform="translate(2 2.828)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                        </svg>
                    </div>
                    <div className='ShowAnnonce_left_footer_item' onClick={() => setLegalModal('legal')} style={{cursor: 'pointer'}}>
                        <span>{t('show.legal')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="9.875" height="15.741" viewBox="0 0 9.875 15.741">
                            <path id="Tracé_816" data-name="Tracé 816" d="M5.046,0,0,5.042l5.046,5.042" transform="translate(2 2.828)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                        </svg>
                    </div>
                    <div className='ShowAnnonce_left_footer_item discon' onClick={handleSignOut}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18.987" height="19.538" viewBox="0 0 18.987 19.538" className='discon_svg'>
                        <g id="Groupe_804" data-name="Groupe 804" transform="translate(1 1)">
                            <path id="Tracé_638" data-name="Tracé 638" d="M2873.175,4200.421a8.494,8.494,0,1,1-10.051.233" transform="translate(-2859.815 -4198.338)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                            <line id="Ligne_408" data-name="Ligne 408" y1="7.713" transform="translate(8.493)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                        </g>
                        </svg>
                        <span>{t('show.logout')}</span>
                    </div>
                </div>
            </div>
            <div className='ShowAnnonce_right'>
                <div className='ShowAnnonce_right_head'>
                    <h1>
                        <svg xmlns="http://www.w3.org/2000/svg" width="23.911" height="18" viewBox="0 0 23.911 18">
                            <path id="bars-progress" d="M4,11H20c5.276-.138,5.272-7.863,0-8H4C-1.276,3.138-1.272,10.863,4,11ZM22,7a2,2,0,0,1-2,2H16V5h4A2,2,0,0,1,22,7Zm-2,6H4c-5.276.138-5.272,7.863,0,8H20C25.276,20.862,25.272,13.137,20,13Zm0,6H10V15H20A2,2,0,0,1,20,19Z" transform="translate(-0.045 -3)" fill="#033e8c"/>
                        </svg>
                        <span> {t('show.statisticsTitle')}</span>
                    </h1>
                    <div className='filter'>
                        <div className="filter_countries btn-group">
                            <span className='mr'>{t('show.statsLast')}</span>
                            <span className="dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="true" aria-expanded="false">
                                {periodLabels[selectedPeriod]}
                            </span>
                            <ul className="dropdown-menu">
                                {periodKeys.filter(key => key !== selectedPeriod).map((key, index) => (
                                    <li key={index} className="dropdown-item" onClick={() => handlePeriodChange(key)}>
                                        {periodLabels[key]}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                <div className='ShowAnnonce_right_inside'>
                    <div className='ShowAnnonce_right_inside_statistique'>
                        <div className='ShowAnnonce_right_inside_statistique_sharing'>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_title'>{t('show.containersShared')}</span>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_number'>{filteredContainers.length}</span>
                        </div>
                        <div className='ShowAnnonce_right_inside_statistique_sharing'>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_title'>{t('show.kilosShared')}</span>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_number'>{filteredKilos.length}</span>
                        </div>
                        <div className='ShowAnnonce_right_inside_statistique_sharing mt-5 conversation'>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_title'>{t('show.conversations')}</span>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_number'>{conversationCount}</span>
                        </div>
                        <div className='ShowAnnonce_right_inside_statistique_sharing mt-5 abonne'>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_title'>{t('show.totalAds')}</span>
                            <span className='ShowAnnonce_right_inside_statistique_sharing_number'>{filteredContainers.length + filteredKilos.length}</span>
                        </div>
                    </div>

                    <div className='statistique_charts'>
                        <div className='statistique_chart_card statistique_chart_card_large'>
                            <h3>{t('show.adsByMonth')}</h3>
                            <div className='statistique_chart_wrapper'>
                                <Bar data={barChartData} options={barChartOptions} />
                            </div>
                        </div>
                        <div className='statistique_chart_card statistique_chart_card_small'>
                            <h3>{t('show.adsDistribution')}</h3>
                            <div className='statistique_chart_wrapper'>
                                {(totalContainers > 0 || totalKilos > 0) ? (
                                    <Doughnut data={doughnutData} options={doughnutOptions} />
                                ) : (
                                    <p style={{textAlign: 'center', color: '#6c7a8a', marginTop: '40px'}}>{t('show.noAds')}</p>
                                )}
                            </div>
                        </div>
                        <div className='statistique_chart_card statistique_chart_card_full'>
                            <h3>{t('show.monthlyActivity')}</h3>
                            <div className='statistique_chart_wrapper'>
                                <Line data={lineChartData} options={lineChartOptions} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <LegalModals show={legalModal} onHide={() => setLegalModal(null)} />
        </>
    )
}

export default ShowStatistique;
