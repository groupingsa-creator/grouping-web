import React from 'react';
import { useTranslation } from 'react-i18next';
import SEO from '../SEO';

function Contact() {
  const { t } = useTranslation();
  return (
    <div>
      <SEO
        titleKey="seo.contactTitle"
        descriptionKey="seo.contactDescription"
        path="/contact"
      />
      <h1>{t('contact.title')}</h1>
      <p>{t('contact.description')}</p>
    </div>
  );
}

export default Contact;
