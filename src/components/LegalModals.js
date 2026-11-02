import React from 'react';
import Modal from 'react-bootstrap/Modal';
import { useTranslation } from 'react-i18next';
import '../styles/Footer.scss';

// Modals réutilisables Conditions d'utilisation / Mentions légales.
// show : 'terms' | 'legal' | null
function LegalModals({ show, onHide }) {
  const { t } = useTranslation();

  return (
    <>
      <Modal show={show === 'terms'} onHide={onHide} size="lg" centered scrollable className="FooterLegalModal">
        <Modal.Header closeButton>
          <Modal.Title>{t('footer.terms')}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="FooterLegalModal_body">
          <p className="FooterLegalModal_updated">{t('legal.lastUpdated')}</p>

          <h5>1. {t('legal.terms.acceptTitle')}</h5>
          <p>{t('legal.terms.acceptText')}</p>

          <h5>2. {t('legal.terms.descriptionTitle')}</h5>
          <p>{t('legal.terms.descriptionText')}</p>

          <h5>3. {t('legal.terms.accountTitle')}</h5>
          <p>{t('legal.terms.accountText')}</p>

          <h5>4. {t('legal.terms.adsTitle')}</h5>
          <p>{t('legal.terms.adsText')}</p>

          <h5>5. {t('legal.terms.responsibilityTitle')}</h5>
          <p>{t('legal.terms.responsibilityText')}</p>

          <h5>6. {t('legal.terms.messagingTitle')}</h5>
          <p>{t('legal.terms.messagingText')}</p>

          <h5>7. {t('legal.terms.ipTitle')}</h5>
          <p>{t('legal.terms.ipText')}</p>

          <h5>8. {t('legal.terms.liabilityTitle')}</h5>
          <p>{t('legal.terms.liabilityText')}</p>

          <h5>9. {t('legal.terms.terminationTitle')}</h5>
          <p>{t('legal.terms.terminationText')}</p>

          <h5>10. {t('legal.terms.modificationTitle')}</h5>
          <p>{t('legal.terms.modificationText')}</p>

          <h5>11. {t('legal.terms.lawTitle')}</h5>
          <p>{t('legal.terms.lawText')}</p>

          <h5>12. {t('legal.terms.contactTitle')}</h5>
          <p>{t('legal.terms.contactText')}</p>
        </Modal.Body>
      </Modal>

      <Modal show={show === 'legal'} onHide={onHide} size="lg" centered scrollable className="FooterLegalModal">
        <Modal.Header closeButton>
          <Modal.Title>{t('footer.legal')}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="FooterLegalModal_body">
          <p className="FooterLegalModal_updated">{t('legal.lastUpdated')}</p>

          <h5>1. {t('legal.notice.editorTitle')}</h5>
          <p>{t('legal.notice.editorText')}</p>

          <h5>2. {t('legal.notice.hostingTitle')}</h5>
          <p>{t('legal.notice.hostingText')}</p>

          <h5>3. {t('legal.notice.dataTitle')}</h5>
          <p>{t('legal.notice.dataText')}</p>

          <h5>4. {t('legal.notice.cookiesTitle')}</h5>
          <p>{t('legal.notice.cookiesText')}</p>

          <h5>5. {t('legal.notice.ipTitle')}</h5>
          <p>{t('legal.notice.ipText')}</p>

          <h5>6. {t('legal.notice.liabilityTitle')}</h5>
          <p>{t('legal.notice.liabilityText')}</p>

          <h5>7. {t('legal.notice.linksTitle')}</h5>
          <p>{t('legal.notice.linksText')}</p>

          <h5>8. {t('legal.notice.contactTitle')}</h5>
          <p>{t('legal.notice.contactText')}</p>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default LegalModals;
