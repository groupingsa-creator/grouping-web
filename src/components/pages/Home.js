import React from 'react';
import SectionHeader from '../SectionHeader';
import AnnonceConteneur from '../AnnonceConteneur';
import DepartImminent from '../DepartImminent';
import SectionDownloadApp from '../SectionDownloadApp';
import SectionNewsLetter from '../SectionNewsLetter';
import SEO from '../SEO';

function Home({ data, error, isLoaded, setGoogleCon,  googleCon}) {
  return (
    <>
      <SEO
        titleKey="seo.homeTitle"
        descriptionKey="seo.homeDescription"
        path="/"
      />
      <SectionHeader data={data} error={error} isLoaded={isLoaded} />
      <AnnonceConteneur data={data} error={error} isLoaded={isLoaded} />
      <DepartImminent data={data} error={error} isLoaded={isLoaded}/>
      <SectionDownloadApp />
      <SectionNewsLetter />
    </>
  );
}

export default Home;
