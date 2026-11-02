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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faExclamationTriangle, faEye } from '@fortawesome/free-solid-svg-icons';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 Mo

const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' o';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko';
    return (bytes / (1024 * 1024)).toFixed(2) + ' Mo';
};

const compressImage = (file, maxSizeMB = 2) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            let { width, height } = img;
            const maxDim = 2000;
            if (width > maxDim || height > maxDim) {
                const ratio = Math.min(maxDim / width, maxDim / height);
                width *= ratio;
                height *= ratio;
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            const tryCompress = (q) => {
                canvas.toBlob((blob) => {
                    if (blob.size <= maxSizeMB * 1024 * 1024 || q <= 0.1) {
                        const compressed = new File([blob], file.name, { type: blob.type });
                        resolve(compressed);
                    } else {
                        tryCompress(q - 0.1);
                    }
                }, file.type, q);
            };
            tryCompress(0.8);
        };
        img.src = URL.createObjectURL(file);
    });
};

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
    const [departCities, setDepartCities] = useState([]);
    const [selectedDepartVilleId, setSelectedDepartVilleId] = useState(null);

    const [selectedDestPaysId, setSelectedDestPaysId] = useState(null);
    const [destCities, setDestCities] = useState([]);
    const [selectedDestVilleId, setSelectedDestVilleId] = useState(null);


    const [date, setDate] = useState(dayjs()); // Stocker la date comme une chaîne
    const [taille, setTaille] = useState('');
    const [file, setFile] = useState(null);
    const [company, setCompany] = useState('');
    const [numeroBL, setNumeroBL] = useState('');
    const [details, setDetails] = useState('');

    const [showForm1, setShowForm1] = useState(false); // Démarrer avec AjoutAnnonce_inside_left_form2 visible
    const [nomFichier, setNomFichier] = useState('');
    const [boolNom, setBoolNom] = useState(false);
    const [extension, setExtension] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [fileSizeError, setFileSizeError] = useState(null);
    const [isCompressing, setIsCompressing] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [pendingLargeFile, setPendingLargeFile] = useState(null);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [pendingFile, setPendingFile] = useState(null);
    const [pendingPreviewUrl, setPendingPreviewUrl] = useState(null);
    const [fileCorrupt, setFileCorrupt] = useState(false)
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
            navigate(redirectTo, { state: { type: 'container' } });
        }
    }, [redirectTo, navigate]);

    useEffect(() => {
        if (pays.length > 0 && villes.length > 0) {
            // Nettoyage de la liste : doublons et entrées invalides ("Inconnu")
            const seenNames = new Set();
            const cleanedPays = pays.filter((p) => {
                const name = (p.name || '').trim();
                const key = name.toLowerCase();
                if (!name || key === 'inconnu' || key === 'unknown' || seenNames.has(key)) return false;
                seenNames.add(key);
                return true;
            });

            const mappedPaysVilles = cleanedPays.map((p) => ({
                pays: p.name,
                villes: villes.filter(v => v.country_id === p._id).map(v => v.name)
            }));
            setPaysVilles(mappedPaysVilles);

            const mappedPaysList = cleanedPays.map((item, index) => ({ id: index + 1, ville: item.name }));
            setPaysList(mappedPaysList);
        }
    }, [pays, villes]);

    const handleSelectDepartPays = (selectedId) => {
        setSelectedDepartPaysId(selectedId);
        setSelectedDepartVilleId(null);
        setErrors(prevErrors => ({ ...prevErrors, departPays: '', departVille: '' }));
        if (selectedId && paysVilles[selectedId - 1]) {
            const cities = paysVilles[selectedId - 1].villes.map((v, i) => ({ id: i + 1, ville: v }));
            setDepartCities(cities);
        } else {
            setDepartCities([]);
        }
    };

    const handleSelectDepartVille = (selectedId) => {
        setSelectedDepartVilleId(selectedId);
        setErrors(prevErrors => ({ ...prevErrors, departVille: '' }));
    };

    const handleSelectDestPays = (selectedId) => {
        setSelectedDestPaysId(selectedId);
        setSelectedDestVilleId(null);
        setErrors(prevErrors => ({ ...prevErrors, destPays: '', destVille: '' }));
        if (selectedId && paysVilles[selectedId - 1]) {
            const cities = paysVilles[selectedId - 1].villes.map((v, i) => ({ id: i + 1, ville: v }));
            setDestCities(cities);
        } else {
            setDestCities([]);
        }
    };

    const handleSelectDestVille = (selectedId) => {
        setSelectedDestVilleId(selectedId);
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

    const handleFileChange = (selectedFile) => {
        if (!selectedFile) return;
        setFileSizeError(null);
        setPendingLargeFile(null);
        setFileCorrupt(false);

        const fileType = selectedFile.type;
        const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!validTypes.includes(fileType)) {
            setNomFichier(t('validation.onlyPdfPngJpg'));
            setBoolNom(true);
            setFile(null);
            setTimeout(() => { setNomFichier(''); setBoolNom(false); }, 2500);
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(2);
            if (fileType.startsWith('image/')) {
                setPendingLargeFile(selectedFile);
                setFileSizeError({ size: sizeMB, max: 2 });
            } else {
                setFileSizeError({ size: sizeMB, max: 2 });
                setFile(null);
            }
            return;
        }

        // Ouvrir le modal de prévisualisation
        openPreviewModal(selectedFile);
    };

    const openPreviewModal = (selectedFile) => {
        setPendingFile(selectedFile);
        setFileCorrupt(false);
        const url = URL.createObjectURL(selectedFile);
        setPendingPreviewUrl(url);
        setShowPreviewModal(true);
    };

    const confirmFile = () => {
        if (!pendingFile || fileCorrupt) return;
        setFile(pendingFile);
        setNomFichier(pendingFile.name);
        setExtension(pendingFile.type);
        setFileSizeError(null);
        setPendingLargeFile(null);
        setErrors(prev => ({ ...prev, file: '' }));
        if (pendingFile.type.startsWith('image/')) {
            setFilePreview(pendingPreviewUrl);
        } else {
            setFilePreview(pendingPreviewUrl);
        }
        setPendingFile(null);
        setPendingPreviewUrl(null);
        setShowPreviewModal(false);
    };

    const cancelPreview = () => {
        if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
        setPendingFile(null);
        setPendingPreviewUrl(null);
        setFileCorrupt(false);
        setShowPreviewModal(false);
        const input = document.getElementById('file');
        if (input) input.value = '';
    };

    const handlePreviewError = () => {
        setFileCorrupt(true);
    };

    const handleCompress = async () => {
        if (!pendingLargeFile) return;
        setIsCompressing(true);
        const compressed = await compressImage(pendingLargeFile);
        setIsCompressing(false);
        openPreviewModal(compressed);
        setFileSizeError(null);
        setPendingLargeFile(null);
    };

    const removeFile = () => {
        setFile(null);
        setNomFichier('');
        setExtension(null);
        setFileSizeError(null);
        setPendingLargeFile(null);
        if (filePreview) URL.revokeObjectURL(filePreview);
        setFilePreview(null);
        const input = document.getElementById('file');
        if (input) input.value = '';
    };

    // Ouvrir le modal pour re-prévisualiser un fichier déjà importé
    const reopenPreview = () => {
        if (filePreview) {
            setPendingPreviewUrl(filePreview);
            setPendingFile(null);
            setFileCorrupt(false);
            setShowPreviewModal(true);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
        else if (e.type === 'dragleave') setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };


    const handleCompanyChange = (e) => {
        setCompany(e.target.value);
        setErrors(prevErrors => ({ ...prevErrors, company: '' }));
    };
    const handleNumeroBLChange = (e) => {
        setNumeroBL(e.target.value);
        setErrors(prevErrors => ({ ...prevErrors, numeroBL: '' }));
    };
    const handleDetailsChange = (e) => {
        setDetails(e.target.value);
        // Clear error related to details
        setErrors(prevErrors => ({ ...prevErrors, details: '' }));
    };

    const validatePage1 = () => {
        const newErrors = {};
        if (!selectedDepartPaysId) newErrors.departPays = t('validation.enterDepartureCountry');
        else if (departCities.length > 0 && !selectedDepartVilleId) newErrors.departVille = t('validation.enterDepartureCity');
        if (!selectedDestPaysId) newErrors.destPays = t('validation.enterDestinationCountry');
        else if (destCities.length > 0 && !selectedDestVilleId) newErrors.destVille = t('validation.enterDestinationCity');
        // Même pays autorisé, mais le point de départ et d'arrivée doivent différer
        if (selectedDepartPaysId && selectedDestPaysId && selectedDepartPaysId === selectedDestPaysId) {
            const departCity = selectedDepartVilleId ? departCities[selectedDepartVilleId - 1]?.ville : null;
            const destCity = selectedDestVilleId ? destCities[selectedDestVilleId - 1]?.ville : null;
            if ((departCity || destCity) ? departCity === destCity : true) {
                newErrors.destVille = t('validation.sameCityNotAllowed');
            }
        }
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

        if (!company || !company.trim()) {
            newErrors.company = t('validation.enterCompany');
        } else if (!companyRegex.test(company.trim())) {
            newErrors.company = t('validation.airlineSpecialChars');
        }

        if (!numeroBL || !numeroBL.trim()) {
            newErrors.numeroBL = t('validation.enterBLNumber');
        }

        if (!details || !details.trim()) {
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

            const departCountryName = paysVilles[selectedDepartPaysId - 1].pays;
            const destCountryName = paysVilles[selectedDestPaysId - 1].pays;
            const departCityName = selectedDepartVilleId ? departCities[selectedDepartVilleId - 1].ville : departCountryName;
            const destCityName = selectedDestVilleId ? destCities[selectedDestVilleId - 1].ville : destCountryName;
            formData.append('startCity', departCityName);
            formData.append('endCity', destCityName);
            // La date sélectionnée est désormais le jour réel de départ (plus d'arrondi fin de mois)
            const toDateObject = (d) => (d instanceof Date ? d : (d && typeof d.toDate === 'function' ? d.toDate() : new Date(d)));
            const departureDate = toDateObject(date);
            // Fixer à midi pour éviter qu'un fuseau horaire ne fasse reculer la date d'un jour en UTC
            departureDate.setHours(12, 0, 0, 0);
            formData.append('dateOfDeparture', departureDate.toISOString());
            formData.append('pieds', parseInt(taille, 10));
            formData.append('company', company.trim());
            formData.append('numeroBL', DOMPurify.sanitize(numeroBL, { ALLOWED_TAGS: [] }).trim());
            formData.append('bookingReference', DOMPurify.sanitize(numeroBL, { ALLOWED_TAGS: [] }).trim());
            formData.append('description', DOMPurify.sanitize(details, { ALLOWED_TAGS: [] }).trim());
            formData.append('userId', uid);
            formData.append('status', 'kilos');
            formData.append('dateDepart', formatDateLocalized(date));
            formData.append('pays_depart', departCountryName);
            formData.append('pays_arrivee', destCountryName);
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
                navigate(redirectTo, { state: { type: 'container' } });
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
                        {departCities.length > 0 && (
                            <div className="AjoutAnnonce_inside_left_form_item_i">
                                <SelectDepart
                                    villes={departCities}
                                    onSelect={handleSelectDepartVille}
                                    selected={selectedDepartVilleId}
                                    labeled={t('form.departureCity')}
                                />
                                {errors.departVille && <div className="error-message text-danger">{errors.departVille}</div>}
                            </div>
                        )}
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_label mt-5">
                        <span className="span1">{t('form.destination')}</span>
                        <span className="span2">{t('form.enterCountryCityDestination')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i">
                            <SelectDepart
                                villes={paysList}
                                onSelect={handleSelectDestPays}
                                selected={selectedDestPaysId}
                                labeled={t('form.destinationCountry')}
                            />
                            {errors.destPays && <div className="error-message text-danger">{errors.destPays}</div>}
                        </div>
                        {destCities.length > 0 && (
                            <div className="AjoutAnnonce_inside_left_form_item_i">
                                <SelectDepart
                                    villes={destCities}
                                    onSelect={handleSelectDestVille}
                                    selected={selectedDestVilleId}
                                    labeled={t('form.destinationCity')}
                                />
                                {errors.destVille && <div className="error-message text-danger">{errors.destVille}</div>}
                            </div>
                        )}
                    </div>
                </div>
                <div className={`AjoutAnnonce_inside_left_form2 ${page === 2 ? '' : 'd-none'}`}>
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1">{t('form.departureDateQuestion')}</span>
                        <span className="span2">{t('form.selectDepartureDate')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_i iii">
                            <SimpleDatePicker handleDateChange={handleDateChange} date={date} dayPicker />
                            {errors.date && <div className="error-message text-danger">{errors.date}</div>}
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_label mt-5">
                        <span className="span1">{t('form.aboutContainer')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <label>{t('form.enterSize')}</label>
                            <select
                                className="form-control"
                                value={taille}
                                onChange={handleTailleChange}
                            >
                                <option value="">{t('form.selectSize')}</option>
                                <option value="20">{t('form.size20')}</option>
                                <option value="40">{t('form.size40')}</option>
                                <option value="401">{t('form.size40h')}</option>
                                <option value="45">{t('form.size45')}</option>
                            </select>
                            {errors.taille && <div className="error-message text-danger">{errors.taille}</div>}
                        </div>
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <span className="labelTitle">{t('form.insertDraft')}</span>

                            {!file ? (
                                <div
                                    className={`draft-dropzone ${dragActive ? 'draft-dropzone--active' : ''}`}
                                    onDragEnter={handleDrag}
                                    onDragOver={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDrop={handleDrop}
                                    onClick={() => document.getElementById('file').click()}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36.678 38">
                                        <g transform="translate(-2482.365 -4007.877)">
                                            <g>
                                                <path d="M2507.629,4044.877h-20.264a4,4,0,0,1-4-4v-28a4,4,0,0,1,4-4h13.628l10.636,10.223v3.84" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                                <path d="M2499.736,4009.09v8.529a3,3,0,0,0,3,3h8.893" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                            </g>
                                            <line y2="13.181" transform="translate(2511.682 4028.247)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                            <g>
                                                <line x2="12.993" transform="translate(2505.05 4034.837)" fill="none" stroke="#033e8c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                                            </g>
                                        </g>
                                    </svg>
                                    <div className="draft-dropzone__text">
                                        <span className="draft-dropzone__title">{t('form.dragDropHere')}</span>
                                        <span className="draft-dropzone__hint">PDF, PNG, JPG — {t('form.maxFileSize', { size: 2 })}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="draft-preview">
                                    <div className="draft-preview__thumb">
                                        {extension === 'application/pdf' ? (
                                            <img src={pdfCheck} alt="pdf" />
                                        ) : filePreview ? (
                                            <img src={filePreview} alt="preview" />
                                        ) : extension === 'image/jpeg' ? (
                                            <img src={jpg} alt="jpeg" />
                                        ) : (
                                            <img src={filePng} alt="png" />
                                        )}
                                    </div>
                                    <div className="draft-preview__info">
                                        <span className="draft-preview__name">{nomFichier}</span>
                                        <span className="draft-preview__size">{formatFileSize(file.size)}</span>
                                    </div>
                                    <button type="button" className="draft-preview__eye" onClick={reopenPreview}>
                                        <FontAwesomeIcon icon={faEye} />
                                    </button>
                                    <button type="button" className="draft-preview__remove" onClick={removeFile}>
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                </div>
                            )}

                            {boolNom && (
                                <div className="nomFichier nomFichier_error">{nomFichier}</div>
                            )}

                            {fileSizeError && (
                                <div className="draft-size-alert">
                                    <FontAwesomeIcon icon={faExclamationTriangle} />
                                    <div className="draft-size-alert__text">
                                        <span>{t('form.fileTooLarge', { max: fileSizeError.max, size: fileSizeError.size })}</span>
                                        {pendingLargeFile && (
                                            <>
                                                <span>{t('form.compressQuestion')}</span>
                                                <button type="button" className="draft-size-alert__btn" onClick={handleCompress} disabled={isCompressing}>
                                                    {isCompressing ? t('form.compressing') : t('form.compress')}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {showPreviewModal && (
                                <div className="draft-preview-modal-overlay" onClick={pendingFile ? cancelPreview : () => setShowPreviewModal(false)}>
                                    <div className="draft-preview-modal" onClick={(e) => e.stopPropagation()}>
                                        <div className="draft-preview-modal__content">
                                            {fileCorrupt ? (
                                                <div className="draft-preview-modal__corrupt">
                                                    <FontAwesomeIcon icon={faExclamationTriangle} />
                                                    <span>{t('form.fileCorrupt')}</span>
                                                </div>
                                            ) : pendingPreviewUrl && (
                                                (pendingFile ? pendingFile.type === 'application/pdf' : extension === 'application/pdf') ? (
                                                    <object
                                                        data={pendingPreviewUrl}
                                                        type="application/pdf"
                                                        className="draft-preview-modal__pdf"
                                                    >
                                                        <div className="draft-preview-modal__corrupt">
                                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                                            <span>{t('form.fileCorrupt')}</span>
                                                        </div>
                                                    </object>
                                                ) : (
                                                    <img
                                                        src={pendingPreviewUrl}
                                                        alt="preview"
                                                        onError={handlePreviewError}
                                                    />
                                                )
                                            )}
                                        </div>
                                        <div className="draft-preview-modal__actions">
                                            {pendingFile ? (
                                                <>
                                                    <button type="button" className="draft-preview-modal__btn draft-preview-modal__btn--cancel" onClick={cancelPreview}>
                                                        {t('common.cancel')}
                                                    </button>
                                                    {!fileCorrupt && (
                                                        <button type="button" className="draft-preview-modal__btn draft-preview-modal__btn--confirm" onClick={confirmFile}>
                                                            {t('form.validate')}
                                                        </button>
                                                    )}
                                                </>
                                            ) : (
                                                <button type="button" className="draft-preview-modal__btn draft-preview-modal__btn--cancel" onClick={() => setShowPreviewModal(false)}>
                                                    {t('header.close')}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <input className="form-control file" type="file" id="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => handleFileChange(e.target.files[0])}/>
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
                            <label>{t('form.enterBLNumber')}</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder={t('form.blNumber')}
                                value={numeroBL}
                                onChange={handleNumeroBLChange}
                            />
                            {errors.numeroBL && <div className="error-message text-danger">{errors.numeroBL}</div>}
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