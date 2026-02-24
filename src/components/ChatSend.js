import React from 'react';
import { useTranslation } from 'react-i18next';

function ChatSend({ msg, date_msg, status, url, type, onImageClick }) {
  const { t } = useTranslation();
  const isMedia = type === 'image' || type === 'audio' || type === 'document';

  const renderStatusIcon = () => {
    switch (status) {
      case 'pending':
        return (
          <svg className="msg-status-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffffaa" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        );
      case 'sent':
        return (
          <svg className="msg-status-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffffcc" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        );
      case 'read':
        return (
          <svg className="msg-status-icon" width="18" height="14" viewBox="0 0 28 24" fill="none" stroke="#57e216" strokeWidth="2.5">
            <polyline points="1 13 6 18 16 6"/>
            <polyline points="7 13 12 18 22 6"/>
          </svg>
        );
      default:
        return null;
    }
  };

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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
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
    <div className='Chat_right_content_inside_item Chat_right_content_inside_item_send'>
      <div className={`Chat_right_content_inside_item_send_chat ${isMedia ? 'media-bubble' : ''}`}>
        {renderContent()}
        <div className='Chat_right_content_inside_item_date'>
          <span>{t('chat.timeAgo', { time: date_msg })}</span>
          {renderStatusIcon()}
        </div>
      </div>
    </div>
  );
}

export default ChatSend;
