import React from 'react';
import { useTranslation } from 'react-i18next';
import SEO from '../SEO';

function About() {
  const { t } = useTranslation();
  return (
    <div>
      <SEO
        titleKey="seo.aboutTitle"
        descriptionKey="seo.aboutDescription"
        path="/about"
      />
      <h1>{t('about.title')}</h1>
      <p>{t('about.description')}</p>
    </div>
  );
}

export default About;
