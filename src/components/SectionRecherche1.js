import React, { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import '../styles/AjoutAnnonce.scss';
import container from "../assets/container.svg";
import plane from "../assets/plane.svg";
import SelectDepart from "./SelectDepart2";
import { useTranslation } from 'react-i18next';

const containerStyle = { width: '100%', height: '500px' };

function SectionRecherche1(props) {
  const { t } = useTranslation();
  const isConteneur = props.mode === 'conteneurs';
  const [paysVilles, setPaysVilles] = useState([]);
  const [paysList, setPaysList] = useState([]);
  const [selectedArriveePaysId, setSelectedArriveePaysId] = useState(null);
  const [filteredArriveeVilles, setFilteredArriveeVilles] = useState([]);
  const [selectedArriveeVilleId, setSelectedArriveeVilleId] = useState(null);
  const [errors, setErrors] = useState({}); // Stocker les erreurs pour chaque page
  const [isSubmitting, setIsSubmitting] = useState(false);

  //const isLoaded  = props.isLoaded;

    const handleSelectArriveePays = (selectedId) => {
        setSelectedArriveePaysId(selectedId);
        const selectedPays = paysVilles[selectedId - 1];
        setFilteredArriveeVilles(selectedPays ? selectedPays.villes.map((ville, index) => ({ id: index + 1, ville })) : []);
        setSelectedArriveeVilleId(null);
        props.getville2(null)
        // Clear errors related to departure country
        setErrors(prevErrors => ({ ...prevErrors, arriveePays: '', arriveeVille: '' }));
        // En mode conteneur, valider directement après sélection du pays
        if (isConteneur) {
          setIsSubmitting(true);
        } else {
          setIsSubmitting(false);
        }
    };

    const handleSelectArriveeVille = (selectedId) => {
        setSelectedArriveeVilleId(selectedId);
        // Clear error related to Arriveeure city
        setErrors(prevErrors => ({ ...prevErrors, arriveeVille: '' }));
        setIsSubmitting(true)
    };

    const handleSubmit = () => {
    if (isConteneur) {
      // En mode conteneur, retourner le nom du pays
      const selectedPays = paysList.find(p => p.id === selectedArriveePaysId);
      props.getville2(selectedPays ? { ville: selectedPays.ville } : null);
    } else {
      props.getville2(filteredArriveeVilles[selectedArriveeVilleId-1])
    }
    props.onHide()
    }

    useEffect(() => {
      // On ne retire plus le pays de départ : un envoi à l'intérieur d'un même
      // pays (ex : Marseille → Paris) est un cas d'usage valide. Seule la ville
      // de départ elle-même est exclue des destinations (mode kilos).
      const removeCityOnly = (villesPays, villeToRemove) => {
        return villesPays.map(pays => ({
          ...pays,
          villes: pays.villes.filter(v => v !== villeToRemove.ville),
        }));
      };

      // Vérifie si les props `pays` et `villes` sont définies et ont des éléments
      if (props.pays.length > 0 && props.villes.length > 0) {
        // Nettoyage : doublons et entrées invalides ("Inconnu")
        const seenNames = new Set();
        const cleanedPays = props.pays.filter((p) => {
          const name = (p.name || '').trim();
          const key = name.toLowerCase();
          if (!name || key === 'inconnu' || key === 'unknown' || seenNames.has(key)) return false;
          seenNames.add(key);
          return true;
        });

        // Créer le tableau des pays avec leurs villes correspondantes
        let mappedPaysVilles = cleanedPays.map((p) => ({
          pays: p.name,
          villes: props.villes.filter(v => v.country_id === p._id).map(v => v.name),
        }));

        // Si une ville de départ est sélectionnée (mode kilos), exclure uniquement cette ville
        if (props.villeDep && !isConteneur) {
          mappedPaysVilles = removeCityOnly(mappedPaysVilles, props.villeDep);
        }
    
        // Met à jour le state `paysVilles` après suppression
        setPaysVilles(mappedPaysVilles);
    
        // Créer le tableau des pays (après suppression si nécessaire)
        const mappedPaysList = mappedPaysVilles.map((item, index) => ({
          id: index + 1,
          ville: item.pays, // Utiliser `item.pays` car `item.name` a déjà été supprimé dans le filtre
        }));
    
        // Met à jour le state `paysList`
        setPaysList(mappedPaysList);
    
      }
    }, [props.pays, props.villes, props.villeDep]);
    



  return (
    <Modal
      {...props}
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
                          <span> {isConteneur ? t('form.containerArrival') : t('form.kiloArrival')}</span>
                        </span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={paysList}
                                onSelect={handleSelectArriveePays}
                                selected={selectedArriveePaysId}
                                labeled={t('form.arrivalCountry')}
                            />
                        </div>
                        {!isConteneur && (
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={filteredArriveeVilles}
                                onSelect={handleSelectArriveeVille}
                                selected={selectedArriveeVilleId}
                                labeled={t('form.arrivalCity')}
                                disabled={!selectedArriveePaysId}
                            />
                        </div>
                        )}
                    </div>
                    <div className='button_recherche'>
                      <button className="btn submit annul" type="button" onClick={props.onHide}>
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

export default SectionRecherche1;