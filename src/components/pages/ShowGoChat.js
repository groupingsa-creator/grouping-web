import React from 'react';
import { useTranslation } from 'react-i18next';
import '../../styles/ShowGoChat.scss';
import begin_chat from '../../assets/begin_chat.svg'
import { useNavigate } from 'react-router-dom';

function ShowGoChat() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const handleClick = ()=> navigate('/chat');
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
