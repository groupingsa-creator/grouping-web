import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SectionHeader.scss";
import plane from "../assets/plane.svg";
import container from "../assets/container.svg";
import SimpleDatePicker from "./SimpleDatePicker";
import SelectDepart from "./SelectDepart2";
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import ButtonSubmit from "./ButtonSubmit";
import SectionRecherche from "./SectionRecherche";
import SectionRecherche1 from "./SectionRecherche1";
import { useTranslation } from 'react-i18next';
import Modal from 'react-bootstrap/Modal';
import logoGrouping from "../assets/logoGrouping.png";
import { getToken } from './sessionManager';
import useUserSession from './useUserSession';
import SectionConnexion from './SectionConnexion';

function SectionHeader({ data, error, isLoaded}) {

  const navigate = useNavigate();
  const { user } = useUserSession();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingSearch, setPendingSearch] = useState(false);
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'en' ? enUS : fr;

  // Etats des pays et des villes
  const [pays, setPays] = useState([]);
  const [villes, setVilles] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Etats locaux pour suivre les sélections
  const [selectedVille1, setSelectedVille1] = useState(null);
  const [selectedVille2, setSelectedVille2] = useState(null);
  const [selectedDate1, setSelectedDate1] = useState(null); // Date container à gérer dans SimpleDatePicker
  const [selectedDate2, setSelectedDate2] = useState(null); // Date container à gérer dans SimpleDatePicker
  const [selectedTransport, setSelectedTransport] = useState('conteneurs');
  const [isSubmit1, setIsSubmit1] = useState(false);


  // state pour le modal de recherche infructueuse conteneur
  const [showNoResultModal, setShowNoResultModal] = useState(false);

  // state permettant d'afficher le popup de recherche de mois de départ
  const [modalShow, setModalShow] = useState(false);
  // state permettant d'afficher le popup de recherche de mois d'arrivée
  const [modalShow1, setModalShow1] = useState(false);
  // comportement lorsqu'on affiche/ferme le popup de recherche  de ville de départ
  const handleModalShow = () => {
    setSelectedVille2(null)
    setModalShow(true)
  };
  const handleModalHide = () => {
    setModalShow(false)
  };
  // comportement lorsqu'on affiche/ferme le popup de recherche  de ville d'arrivée
  const handleModalShow1 = () => {
    setModalShow1(true)
  };
  const handleModalHide1 = () => {
    setModalShow1(false)
  };
  //comportement lorsqu'on choisit le mois de recherche de container
  const handleDateChange1 = (newDate) => {
    setSelectedDate1(newDate);
  };
  //comportement lorsqu'on choisit le mois de recherche de kilo
  const handleDateChange2 = (newDate) => {
    setSelectedDate2(newDate);
  };
  // désactivation du bouton de validation 
  useEffect(() => {
    /* console.log(selectedVille1, selectedVille2)
    console.log(format(new Date(selectedDate1), 'MM/yyyy', { locale: fr })) */
    if (selectedVille1 && selectedVille2 && selectedDate1) {
      setIsSubmit1(true);
    }
  }, [selectedDate1, selectedVille1, selectedVille2]); 

  /* const handleSelect1 = (selectedId) => {
    setSelectedVille1(selectedId);
    setSelectedVille2((prevSelected) =>
      prevSelected === selectedId ? null : prevSelected
    );
  };

  const handleSelect2 = (selectedId) => {
    setSelectedVille2(selectedId);
    setSelectedVille1((prevSelected) =>
      prevSelected === selectedId ? null : prevSelected
    );
  }; */
  const handleReset = ()=>{
    setSelectedVille1(null)
    setSelectedVille2(null)
    setIsSubmit1(false);
  }

  useEffect(() => {
    // Fetch countries
    fetch(`${process.env.REACT_APP_API_URL}/api/Country/getcountries`)
        .then(response => response.json())
        .then(data => {
            setPays(data.countries);
            setDataLoaded(prev => ({ ...prev, pays: true }));
        })
        .catch(error => {});

    // Fetch cities
    fetch(`${process.env.REACT_APP_API_URL}/api/City/getcities`)
        .then(response => response.json())
        .then(data => {
            setVilles(data.cities);
            setDataLoaded(prev => ({ ...prev, villes: true }));
        })
        .catch(error => {});
  }, []);
  

  const handleSubmit1 = (e) => {
    e.preventDefault();
    // La recherche est ouverte à tous, y compris aux visiteurs non connectés
    // Valider les villes
    if (!selectedVille1 || !selectedVille2 || !selectedDate1) {
      setIsSubmit1(false)
      alert(t('header.fillAllFields'));
      return;
    }
    const date1 = format(new Date(selectedDate1), 'MM/yyyy', { locale: fr })

    // Envoyer les données du formulaire
    const formData = {
      type:'recherche',
      selectTransport: selectedTransport, // Récupération de la valeur de l'input hidden
      selectedDate1,
      villeDepart: selectedVille1.ville,
      villeArrivee: selectedVille2.ville,
      // Pour les conteneurs, on transmet les pays au lieu des villes
      isCountrySearch: selectedTransport === 'conteneurs',
    };

    // Vérifier s'il y a des résultats avant de naviguer
    const searchMonth = (new Date(selectedDate1).getMonth() + 1).toString();
    const searchYear = new Date(selectedDate1).getFullYear().toString();

    if (selectedTransport === 'conteneurs' && data?.containers) {
      const filteredContainers = data.containers.filter((item) => {
        return (
          item.startCity2?.country === selectedVille1.ville &&
          item.endCity2?.country === selectedVille2.ville &&
          format(new Date(item.dateOfDeparture), 'MM/yyyy', { locale: fr }) === format(new Date(selectedDate1), 'MM/yyyy', { locale: fr })
        );
      });

      if (filteredContainers.length === 0) {
        const token = getToken();
        const searchBody = {
          startCity: selectedVille1.ville,
          endCity: selectedVille2.ville,
          month: searchMonth,
          year: searchYear,
          status: 'container',
        };
        // Les recherches infructueuses sont enregistrées même sans connexion
        fetch(`${process.env.REACT_APP_API_URL}/api/search/${token ? 'addsearch' : 'addsearchpublic'}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(searchBody),
        }).catch(() => {});
        setShowNoResultModal(true);
        return;
      }
    }

    if (selectedTransport === 'Kilos' && data?.kilos) {
      const filteredKilos = data.kilos.filter((item) => {
        return (
          item.startCity2?.name === selectedVille1.ville &&
          item.endCity2?.name === selectedVille2.ville &&
          format(new Date(item.dateOfDeparture), 'MM/yyyy', { locale: fr }) === format(new Date(selectedDate1), 'MM/yyyy', { locale: fr })
        );
      });

      if (filteredKilos.length === 0) {
        const token = getToken();
        const searchBody = {
          startCity: selectedVille1.ville,
          endCity: selectedVille2.ville,
          month: searchMonth,
          year: searchYear,
          status: 'kilo',
        };
        // Les recherches infructueuses sont enregistrées même sans connexion
        fetch(`${process.env.REACT_APP_API_URL}/api/search/${token ? 'addsearch' : 'addsearchpublic'}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(searchBody),
        }).catch(() => {});
        setShowNoResultModal(true);
        return;
      }
    }

    // Navigation après la soumission vers le composant ShowService
    navigate('/service', { state: { formData } });
  };

  // Relancer la recherche automatiquement après connexion
  useEffect(() => {
    if (user && pendingSearch) {
      setPendingSearch(false);
      setShowLoginModal(false);
      // Laisser le modal se fermer avant de lancer la recherche
      setTimeout(() => {
        handleSubmit1({ preventDefault: () => {} });
      }, 2000);
    }
  }, [user, pendingSearch]);

  // Annuler la recherche en attente si le modal est fermé sans connexion
  useEffect(() => {
    if (!showLoginModal && !user && pendingSearch) {
      setPendingSearch(false);
    }
  }, [showLoginModal]);

  return (
    <>
      <div className="subHeader">
        <div className="subHeader_left">
          <h1>
            <span>{t('header.welcome')}</span>
            <br />
            {t('header.onGrouping')}
          </h1>
          <p>
            {t('header.subtitle')}{" "}
            <span>{t('header.kilosBaggage')}</span> {t('header.and')}{" "}
            <span>{t('header.containerSpaces')}</span> {t('header.worldwide')}
          </p>
        </div>
        <div className="subHeader_right">
          <div className="subHeader_right_inside">
            <ul className="nav nav-tabs" id="myTab" role="tablist">
              <li key="1" className="nav-item nav-item-left" role="presentation">
                <button
                  className="nav-link active"
                  id="home-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#home-tab-pane"
                  type="button"
                  role="tab"
                  aria-controls="home-tab-pane"
                  aria-selected="true"
                  onClick={
                    () => {
                      setSelectedTransport('conteneurs'); // Mise à jour de l'état
                      handleReset();
                    }
                  }
                >
                  <img src={container} alt="icone de conteneur" />
                  <span>{t('header.container')}</span>
                </button>
              </li>
              <li key="2" className="nav-item nav-item-right" role="presentation">
                <button
                  className="nav-link"
                  id="profile-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#profile-tab-pane"
                  type="button"
                  role="tab"
                  aria-controls="profile-tab-pane"
                  aria-selected="false"
                  onClick={
                    () => {
                      setSelectedTransport('Kilos'); // Mise à jour de l'état
                      handleReset();
                    }
                  }
                >
                  <img src={plane} alt="icone de l'avion" />
                  <span>{t('header.kilosBaggageTab')}</span>
                </button>
              </li>
            </ul>
            <div className="tab-content" id="myTabContent">
              <div
                className="tab-pane fade show active"
                id="home-tab-pane"
                role="tabpanel"
                aria-labelledby="home-tab"
              >
                <form onSubmit={handleSubmit1}>
                  <input type="hidden" value={selectedTransport} name="selectTransport"/>
                  <SimpleDatePicker handleDateChange={handleDateChange1} date={selectedDate1}/>
                  <div className="form-floating">
                    <select
                      className="form-select"
                      id="floatingSelect"
                      aria-label="Floating label select example"
                      onClick={handleModalShow}
                      defaultValue={selectedVille1 ? selectedVille1.ville : ""}
                    >
                      {selectedVille1 ? (
                          <option key={selectedVille1.id} value={selectedVille1.ville}>
                            {selectedVille1.ville}
                          </option>
                        ) :
                        <option value="">{t('header.selectDepartureCountry')}</option>
                      }
                    </select>
                    <label htmlFor="floatingSelect">{t('header.departureCountry')}</label>
                  </div>
                  {selectedVille1 &&
                  <div className="form-floating">
                    <select
                      className="form-select"
                      id="floatingSelect"
                      aria-label="Floating label select example"
                      onClick={handleModalShow1}
                      defaultValue={selectedVille2 ? selectedVille2.ville : ""}
                    >
                      {selectedVille2 ? (
                          <option key={selectedVille2.id} value={selectedVille2.ville}>
                            {selectedVille2.ville}
                          </option>
                        ) :
                        <option value="">{t('header.selectArrivalCountry')}</option>
                      }
                    </select>
                    <label htmlFor="floatingSelect">{t('header.arrivalCountry')}</label>
                  </div>

                  }
                  <ButtonSubmit classN='btn submitSearchContainer' disabled={!isSubmit1}/>
                </form>
              </div>
              <div
                className="tab-pane fade"
                id="profile-tab-pane"
                role="tabpanel"
                aria-labelledby="profile-tab"
              >
                <form onSubmit={handleSubmit1}>
                  <input type="hidden" value={selectedTransport} name="selectTransport"/>
                  <SimpleDatePicker handleDateChange={handleDateChange1} date={selectedDate1}/>
                  <div className="form-floating">
                    <select
                      className="form-select"
                      id="floatingSelect"
                      aria-label="Floating label select example"
                      onClick={handleModalShow}
                      defaultValue={selectedVille1 ? selectedVille1.ville : ""}
                    >
                      {selectedVille1 ? (
                          <option key={selectedVille1.id} value={selectedVille1.ville}>
                            {selectedVille1.ville}
                          </option>
                        ) :
                        <option value="">{t('header.selectDepartureCity')}</option>
                      }
                    </select>
                    <label htmlFor="floatingSelect">{t('header.departureCity')}</label>
                  </div>
                  {selectedVille1 && 
                  <div className="form-floating">
                    <select
                      className="form-select"
                      id="floatingSelect"
                      aria-label="Floating label select example"
                      onClick={handleModalShow1}
                      defaultValue={selectedVille2 ? selectedVille2.ville : ""}
                    >
                      {selectedVille2 ? (
                          <option key={selectedVille2.id} value={selectedVille2.ville}>
                            {selectedVille2.ville}
                          </option>
                        ) :
                        <option value="">{t('header.selectArrivalCity')}</option>
                      }
                    </select>
                    <label htmlFor="floatingSelect">{t('header.arrivalCity')}</label>
                  </div>

                  }
                  <ButtonSubmit classN='btn submitSearchContainer' disabled={!isSubmit1}/>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      {(isLoaded && modalShow) &&
        <SectionRecherche
          data={data}
          pays={pays}
          villes={villes}
          mode={selectedTransport}
          getville1={setSelectedVille1}
          show={modalShow}
          onHide={handleModalHide}
        />
      }
      {
        (selectedVille1 && modalShow1) &&
        <SectionRecherche1
          data={data}
          pays={pays}
          villes={villes}
          mode={selectedTransport}
          villeDep={selectedVille1}
          getville2={setSelectedVille2}
          show={modalShow1}
          onHide={handleModalHide1}
        />
      }
      <Modal
        show={showNoResultModal}
        onHide={() => setShowNoResultModal(false)}
        size="md"
        aria-labelledby="no-result-modal"
        centered
      >
        <Modal.Body className="noResultModal">
          <div className="noResultModal_logo">
            <img src={logoGrouping} alt="Grouping" />
          </div>
          <div className="noResultModal_recap">
            <div className="noResultModal_recap_item">
              <span className="noResultModal_recap_item_label">{t('header.searchRecapDeparture')}</span>
              <span className="noResultModal_recap_item_value">{selectedVille1?.ville}</span>
            </div>
            <div className="noResultModal_recap_item">
              <span className="noResultModal_recap_item_label">{t('header.searchRecapArrival')}</span>
              <span className="noResultModal_recap_item_value">{selectedVille2?.ville}</span>
            </div>
            <div className="noResultModal_recap_item">
              <span className="noResultModal_recap_item_label">{t('header.searchRecapDate')}</span>
              <span className="noResultModal_recap_item_value">
                {selectedDate1 ? format(new Date(selectedDate1), 'MMMM yyyy', { locale: dateLocale }) : ''}
              </span>
            </div>
          </div>
          <div className="noResultModal_message">
            <p>{t('header.noResultMessage')}</p>
          </div>
          <button className="btn noResultModal_close" onClick={() => setShowNoResultModal(false)}>
            {t('header.close')}
          </button>
        </Modal.Body>
      </Modal>
      <SectionConnexion show={showLoginModal} onHide={() => setShowLoginModal(false)} />
    </>
  );
}

export default SectionHeader;
