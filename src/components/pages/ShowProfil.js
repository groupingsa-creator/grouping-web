import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../../styles/ShowProfil.scss';
import iconRetour from '../../assets/iconRetour.svg';
import useUserSession from '../useUserSession';
import { firebaseSignOut } from '../firebaseConfig';
import { clearSession, getToken } from '../sessionManager';
import { useTranslation } from 'react-i18next';
import tofProfil from '../../assets/profile.png';
import SEO from '../SEO';
import LegalModals from '../LegalModals';

function ShowProfil({ setGoogleCon }) {
    const { t } = useTranslation();
    const { user, setUser } = useUserSession();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [editingName, setEditingName] = useState(false);
    const [newName, setNewName] = useState('');
    const [loadingPhoto, setLoadingPhoto] = useState(false);
    const [loadingName, setLoadingName] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    // Password change states
    const [editingPassword, setEditingPassword] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [loadingPassword, setLoadingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    // Referral
    const [referralCode, setReferralCode] = useState('');

    // Legal modals
    const [legalModal, setLegalModal] = useState(null);

    // Account deletion
    const [deletingAccount, setDeletingAccount] = useState(false);
    const [deleteEmailConfirm, setDeleteEmailConfirm] = useState('');
    const [deleteReason, setDeleteReason] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [loadingDelete, setLoadingDelete] = useState(false);

    useEffect(() => {
        const token = getToken();
        if (!token) return;
        fetch(`${process.env.REACT_APP_API_URL}/api/user/getreferralcode`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then((res) => res.json())
            .then((data) => {
                if (data && data.status === 0 && data.referralCode) {
                    setReferralCode(data.referralCode);
                }
            })
            .catch(() => {});
    }, []);

    const handleCopyReferral = async () => {
        if (!referralCode) return;
        try {
            await navigator.clipboard.writeText(referralCode);
            showSuccess(t('profil.codeCopied'));
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = referralCode;
            document.body.appendChild(textarea);
            textarea.select();
            try { document.execCommand('copy'); showSuccess(t('profil.codeCopied')); } catch {}
            document.body.removeChild(textarea);
        }
    };

    const goBack = () => {
        navigate(-1);
    };

    const handleSignOut = async () => {
        try {
            await firebaseSignOut();
            setGoogleCon('');
            clearSession();
            setUser(null);
        } catch (error) {
            // Erreur silencieuse
        }
    };

    const handlePhotoClick = () => {
        fileInputRef.current?.click();
    };

    const handlePhotoChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const token = getToken();
        if (!token) return;

        setLoadingPhoto(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/user/changephoto`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            const result = await res.json();
            if (result.status === 0 && result.photo) {
                setUser(prev => ({ ...prev, photoURL: result.photo }));
                showSuccess(t('profil.photoUpdated'));
            }
        } catch {
            showSuccess(t('profil.error'));
        }
        setLoadingPhoto(false);
        e.target.value = '';
    };

    const openNameModal = () => {
        setNewName(user?.name || '');
        setEditingName(true);
    };

    const handleNameSave = async () => {
        if (!newName.trim() || newName.trim() === user?.name) {
            setEditingName(false);
            return;
        }
        const token = getToken();
        if (!token) return;

        setLoadingName(true);
        try {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/user/changename`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newName.trim() })
            });
            const result = await res.json();
            if (result.status === 0) {
                setUser(prev => ({ ...prev, name: newName.trim() }));
                showSuccess(t('profil.nameUpdated'));
            }
        } catch {
            showSuccess(t('profil.error'));
        }
        setLoadingName(false);
        setEditingName(false);
    };

    const openPasswordModal = () => {
        setOldPassword('');
        setNewPassword('');
        setPasswordError('');
        setShowOldPassword(false);
        setShowNewPassword(false);
        setEditingPassword(true);
    };

    const handlePasswordSave = async () => {
        setPasswordError('');
        if (!oldPassword.trim() || !newPassword.trim()) return;
        if (newPassword.trim().length < 6) {
            setPasswordError(t('profil.passwordMinLength'));
            return;
        }
        const token = getToken();
        if (!token) return;

        setLoadingPassword(true);
        try {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/user/changepassword`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ last: oldPassword, newPass: newPassword })
            });
            const result = await res.json();
            if (result.status === 0) {
                setEditingPassword(false);
                showSuccess(t('profil.passwordChanged'));
            } else {
                setPasswordError(result.message || t('profil.wrongOldPassword'));
            }
        } catch {
            setPasswordError(t('profil.error'));
        }
        setLoadingPassword(false);
    };

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const openDeleteModal = () => {
        setDeleteEmailConfirm('');
        setDeleteReason('');
        setDeleteError('');
        setDeletingAccount(true);
    };

    const handleDeleteAccount = async () => {
        setDeleteError('');
        if (!user?.email) return;
        if (deleteEmailConfirm.trim().toLowerCase() !== user.email.toLowerCase()) {
            setDeleteError(t('profil.deleteAccountEmailMismatch'));
            return;
        }
        setLoadingDelete(true);
        const token = getToken();
        try {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/api/user/request-deletion`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    email: user.email,
                    fullname: user.name || '',
                    reason: deleteReason.trim()
                })
            });
            const result = await res.json();
            if (result.status === 0) {
                setDeletingAccount(false);
                showSuccess(t('profil.deleteAccountSuccess'));
                try { await firebaseSignOut(); } catch {}
                setGoogleCon('');
                clearSession();
                setTimeout(() => {
                    setUser(null);
                    navigate('/');
                }, 1500);
            } else {
                setDeleteError(result.message || t('profil.deleteAccountError'));
            }
        } catch {
            setDeleteError(t('profil.deleteAccountError'));
        }
        setLoadingDelete(false);
    };

    return (
        <>
        <SEO titleKey="seo.homeTitle" descriptionKey="seo.homeDescription" path="/profil" noIndex />
        <div className='ShowProfil'>
            <div className='ShowProfil_left'>
                <div className='ShowProfil_left_top'>
                    <div className='ShowProfil_left_top1'>
                        <div className='goBack' onClick={goBack}>
                            <img src={iconRetour} alt='Retour'/>
                        </div>
                    </div>
                    <div className='ShowProfil_left_top2'>
                        <img className="tof_profile" src={(user && user.photoURL && user.photoURL!==null) ? user.photoURL : tofProfil} width="55" height="55" alt="" />
                    </div>
                    <div className='ShowProfil_left_top3'>
                        <span className='ShowProfil_left_top3_name'>{user?.name}</span>
                        <span className='ShowProfil_left_top3_mail'>{user?.email}</span>
                        <span className='ShowProfil_left_top3_location'>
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
                        <span className='ShowProfil_left_top3_follower'>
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
                <div className='ShowProfil_left_content'>
                    <NavLink className='ShowProfil_left_content_item' to='/showAnnonce'>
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
                    <NavLink className='ShowProfil_left_content_item' to='/chat'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="22.298" height="19.261" viewBox="0 0 22.298 19.261">
                            <g id="Groupe_2409" data-name="Groupe 2409" transform="translate(0 0)">
                                <path id="Tracé_893" data-name="Tracé 893" d="M2482.2,1030.8v3.746a2.411,2.411,0,0,0,2.411,2.411h17.477a2.411,2.411,0,0,0,2.411-2.411v-7.5h-6.8a4.462,4.462,0,0,1-8.7,0h-6.8" transform="translate(-2482.204 -1017.698)" fill="#033e8c"/>
                                <path id="Tracé_894" data-name="Tracé 894" d="M2491.755,1022.863a3.825,3.825,0,0,0,3.729-2.979h5.823l-3.04-7.651h-13.022l-3.041,7.651h5.823A3.826,3.826,0,0,0,2491.755,1022.863Z" transform="translate(-2480.606 -1012.232)" fill="#033e8c"/>
                            </g>
                        </svg>
                        <span>{t('show.inbox')}</span>
                    </NavLink>
                    <NavLink className='ShowProfil_left_content_item' to='/showStatistique'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="23.911" height="18" viewBox="0 0 23.911 18">
                            <path id="bars-progress" d="M4,11H20c5.276-.138,5.272-7.863,0-8H4C-1.276,3.138-1.272,10.863,4,11ZM22,7a2,2,0,0,1-2,2H16V5h4A2,2,0,0,1,22,7Zm-2,6H4c-5.276.138-5.272,7.863,0,8H20C25.276,20.862,25.272,13.137,20,13Zm0,6H10V15H20A2,2,0,0,1,20,19Z" transform="translate(-0.045 -3)" fill="#033e8c"/>
                        </svg>
                        <span>{t('show.statistics')}</span>
                    </NavLink>
                    <NavLink className='ShowProfil_left_content_item' to='/showPayment'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="20" viewBox="0 0 24 20">
                            <path id="wallet" d="M21,6H5A3.012,3.012,0,0,1,2.765,5,3,3,0,0,1,5,4H23a1,1,0,0,0,0-2H5A5,5,0,0,0,0,7V17a5,5,0,0,0,5,5H21a3,3,0,0,0,3-3V9A3,3,0,0,0,21,6Zm-1,9a1,1,0,0,1,0-2A1,1,0,0,1,20,15Z" transform="translate(0 -2)" fill="#033e8c"/>
                        </svg>
                        <span>{t('show.payment')}</span>
                    </NavLink>
                    <NavLink className='ShowProfil_left_content_item' to='/profil'>
                        <svg id="Groupe_1714" data-name="Groupe 1714" xmlns="http://www.w3.org/2000/svg" width="22.298" height="22.298" viewBox="0 0 22.298 22.298">
                            <path id="Tracé_891" data-name="Tracé 891" d="M3258.093,1772.023v-4.2h-3.375a8.016,8.016,0,0,0-.791-1.913l2.385-2.385-2.969-2.97-2.385,2.386a8.12,8.12,0,0,0-1.914-.8v-3.369h-4.2v3.369a8.108,8.108,0,0,0-1.913.8l-2.385-2.386-2.97,2.97,2.386,2.385a8,8,0,0,0-.791,1.913h-3.376v4.2h3.376a8,8,0,0,0,.791,1.913l-2.386,2.385,2.97,2.97,2.385-2.386a8.107,8.107,0,0,0,1.913.8v3.37h4.2v-3.37a8.119,8.119,0,0,0,1.914-.8l2.385,2.386,2.969-2.97-2.385-2.385a8.02,8.02,0,0,0,.791-1.913Z" transform="translate(-3235.795 -1758.774)" fill="#033e8c"/>
                            <g id="Groupe_1300" data-name="Groupe 1300" transform="translate(7.433 8.052)">
                                <circle id="Ellipse_199" data-name="Ellipse 199" cx="3.599" cy="3.599" r="3.599" transform="translate(0 0)" fill="#fff"/>
                            </g>
                        </svg>
                        <span>{t('show.settings')}</span>
                    </NavLink>
                </div>
                <div className='ShowProfil_left_footer'>
                    <div className='ShowProfil_left_footer_item'>
                        <span>{t('show.helpSupport')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="9.875" height="15.741" viewBox="0 0 9.875 15.741">
                            <path id="Tracé_816" data-name="Tracé 816" d="M5.046,0,0,5.042l5.046,5.042" transform="translate(2 2.828)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                        </svg>
                    </div>
                    <div className='ShowProfil_left_footer_item' onClick={() => setLegalModal('terms')} style={{cursor: 'pointer'}}>
                        <span>{t('show.terms')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="9.875" height="15.741" viewBox="0 0 9.875 15.741">
                            <path id="Tracé_816" data-name="Tracé 816" d="M5.046,0,0,5.042l5.046,5.042" transform="translate(2 2.828)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                        </svg>
                    </div>
                    <div className='ShowProfil_left_footer_item' onClick={() => setLegalModal('legal')} style={{cursor: 'pointer'}}>
                        <span>{t('show.legal')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="9.875" height="15.741" viewBox="0 0 9.875 15.741">
                            <path id="Tracé_816" data-name="Tracé 816" d="M5.046,0,0,5.042l5.046,5.042" transform="translate(2 2.828)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>
                        </svg>
                    </div>
                    <div className='ShowProfil_left_footer_item discon' onClick={handleSignOut}>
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
            <div className='ShowProfil_right'>
                <h1>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#033e8c">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                    </svg>
                    <span> {t('profil.title')}</span>
                </h1>
                {successMsg && <div className='ShowProfil_right_success'>{successMsg}</div>}
                <div className='ShowProfil_right_profile'>
                    <div className='ShowProfil_right_profile_photo'>
                        <div className='ShowProfil_right_profile_photo_container'>
                            <img
                                src={(user && user.photoURL && user.photoURL !== null) ? user.photoURL : tofProfil}
                                onError={(e) => { e.target.src = tofProfil; }}
                                alt="profile"
                            />
                            {loadingPhoto && <div className='ShowProfil_right_profile_photo_loading'></div>}
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            hidden
                            accept="image/png,image/jpeg,image/jpg"
                            onChange={handlePhotoChange}
                        />
                        <button className='ShowProfil_right_profile_photo_btn' onClick={handlePhotoClick} disabled={loadingPhoto}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                                <circle cx="12" cy="13" r="4"/>
                            </svg>
                            <span>{user?.photoURL ? t('profil.editPhoto') : t('profil.addPhoto')}</span>
                        </button>
                    </div>
                    <div className='ShowProfil_right_profile_info'>
                        <div className='ShowProfil_right_profile_info_item'>
                            <label>{t('profil.name')}</label>
                            <div className='ShowProfil_right_profile_info_item_value'>
                                <span>{user?.name || ''}</span>
                                <button className='edit-btn' onClick={openNameModal}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div className='ShowProfil_right_profile_info_item'>
                            <label>{t('profil.email')}</label>
                            <div className='ShowProfil_right_profile_info_item_value'>
                                <span>{user?.email || ''}</span>
                            </div>
                        </div>
                        <div className='ShowProfil_right_profile_info_item'>
                            <label>{t('profil.city')}</label>
                            <div className='ShowProfil_right_profile_info_item_value'>
                                <span>{user?.city || ''}</span>
                            </div>
                        </div>
                        <div className='ShowProfil_right_profile_info_item'>
                            <label>{t('profil.password')}</label>
                            <div className='ShowProfil_right_profile_info_item_value'>
                                <span>••••••••</span>
                                <button className='edit-btn' onClick={openPasswordModal}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <p className='ShowProfil_right_profile_info_googleInfo'>
                            {t('profil.googleInfo')}
                        </p>
                    </div>
                </div>

                {referralCode && (
                    <div className='ShowProfil_right_referral'>
                        <div className='ShowProfil_right_referral_header'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#033E8C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                <circle cx="9" cy="7" r="4"/>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                            </svg>
                            <div>
                                <h2>{t('profil.referralTitle')}</h2>
                                <p>{t('profil.referralDescription')}</p>
                            </div>
                        </div>
                        <div className='ShowProfil_right_referral_code'>
                            <span className='ShowProfil_right_referral_code_value'>{referralCode}</span>
                            <button type='button' className='ShowProfil_right_referral_code_copy' onClick={handleCopyReferral}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                </svg>
                                <span>{t('profil.copyCode')}</span>
                            </button>
                        </div>
                    </div>
                )}

                <div className='ShowProfil_right_danger'>
                    <button type='button' className='ShowProfil_right_danger_btn' onClick={openDeleteModal}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                            <path d="M10 11v6"/>
                            <path d="M14 11v6"/>
                            <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
                        </svg>
                        <span>{t('profil.deleteAccount')}</span>
                    </button>
                </div>
            </div>

            {editingName && (
                <div className='ShowProfil_modal_overlay' onClick={() => setEditingName(false)}>
                    <div className='ShowProfil_modal' onClick={(e) => e.stopPropagation()}>
                        <h3>{t('profil.editName')}</h3>
                        <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder={t('profil.newName')}
                            autoFocus
                        />
                        <div className='ShowProfil_modal_actions'>
                            <button className='ShowProfil_modal_cancel' onClick={() => setEditingName(false)}>
                                {t('profil.cancel')}
                            </button>
                            <button className='ShowProfil_modal_save' onClick={handleNameSave} disabled={loadingName}>
                                {loadingName ? t('common.loading') : t('profil.save')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingPassword && (
                <div className='ShowProfil_modal_overlay' onClick={() => setEditingPassword(false)}>
                    <div className='ShowProfil_modal' onClick={(e) => e.stopPropagation()}>
                        <h3>{t('profil.changePassword')}</h3>
                        {passwordError && <div className='ShowProfil_modal_error'>{passwordError}</div>}
                        <div className='ShowProfil_modal_field'>
                            <label>{t('profil.oldPassword')}</label>
                            <div className='ShowProfil_modal_field_input'>
                                <input
                                    type={showOldPassword ? 'text' : 'password'}
                                    value={oldPassword}
                                    onChange={(e) => setOldPassword(e.target.value)}
                                    placeholder={t('profil.oldPassword')}
                                />
                                <button type="button" className='ShowProfil_modal_field_toggle' onClick={() => setShowOldPassword(!showOldPassword)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        {showOldPassword ? (
                                            <>
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                <circle cx="12" cy="12" r="3"/>
                                            </>
                                        ) : (
                                            <>
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                                                <line x1="1" y1="1" x2="23" y2="23"/>
                                            </>
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div className='ShowProfil_modal_field'>
                            <label>{t('profil.newPassword')}</label>
                            <div className='ShowProfil_modal_field_input'>
                                <input
                                    type={showNewPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder={t('profil.newPassword')}
                                />
                                <button type="button" className='ShowProfil_modal_field_toggle' onClick={() => setShowNewPassword(!showNewPassword)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        {showNewPassword ? (
                                            <>
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                <circle cx="12" cy="12" r="3"/>
                                            </>
                                        ) : (
                                            <>
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                                                <line x1="1" y1="1" x2="23" y2="23"/>
                                            </>
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div className='ShowProfil_modal_actions'>
                            <button className='ShowProfil_modal_cancel' onClick={() => setEditingPassword(false)}>
                                {t('profil.cancel')}
                            </button>
                            <button className='ShowProfil_modal_save' onClick={handlePasswordSave} disabled={loadingPassword || !oldPassword.trim() || !newPassword.trim()}>
                                {loadingPassword ? t('common.loading') : t('profil.modify')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deletingAccount && (
                <div className='ShowProfil_modal_overlay' onClick={() => !loadingDelete && setDeletingAccount(false)}>
                    <div className='ShowProfil_modal ShowProfil_modal--danger' onClick={(e) => e.stopPropagation()}>
                        <h3>{t('profil.deleteAccountTitle')}</h3>
                        <p className='ShowProfil_modal_warning'>{t('profil.deleteAccountWarning')}</p>
                        {deleteError && <div className='ShowProfil_modal_error'>{deleteError}</div>}
                        <div className='ShowProfil_modal_field'>
                            <label>{t('profil.deleteAccountConfirmEmail')}</label>
                            <div className='ShowProfil_modal_field_input'>
                                <input
                                    type='email'
                                    value={deleteEmailConfirm}
                                    onChange={(e) => setDeleteEmailConfirm(e.target.value)}
                                    placeholder={user?.email || ''}
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div className='ShowProfil_modal_field'>
                            <label>{t('profil.deleteAccountReason')}</label>
                            <div className='ShowProfil_modal_field_input'>
                                <input
                                    type='text'
                                    value={deleteReason}
                                    onChange={(e) => setDeleteReason(e.target.value)}
                                    maxLength={200}
                                />
                            </div>
                        </div>
                        <div className='ShowProfil_modal_actions'>
                            <button className='ShowProfil_modal_cancel' onClick={() => setDeletingAccount(false)} disabled={loadingDelete}>
                                {t('profil.cancel')}
                            </button>
                            <button className='ShowProfil_modal_save ShowProfil_modal_save--danger' onClick={handleDeleteAccount} disabled={loadingDelete || !deleteEmailConfirm.trim()}>
                                {loadingDelete ? t('common.loading') : t('profil.deleteAccountConfirm')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        <LegalModals show={legalModal} onHide={() => setLegalModal(null)} />
        </>
    );
}

export default ShowProfil;
