import React from 'react';
import { useTranslation } from 'react-i18next';

function ChatReceive({ msg, date_msg, url, type, onImageClick }) {
  const { t } = useTranslation();
  const isMedia = type === 'image' || type === 'audio' || type === 'document';

  const renderContent = () => {
    if (type === 'image' && url) {
      return (
        <div className='msg-media'>
          <img className='msg-image' src={url} alt='image' onClick={() => onImageClick && onImageClick(url)}/>
        </div>
      );
    }
    if (type === 'audio' && url) {
      return (
        <div className='msg-media msg-audio'>
          <audio controls>
            <source src={url} type="audio/webm"/>
            <source src={url} type="audio/mpeg"/>
          </audio>
        </div>
      );
    }
    if (type === 'document' && url) {
      return (
        <div className='msg-media msg-document'>
          <a href={url} target='_blank' rel='noopener noreferrer'>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#033E8C" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <span>{t('chat.documentPdf')}</span>
          </a>
        </div>
      );
    }
    return (
      <div className='Chat_right_content_inside_item_message'>
        <span>{msg}</span>
      </div>
    );
  };

  return (
    <div className='Chat_right_content_inside_item Chat_right_content_inside_item_receive'>
      <div className={`Chat_right_content_inside_item_receive_chat ${isMedia ? 'media-bubble' : ''}`}>
        {renderContent()}
        <div className='Chat_right_content_inside_item_date'>
          <span>{t('chat.timeAgo', { time: date_msg })}</span>
        </div>
      </div>
    </div>
  );
}

export default ChatReceive;
