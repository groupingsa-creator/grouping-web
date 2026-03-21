import React, { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import '../styles/AjoutAnnonce.scss';
import container from "../assets/container.svg";
import plane from "../assets/plane.svg";
import SelectDepart from "./SelectDepart2";
import { useTranslation } from 'react-i18next';

const containerStyle = { width: '100%', height: '500px' };

function SectionRecherche({ getville1, pays, villes, mode, onHide, show, ...modalProps }) {
  const { t } = useTranslation();
  const isConteneur = mode === 'conteneurs';
  const [paysVilles, setPaysVilles] = useState([]);
  const [paysList, setPaysList] = useState([]);
  const [selectedDepartPaysId, setSelectedDepartPaysId] = useState(null);
  const [filteredDepartVilles, setFilteredDepartVilles] = useState([]);
  const [selectedDepartVilleId, setSelectedDepartVilleId] = useState(null);
  const [errors, setErrors] = useState({}); // Stocker les erreurs pour chaque page
  const [isSubmitting, setIsSubmitting] = useState(false);

  //const isLoaded  = props.isLoaded;

  useEffect(() => {
    if (pays.length > 0 && villes.length > 0) {
        const mappedPaysVilles = pays.map((p) => ({
            pays: p.name,
            villes: villes.filter(v => v.country_id === p._id).map(v => v.name)
        }));
        setPaysVilles(mappedPaysVilles);

        const mappedPaysList = pays.map((item, index) => ({ id: index + 1, ville: item.name }));
        setPaysList(mappedPaysList);
    }
}, [pays, villes]);
  const handleSelectDepartPays = (selectedId) => {
    setSelectedDepartPaysId(selectedId);
    const selectedPays = paysVilles[selectedId - 1];
    setFilteredDepartVilles(selectedPays ? selectedPays.villes.map((ville, index) => ({ id: index + 1, ville })) : []);
    setSelectedDepartVilleId(null);
    getville1(null)
    // Clear errors related to departure country
    setErrors(prevErrors => ({ ...prevErrors, departPays: '', departVille: '' }));
    // En mode conteneur, valider directement après sélection du pays
    if (isConteneur) {
      setIsSubmitting(true);
    } else {
      setIsSubmitting(false);
    }
};

const handleSelectDepartVille = (selectedId) => {
    setSelectedDepartVilleId(selectedId);
    // Clear error related to departure city
    setErrors(prevErrors => ({ ...prevErrors, departVille: '' }));
    setIsSubmitting(true)
};
const handleSubmit = () => {
  if (isConteneur) {
    // En mode conteneur, retourner le nom du pays
    const selectedPays = paysList.find(p => p.id === selectedDepartPaysId);
    getville1(selectedPays ? { ville: selectedPays.ville } : null);
  } else {
    getville1(filteredDepartVilles[selectedDepartVilleId-1])
  }
  onHide()
}



  /* useEffect(() => {
    //console.log(paysList)
    console.log(selectedDepartVilleId, filteredDepartVilles[selectedDepartVilleId-1])
  }, [selectedDepartVilleId]); */


  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Body>
        <div>
            <form 
              className="AjoutAnnonce_inside_left_form AjoutAnnonce_inside_left_form_recherche"
              onSubmit={handleSubmit}
            >
                <div className="AjoutAnnonce_inside_left_form1">
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1 spanDepart">
                          <img src={isConteneur ? container : plane} alt={isConteneur ? "icone de conteneur" : "icone de kilo"} />
                          <span> {isConteneur ? t('form.containerDeparture') : t('form.kiloDeparture')}</span>
                        </span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={paysList}
                                onSelect={handleSelectDepartPays}
                                selected={selectedDepartPaysId}
                                labeled={t('form.departureCountry')}
                            />
                        </div>
                        {!isConteneur && (
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={filteredDepartVilles}
                                onSelect={handleSelectDepartVille}
                                selected={selectedDepartVilleId}
                                labeled={t('form.departureCity')}
                                disabled={!selectedDepartPaysId}
                            />
                        </div>
                        )}
                    </div>
                    <div className='button_recherche'>
                      <button className="btn submit annul" type="button" onClick={onHide}>
                          <span>{t('common.cancel')}</span>
                      </button>
                      
                        <button className="btn submit" type="submit" disabled={!isSubmitting}>
                          <span>{t('common.choose')}</span>                            
                        </button>
                      
                    </div>
                </div>
            </form>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default SectionRecherche;
