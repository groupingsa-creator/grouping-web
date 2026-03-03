import React, { useState } from 'react';
import '../styles/SectionNewsLetter.scss';
import { useTranslation } from 'react-i18next';

function SectionNewsLetter() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setStatus('error');
      setMessage(t('newsletter.invalidEmail'));
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/newsletter/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.status === 0) {
        setStatus('success');
        setMessage(t('newsletter.success'));
        setEmail('');
      } else if (data.status === 3) {
        setStatus('success');
        setMessage(t('newsletter.alreadySubscribed'));
      } else {
        setStatus('error');
        setMessage(t('newsletter.error'));
      }
    } catch {
      setStatus('error');
      setMessage(t('newsletter.error'));
    }
  };

  return (
    <div className='SectionNewsLetter'>
        <div className='SectionNewsLetter_inside'>
            <div className='SectionNewsLetter_inside1'>
                <span>{t('newsletter.dontMissAnything')}</span>
            </div>
            <div className='SectionNewsLetter_inside2'>
                <span>{t('newsletter.subscribe')}</span>
            </div>
            <div className='SectionNewsLetter_inside3'>
                <form onSubmit={handleSubmit}>
                    <input
                      type="email"
                      className="form-control"
                      placeholder={t('newsletter.yourEmail')}
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (status !== 'idle') setStatus('idle'); }}
                    />
                    <button type='submit' className='btn' disabled={status === 'loading'}>
                      {status === 'loading' ? <span className="spinner-border spinner-border-sm" role="status"></span> : t('newsletter.subscribeBtn')}
                    </button>
                </form>
                {message && (
                  <div className={`SectionNewsLetter_inside3_msg ${status === 'success' ? 'SectionNewsLetter_inside3_msg--success' : 'SectionNewsLetter_inside3_msg--error'}`}>
                    {message}
                  </div>
                )}
            </div>
        </div>
    </div>
  )
}

export default SectionNewsLetter
