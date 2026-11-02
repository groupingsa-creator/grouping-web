import React, { useState, useEffect, useRef } from 'react';
import FloatingLabel from 'react-bootstrap/FloatingLabel';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import '../styles/SectionConnexion.scss';
import envelope from '../assets/envelope.svg';
import eye2 from '../assets/eye2.svg';
import { useTranslation } from 'react-i18next';

function GroupingForgotPassword({ handleClick }) {
  const [step, setStep] = useState(1); // 1 : email, 2 : code + nouveau mot de passe
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showError, setShowError] = useState('');
  const { t } = useTranslation();
  const redirectTimer = useRef(null);

  useEffect(() => () => {
    if (redirectTimer.current) clearTimeout(redirectTimer.current);
  }, []);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,}$/;

  const handleInputChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setShowError('');
    setSuccessMessage('');

    if (value && !emailRegex.test(value)) {
      setError(t('auth.invalidEmail'));
    } else {
      setError('');
    }
  };

  // Étape 1 : envoi du code par e-mail
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      setError(t('auth.emailRequired'));
      return;
    }
    if (!emailRegex.test(email)) {
      setError(t('auth.invalidEmailAddress'));
      return;
    }

    setIsSubmitting(true);
    setShowError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/user/gotoemail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();
      if (result.status === 0) {
        setSuccessMessage(t('auth.resetEmailSent'));
        setError('');
        setStep(2);
      } else {
        setShowError(t('auth.emailNotFound'));
      }
    } catch (err) {
      setShowError(t('auth.connectionError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Renvoi du code depuis l'étape 2, sans quitter le formulaire
  const handleResend = async () => {
    if (isSubmitting) return;
    if (!email || !emailRegex.test(email)) {
      setStep(1);
      return;
    }
    setIsSubmitting(true);
    setShowError('');
    setSuccessMessage('');
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/user/gotoemail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (result.status === 0) {
        setSuccessMessage(t('auth.resetEmailSent'));
      } else {
        setShowError(t('auth.emailNotFound'));
      }
    } catch (err) {
      setShowError(t('auth.connectionError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Étape 2 : vérification du code et réinitialisation du mot de passe
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setShowError('');
    setSuccessMessage('');

    if (!code.trim()) {
      setShowError(t('auth.resetCodeRequired'));
      return;
    }
    if (!passwordRegex.test(password)) {
      setShowError(password.length < 8 ? t('auth.passwordMinChars') : t('auth.passwordComplexity'));
      return;
    }
    if (password !== confirmPassword) {
      setShowError(t('auth.passwordsDontMatch'));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/user/resetpassword`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code: code.trim(), password }),
      });

      const result = await response.json();
      if (result.status === 0) {
        setSuccessMessage(t('auth.resetSuccess'));
        setCode('');
        setPassword('');
        setConfirmPassword('');
        redirectTimer.current = setTimeout(() => handleClick(), 2500);
      } else {
        setShowError(result.message || t('auth.codeInvalidOrExpired'));
      }
    } catch (err) {
      setShowError(t('auth.connectionError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='GroupingConnexion'>
      {showError !== '' &&
        <div className='GroupingConnexionErrors'>
          {showError}
        </div>
      }
      {successMessage !== '' &&
        <div className='resetSuccess'>
          {successMessage}
        </div>
      }
      <h4>
        <span>{step === 1 ? t('auth.forgotPasswordSubtitle') : t('auth.resetStepSubtitle')}</span>
      </h4>
      {step === 1 ? (
        <div>
          <Form className='modal-body-form' onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="forgotEmail">
              <FloatingLabel controlId="floatingForgotEmail" label={t('auth.email')} className="mb-3">
                <span className='form-floating-blueMagic'></span>
                <Form.Control
                  type="email"
                  placeholder={t('auth.email')}
                  value={email}
                  onChange={handleInputChange}
                  isInvalid={!!error}
                />
                <img src={envelope} alt='envelope' />
                <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>
            <Button type="submit" disabled={isSubmitting}>
              {!isSubmitting ? <span>{t('auth.sendResetLink')}</span> : <span className="spinner-border text-light" role="status"></span>}
            </Button>
          </Form>
        </div>
      ) : (
        <div>
          <Form className='modal-body-form' onSubmit={handleResetSubmit}>
            <Form.Group className="mb-3" controlId="resetCode">
              <FloatingLabel controlId="floatingResetCode" label={t('auth.resetCodeLabel')} className="mb-3">
                <span className='form-floating-blueMagic'></span>
                <Form.Control
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder={t('auth.resetCodeLabel')}
                  value={code}
                  onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setShowError(''); }}
                />
              </FloatingLabel>
            </Form.Group>
            <Form.Group className="mb-3" controlId="resetPassword">
              <FloatingLabel controlId="floatingResetPassword" label={t('auth.newPassword')} className="mb-3">
                <span className='form-floating-blueMagic'></span>
                <Form.Control
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('auth.newPassword')}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setShowError(''); }}
                />
                <img src={eye2} alt='eye2' onClick={() => setShowPassword(!showPassword)} style={{cursor: 'pointer'}} />
              </FloatingLabel>
            </Form.Group>
            <Form.Group className="mb-3" controlId="resetConfirmPassword">
              <FloatingLabel controlId="floatingResetConfirmPassword" label={t('auth.confirmPassword')} className="mb-3">
                <span className='form-floating-blueMagic'></span>
                <Form.Control
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('auth.confirmPassword')}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setShowError(''); }}
                />
                <img src={eye2} alt='eye2' onClick={() => setShowPassword(!showPassword)} style={{cursor: 'pointer'}} />
              </FloatingLabel>
            </Form.Group>
            <Button type="submit" disabled={isSubmitting}>
              {!isSubmitting ? <span>{t('auth.resetBtn')}</span> : <span className="spinner-border text-light" role="status"></span>}
            </Button>
          </Form>
          <div className='queryConnexion'>
            <span className='queryConnexion2' onClick={handleResend}>{t('auth.resendCode')}</span>
          </div>
        </div>
      )}
      <div className='queryConnexion'>
        <span className='queryConnexion2' onClick={handleClick}>{t('auth.backToLogin')}</span>
      </div>
    </div>
  );
}

export default GroupingForgotPassword;
