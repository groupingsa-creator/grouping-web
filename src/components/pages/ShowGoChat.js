import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import '../../styles/ShowGoChat.scss';
import begin_chat from '../../assets/begin_chat.svg'
import { useNavigate, useLocation } from 'react-router-dom';

function ShowGoChat() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { dataAllAnnounces, returnUrl } = location.state || {};

  // If accessed directly without state, redirect to home
  useEffect(() => {
    if (!dataAllAnnounces) {
      navigate('/', { replace: true });
    }
  }, []);

  const handleClick = () => {
    // Navigate to chat with replace so back button goes to the ad detail page, not showGoChat
    navigate('/chat', {
      state: { dataAllAnnounces },
      replace: true
    });
  };

  if (!dataAllAnnounces) return null;

  return (
    <div className='ShowGoChat'>
        <div className='ShowGoChat_inside'>
            <h1>{t('chat.congratulations')}</h1>
            <span>{t('chat.accountCreated')}</span>
            <img src={begin_chat} alt='icon de succès'/>
            <button onClick={handleClick}>{t('chat.startChat')}</button>
        </div>
    </div>
  );
}

export default ShowGoChat;
