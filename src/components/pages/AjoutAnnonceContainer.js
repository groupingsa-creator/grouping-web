import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import AjoutAnnonceLayout from '../AjoutAnnonceLayout';
import SimpleDatePicker from "../SimpleDatePicker";
import SelectDepart from "../SelectDepart2";
import ButtonSubmit from "../ButtonSubmit";
import pdfCheck from '../../assets/pdf.png';
import filePng from '../../assets/file-png.png';
import jpg from '../../assets/jpg.png';
import useUserSession from '../useUserSession';
import { getToken } from '../sessionManager';
import DOMPurify from 'dompurify';
import dayjs from 'dayjs';
import { useNavigate, Navigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';

const AjoutAnnonceContainer = () => {
    const { t, i18n } = useTranslation();
    const { user } = useUserSession();
    const navigate = useNavigate();


    
    const [pays, setPays] = useState([]);
    const [villes, setVilles] = useState([]);
    const [paysVilles, setPaysVilles] = useState([]);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [paysList, setPaysList] = useState([]);
    const [coordinates, setCoordinates] = useState({ latitude: null, longitude: null });
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [redirectTo, setRedirectTo] = useState(null);//Etat de redirection

    const [selectedDepartPaysId, setSelectedDepartPaysId] = useState(null);
    const [filteredDepartVilles, setFilteredDepartVilles] = useState([]);
    const [selectedDepartVilleId, setSelectedDepartVilleId] = useState(null);

    const [selectedDestPaysId, setSelectedDestPaysId] = useState(null);
    const [filteredDestVilles, setFilteredDestVilles] = useState([]);
    const [selectedDestVilleId, setSelectedDestVilleId] = useState(null);


    const [date, setDate] = useState(dayjs()); // Stocker la date comme une chaîne
    const [taille, setTaille] = useState('');
    const [file, setFile] = useState(null);
    const [company, setCompany] = useState('');
    const [details, setDetails] = useState('');

    const [showForm1, setShowForm1] = useState(false); // Démarrer avec AjoutAnnonce_inside_left_form2 visible
    const [nomFichier, setNomFichier] = useState('');
    const [boolNom, setBoolNom] = useState(false);
    const [extension, setExtension] = useState(null)
    const [page, setPage] = useState(1); // état de changement de page
    const [errors, setErrors] = useState({}); // Stocker les erreurs pour chaque page
    const token = user?.token || getToken();
    //on recupere la geolocalisation
    useEffect(() => {
        const getLocation = () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        setCoordinates({
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude,
                        });
                        setError(null);
                    },
                    (error) => {
                        //console.error('Error getting location:', error);
                        setError(error.message);
                    },
                    { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                );
            } else {
                setError('Geolocation is not supported by this browser.');
            }
        };

        getLocation();
    }, []);

    useEffect(() => {
        // Fetch countries
        fetch(`${process.env.REACT_APP_API_URL}/api/Country/getcountries`)
            .then(response => response.json())
            .then(data => {
                //console.log(data.countries)
                setPays(data.countries);
                setDataLoaded(prev => ({ ...prev, pays: true }));
            })
            .catch(error => {});

        // Fetch cities
        fetch(`${process.env.REACT_APP_API_URL}/api/City/getcities`)
            .then(response => response.json())
            .then(data => {
                //console.log(data.cities)
                setVilles(data.cities);
                setDataLoaded(prev => ({ ...prev, villes: true }));
            })
            .catch(error => {});
    }, []);

    useEffect(() => {
        if (redirectTo) {
            navigate(redirectTo);
        }
    }, [redirectTo, navigate]);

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
        // Clear errors related to departure country
        setErrors(prevErrors => ({ ...prevErrors, departPays: '', departVille: '' }));
    };

    const handleSelectDepartVille = (selectedId) => {
        setSelectedDepartVilleId(selectedId);
        // Clear error related to departure city
        setErrors(prevErrors => ({ ...prevErrors, departVille: '' }));
    };

    const handleSelectDestPays = (selectedId) => {
        setSelectedDestPaysId(selectedId);
        const selectedPays = paysVilles[selectedId - 1];
        setFilteredDestVilles(selectedPays ? selectedPays.villes.map((ville, index) => ({ id: index + 1, ville })) : []);
        setSelectedDestVilleId(null);
        // Clear errors related to destination country
        setErrors(prevErrors => ({ ...prevErrors, destPays: '', destVille: '' }));
    };

    const handleSelectDestVille = (selectedId) => {
        setSelectedDestVilleId(selectedId);
        // Clear error related to destination city
        setErrors(prevErrors => ({ ...prevErrors, destVille: '' }));
    };

    const handleDateChange = (newValue) => {
        setDate(newValue); // Mettre à jour la date avec la nouvelle valeur
        setErrors(prevErrors => ({ ...prevErrors, date: '' })); // Effacer les erreurs
    };
    const handleTailleChange = (e) => {
        setTaille(e.target.value);
        // Clear error related to taille
        setErrors(prevErrors => ({ ...prevErrors, kilos: '' }));
    };

    const handleFileChange = (e) => {
        const file2 =e.target.files[0];
        if (file2) {
            const fileType = file2.type;
            const validImageTypes = ['image/jpeg', 'image/png'];
            const validFileType = (fileType === 'application/pdf' || validImageTypes.includes(fileType));

            if (validFileType) {
                setFile(file2);
                setNomFichier(file2.name);
                setExtension(fileType);
                // Clear error related to taille
                setErrors(prevErrors => ({ ...prevErrors, file: '' }));
                //console.log(file2)
            } else {
                setNomFichier(t('validation.onlyPdfPngJpg'));
                setBoolNom(true)
                e.target.value = null;
                setFile(null);
                setTimeout(() => {
                    setNomFichier('');
                    setBoolNom(false)
                }, 2500);
            }
        }
    };


    const handleCompanyChange = (e) => {
        setCompany(e.target.value);
        // Clear error related to airline
        setErrors(prevErrors => ({ ...prevErrors, company: '' }));
    };
    const handleDetailsChange = (e) => {
        setDetails(e.target.value);
        // Clear error related to details
        setErrors(prevErrors => ({ ...prevErrors, details: '' }));
    };

    const validatePage1 = () => {
        const newErrors = {};
        if (!selectedDepartPaysId) newErrors.departPays = t('validation.enterDepartureCountry');
        if (!selectedDepartVilleId) newErrors.departVille = t('validation.enterDepartureCity');
        if (!selectedDestPaysId) newErrors.destPays = t('validation.enterDestinationCountry');
        if (!selectedDestVilleId) newErrors.destVille = t('validation.enterDestinationCity');
        return newErrors;
    };
    const validatePage2 = () => {
        const newErrors = {};
        if (!date) {
            newErrors.date = t('validation.enterDepartureDate');
        }
        if (!taille) {
            newErrors.taille = t('validation.enterAvailableSize');
        } else if (!Number.isInteger(Number(taille)) || Number(taille) <= 0) {
            newErrors.taille = t('validation.sizePositiveInteger');
        }
        if (!file) {
            newErrors.file = t('validation.chooseDraft');
        }
        return newErrors;
    };
    const validatePage3 = () => {
        const newErrors = {};
        const companyRegex = /^[a-zA-Z0-9\s-'()]+$/;

        // if (!company) {
        //     newErrors.company = 'Entrez la compagnie aérienne.';
        // } else if (!companyRegex.test(company)) {
        //     newErrors.company = 'Le nom de la compagnie aérienne ne doit pas contenir de caractères spéciaux à l\'exception de - \' ( ).';
        // }

        if (!details) {
            newErrors.details = t('validation.enterAdditionalDetails');
        }

        return newErrors;
    };

    const handleSuivantClick = (e) => {
        e.preventDefault();
        let newErrors = {};

        if (page === 1) {
            newErrors = validatePage1();
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }
            setErrors({});
            setPage(page + 1);
        } else if (page === 2) {
            newErrors = validatePage2();
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }
            setErrors({});
            setPage(page + 1);
        }
    };

    const handlePrecedentClick = (e) => {
        e.preventDefault();
        setShowForm1(false); // Afficher AjoutAnnonce_inside_left_form1 lors du clic sur "Suivant"
        backPage();
    };

    const nextPage = () => {
        setPage(page + 1);
    };

    const backPage = () => {
        setPage(page - 1);
    };


    // const convertToISOString = (obj) => {
    //     return obj.toDate();
    // };

    const formatDateLocalized = (obj) => {
        const year = obj.$y;
        const monthIndex = obj.$M;

        const monthsFr = [
          "janvier", "février", "mars", "avril", "mai", "juin",
          "juillet", "août", "septembre", "octobre", "novembre", "décembre"
        ];
        const monthsEn = [
          "January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"
        ];

        const months = i18n.language === 'en' ? monthsEn : monthsFr;
        const month = months[monthIndex];
        return `${month} ${year}`;
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        let newErrors = {};
    
        if (page === 3) {
            newErrors = validatePage3();
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }
            setErrors({});
    
            // Préparer les données à soumettre
            const uid = user.uid;
            const formData = new FormData();

            formData.append('startCity', paysVilles[selectedDepartPaysId - 1].villes[selectedDepartVilleId - 1]);
            formData.append('endCity', paysVilles[selectedDestPaysId - 1].villes[selectedDestVilleId - 1]);
            //on arrondi la date à la fin du mois
            const roundToEndOfMonth=(date)=>{
                // Vérifie si la date est un objet Date, sinon la convertir
                const validDate = date instanceof Date ? date : new Date(date);
                
                const endOfMonthDate = new Date(validDate.getFullYear(), validDate.getMonth() + 1, 0);
                return endOfMonthDate;
            }
            const convertToISOString = (date)=> {
                // Vérifier si 'date' est déjà un objet de type Date
                const validDate = date instanceof Date ? date : new Date(date);
                
                // Arrondir à la fin du mois
                const endOfMonthDate = roundToEndOfMonth(validDate);
                
                // Convertir en chaîne de caractères ISO
                return endOfMonthDate.toISOString();
            }
            formData.append('dateOfDeparture', convertToISOString(date));
            formData.append('pieds', parseInt(taille, 10));
            formData.append('company', company);
            formData.append('description', DOMPurify.sanitize(details, { ALLOWED_TAGS: [] }));
            formData.append('userId', uid);
            formData.append('status', 'kilos');
            formData.append('dateDepart', formatDateLocalized(date));
            formData.append('pays_depart', paysVilles[selectedDepartPaysId - 1].pays);
            formData.append('pays_arrivee', paysVilles[selectedDestPaysId - 1].pays);
            formData.append('coords', JSON.stringify(coordinates));  // Si les coordonnées sont un objet ou un tableau
            let link = '';
            if (extension==='application/pdf') {
                link = 'addannouncementwithpdf';
                formData.append('pdf_document', file);
            } else {
                link = 'addannouncementwithImages'; 
                formData.append('images', file);   
            }
            // Log pour vérifier le contenu de formData
            // for (let pair of formData.entries()) {
            //     console.log(`${pair[0]}: ${pair[1]}`);
            // }
  
        
    
            try {
                setIsSubmitting(true);
                // Faire une requête POST à l'API
                const response = await fetch(`${process.env.REACT_APP_API_URL}/api/annonce/${link}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}` // Ajouter l'en-tête Authorization
                    },
                    body: formData
                });
    
                if (response.ok) {
                    const result = await response.json();
                    //console.log('Annonce soumise avec succès!', result);
                    // Redirection ou autre action après le succès de la soumission
                    //alert('Annonce soumise avec succès!');
                    setIsSubmitting(true);
                    setRedirectTo("/ajoutAnnonce/success");
                } else {
                    alert(t('validation.submissionError'));
                    setIsSubmitting(false);
                }
            } catch (error) {
                    alert(t('validation.submissionError'));
                    setIsSubmitting(false);
                }
            }
        };
    
    
        useEffect(() => {
            if (redirectTo) {
                navigate(redirectTo);
            }
        }, [redirectTo, navigate]);

    return (
        <AjoutAnnonceLayout
            title=""
            subtitle=""
            step={2}
            background={2}
        >
            <form className="AjoutAnnonce_inside_left_form"  onSubmit={handleSubmit}>
                <div className={`AjoutAnnonce_inside_left_form1 ${page === 1 ? '' : 'd-none'}`}>
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1">{t('form.containerLocation')}</span>
                        <span className="span2">{t('form.enterCountryCityDeparture')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={paysList}
                                onSelect={handleSelectDepartPays}
                                selected={selectedDepartPaysId}
                                labeled={t('form.departureCountry')}
                            />
                            {errors.departPays && <div className="error-message text-danger">{errors.departPays}</div>}
                        </div>
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={filteredDepartVilles}
                                onSelect={handleSelectDepartVille}
                                selected={selectedDepartVilleId}
                                labeled={t('form.departureCity')}
                                disabled={!selectedDepartPaysId}
                            />
                            {errors.departVille && <div className="error-message text-danger">{errors.departVille}</div>}
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_label mt-5">
                        <span className="span1">{t('form.destination')}</span>
                        <span className="span2">{t('form.enterCountryCityDestination')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={paysList.filter(item => item.id !== selectedDepartPaysId)}
                                onSelect={handleSelectDestPays}
                                selected={selectedDestPaysId}
                                labeled={t('form.destinationCountry')}
                            />
                            {errors.destPays && <div className="error-message text-danger">{errors.destPays}</div>}
                        </div>
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={filteredDestVilles}
                                onSelect={handleSelectDestVille}
                                selected={selectedDestVilleId}
                                labeled={t('form.destinationCity')}
                                disabled={!selectedDestPaysId}
                            />
                            {errors.destVille && <div className="error-message text-danger">{errors.destVille}</div>}
                        </div>
                    </div>
                </div>
                <div className={`AjoutAnnonce_inside_left_form2 ${page === 2 ? '' : 'd-none'}`}>
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1">{t('form.departureDateQuestion')}</span>
                        <span className="span2">{t('form.selectDepartureDate')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i iii">
                            <SimpleDatePicker handleDateChange={handleDateChange} date={date} />
                            {errors.date && <div className="error-message text-danger">{errors.date}</div>}
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_label mt-5">
                        <span className="span1">{t('form.aboutContainer')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <label>{t('form.enterSize')}</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder={t('form.size')}
                                value={taille}
                                onChange={handleTailleChange}
                            />
                            {errors.taille && <div className="error-message text-danger">{errors.taille}</div>}
                        </div>
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <span className="labelTitle">{t('form.insertDraft')}</span>
                            <label htmlFor="file" className="labelFile">
                                {
                                    nomFichier==='' ?
                                    (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="36.678" height="38" viewBox="0 0 36.678 38">
                                            <g id="Groupe_776" data-name="Groupe 776" transform="translate(-2482.365 -4007.877)">
                                                <g id="Groupe_774" data-name="Groupe 774">
                                                    <path id="Tracé_609" data-name="Tracé 609" d="M2507.629,4044.877h-20.264a4,4,0,0,1-4-4v-28a4,4,0,0,1,4-4h13.628l10.636,10.223v3.84" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                                    <path id="Tracé_610" data-name="Tracé 610" d="M2499.736,4009.09v8.529a3,3,0,0,0,3,3h8.893" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                                </g>
                                                <line id="Ligne_390" data-name="Ligne 390" y2="13.181" transform="translate(2511.682 4028.247)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                                <g id="Groupe_775" data-name="Groupe 775">
                                                    <line id="Ligne_391" data-name="Ligne 391" x2="12.993" transform="translate(2505.05 4034.837)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                                </g>
                                            </g>
                                        </svg>

                                    )
                                    :
                                    (
                                        extension ==='application/pdf' ?
                                        <img src={pdfCheck} alt="pdf de validation"/>
                                        :
                                        (
                                            extension==='image/jpeg' ?
                                            <img src={jpg} alt="jpeg de validation"/>
                                            :
                                            <img src={filePng} alt="png de validation"/>

                                        )
                                    )
                                }
                                <span className={`nomFichier ${boolNom && 'nomFichier_error'}`}>{nomFichier}</span>
                            </label>
                            <input className="form-control file" type="file" id="file" onChange={handleFileChange}/>
                            {errors.file && <div className="error-message text-danger">{errors.file}</div>}
                        </div>
                    </div>
                </div>
                <div className={`AjoutAnnonce_inside_left_form3 ${page === 3 ? '' : 'd-none'}`}>
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1">{t('form.moreInformation')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_input not_marge">
                            <label>{t('form.enterMaritimeCompany')}</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder={t('form.maritimeCompany')}
                                value={company}
                                onChange={handleCompanyChange}
                            />
                            {errors.company && <div className="error-message text-danger">{errors.company}</div>}
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item mt-3">
                        <div className="AjoutAnnonce_inside_left_form_item_input not_marge">
                            <label>{t('form.shareDetails')}</label>
                            <textarea 
                                className="form-control"
                                value={details}
                                onChange={handleDetailsChange}
                            />
                            {errors.details && <div className="error-message text-danger">{errors.details}</div>}
                        </div>
                    </div>
                </div>
                {page > 1 && page <= 3 &&
                    <button className="btn precedent" onClick={handlePrecedentClick}>{t('form.previous')}</button>
                }
                {
                    (page < 3) ?
                    <>
                        <button className="btn suivant" onClick={handleSuivantClick}>
                            {t('form.next')}
                            <span className='badge'><span className='text-bold'>{page}</span>/3</span>
                        </button>
                    </>
                    :
                    <button className="btn submit" type="submit" disabled={isSubmitting}>
                        {!isSubmitting ?
                            <span>{t('form.submitAd')}</span>
                            :
                            <span className="spinner-border text-light" role="status"></span>
                        }
                    </button>
                }
            </form>
        </AjoutAnnonceLayout>
    );
};

export default AjoutAnnonceContainer;