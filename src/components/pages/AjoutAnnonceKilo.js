import React, { useState, useEffect } from "react";
import AjoutAnnonceLayout from '../AjoutAnnonceLayout';
import SimpleDatePicker from "../SimpleDatePicker";
import SelectDepart from "../SelectDepart2";
import useUserSession from '../useUserSession';
import { getToken } from '../sessionManager';
import DOMPurify from 'dompurify';
import dayjs from 'dayjs';
import { useNavigate, Navigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';

const AjoutAnnonceKilo = () => {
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
    const [kilos, setKilos] = useState('');
    const [price, setPrice] = useState('');
    const [devise, setDevise] = useState('$');
    const [airline, setAirline] = useState('');
    const [details, setDetails] = useState('');

    const devises = [
        { code: "XAF", label: "Franc CFA (BEAC)", value: "XAF" },
        { code: "XOF", label: "Franc CFA (BCEAO)", value: "XOF" },
        { code: "USD", label: "Dollar américain", value: "$" },
        { code: "EUR", label: "Euro", value: "€" },
        { code: "GBP", label: "Livre sterling", value: "£" },
        { code: "NGN", label: "Naira nigérian", value: "₦" },
        { code: "KES", label: "Shilling kényan", value: "KSh" },
        { code: "ZAR", label: "Rand sud-africain", value: "R" },
        { code: "GHS", label: "Cedi ghanéen", value: "₵" },
        { code: "CDF", label: "Franc congolais", value: "FC" }
    ];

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

    useEffect(() => {
        if (redirectTo) {
            navigate(redirectTo, { state: { type: 'kilo' } });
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

    // Example usage of `paysVilles` and `paysList`:
    //console.log(paysVilles);
    //console.log(paysList);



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
    const handleKilosChange = (e) => {
        setKilos(e.target.value);
        // Clear error related to kilos
        setErrors(prevErrors => ({ ...prevErrors, kilos: '' }));
    };

    const handlePriceChange = (e) => {
        setPrice(e.target.value);
        // Clear error related to price
        setErrors(prevErrors => ({ ...prevErrors, price: '' }));
    };

    const handleDeviseChange = (e) => {
        setDevise(e.target.value);
    };

    const handleAirlineChange = (e) => {
        setAirline(e.target.value);
        // Clear error related to airline
        setErrors(prevErrors => ({ ...prevErrors, airline: '' }));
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
        // Même pays autorisé (ex : Marseille → Paris), mais pas la même ville
        if (
            selectedDepartPaysId && selectedDestPaysId && selectedDepartVilleId && selectedDestVilleId &&
            selectedDepartPaysId === selectedDestPaysId &&
            paysVilles[selectedDepartPaysId - 1]?.villes[selectedDepartVilleId - 1] ===
            paysVilles[selectedDestPaysId - 1]?.villes[selectedDestVilleId - 1]
        ) {
            newErrors.destVille = t('validation.sameCityNotAllowed');
        }
        return newErrors;
    };
    const validatePage2 = () => {
        const newErrors = {};
        if (!date) {
            newErrors.date = t('validation.enterDepartureDate');
        }
        if (!kilos) {
            newErrors.kilos = t('validation.enterNumberKilos');
        } else if (!Number.isInteger(Number(kilos)) || Number(kilos) <= 0) {
            newErrors.kilos = t('validation.kilosPositiveInteger');
        } else if (Number(kilos) > 10000) {
            newErrors.kilos = t('validation.kilosMaxExceeded');
        }
        if (!price) {
            newErrors.price = t('validation.enterKiloPrice');
        } else if (isNaN(Number(price.replace(',', '.'))) || Number(price.replace(',', '.')) <= 0) {
            newErrors.price = t('validation.pricePositiveNumber');
        } else if (Number(price.replace(',', '.')) > 10000000) {
            newErrors.price = t('validation.priceMaxExceeded');
        }
        return newErrors;
    };
    const validatePage3 = () => {
        const newErrors = {};
        const airlineRegex = /^[a-zA-Z0-9\s-'()]+$/;
    
        if (!airline || !airline.trim()) {
            newErrors.airline = t('validation.enterAirline');
        } else if (!airlineRegex.test(airline.trim())) {
            newErrors.airline = t('validation.airlineSpecialChars');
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
        // La date sélectionnée est désormais le jour réel de départ (plus d'arrondi fin de mois)
        const toDateObject = (d) => (d instanceof Date ? d : (d && typeof d.toDate === 'function' ? d.toDate() : new Date(d)));
        const departureDate = toDateObject(date);
        // Fixer à midi pour éviter qu'un fuseau horaire ne fasse reculer la date d'un jour en UTC
        departureDate.setHours(12, 0, 0, 0);

        // Préparer les données à soumettre
        const uid = user.uid;
        const kiloPriceValue = price.replace(',', '.');
        const valueSubmited = {
            kilosCount: parseInt(kilos, 10), // Convertir en entier
            kiloPrice: kiloPriceValue,
            devise,
            company: DOMPurify.sanitize(airline, { ALLOWED_TAGS: [] }).trim(),
            description: DOMPurify.sanitize(details, { ALLOWED_TAGS: [] }).trim(),
            status: 'kilos',
            dateOfDeparture: departureDate.toISOString(),
            dateDepart: formatDateLocalized(date),
            pays_depart: paysVilles[selectedDepartPaysId - 1].pays,
            startCity: paysVilles[selectedDepartPaysId - 1].villes[selectedDepartVilleId - 1],
            pays_arrivee: paysVilles[selectedDestPaysId - 1].pays,
            endCity: paysVilles[selectedDestPaysId - 1].villes[selectedDestVilleId - 1],
            userId: uid,
            coords : coordinates
        };

        try {
            setIsSubmitting(true);
            //console.log(valueSubmited);
            // Faire une requête POST à l'API
            const response = await fetch(`${process.env.REACT_APP_API_URL}/api/annonce/addannouncement`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Ajouter l'en-tête Authorization
                },
                body: JSON.stringify(valueSubmited)
            });

            if (response.ok) {
                const result = await response.json();
                // Redirection ou autre action après le succès de la soumission
                //alert('Annonce soumise avec succès!');
                //setIsSubmitting(true);
                setRedirectTo("/ajoutAnnonce/success");
            } else {
                alert(t('validation.submissionError'));
            }
        } catch (error) {
                alert(t('validation.submissionError'));
            }
        }
    };


    useEffect(() => {
        if (redirectTo) {
            navigate(redirectTo, { state: { type: 'kilo' } });
        }
    }, [redirectTo, navigate]);

    
    return (
        <AjoutAnnonceLayout title="" subtitle="" step={2} background={3}>
            <form className="AjoutAnnonce_inside_left_form" onSubmit={handleSubmit}>
                <div className={`AjoutAnnonce_inside_left_form1 ${page === 1 ? '' : 'd-none'}`}>
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1">{t('form.baggageLocation')}</span>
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
                                villes={paysList}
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
                            <SimpleDatePicker handleDateChange={handleDateChange} date={date} dayPicker />
                            {errors.date && <div className="error-message text-danger">{errors.date}</div>}
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_label mt-5">
                        <span className="span1">{t('form.aboutKilos')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <label>{t('form.selectNumberKilos')}</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder={t('form.numberAvailableKilos')}
                                value={kilos}
                                onChange={handleKilosChange}
                            />
                            {errors.kilos && <div className="error-message text-danger">{errors.kilos}</div>}
                        </div>
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <label>{t('form.selectCurrency')}</label>
                            <select
                                className="form-control"
                                value={devise}
                                onChange={handleDeviseChange}
                            >
                                {devises.map((d) => (
                                    <option key={d.code} value={d.value}>{d.label} ({d.value})</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_input">
                            <label>{t('form.kiloPrice')}</label>
                            <div className="input-with-devise">
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder={`10`}
                                    value={price}
                                    onChange={handlePriceChange}
                                />
                                <span className="devise-suffix">{devise}</span>
                            </div>
                            {errors.price && <div className="error-message text-danger">{errors.price}</div>}
                        </div>
                    </div>
                </div>
                <div className={`AjoutAnnonce_inside_left_form3 ${page === 3 ? '' : 'd-none'}`}>
                    <div className="AjoutAnnonce_inside_left_form_label">
                        <span className="span1">{t('form.moreInformation')}</span>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item">
                        <div className="AjoutAnnonce_inside_left_form_item_input not_marge">
                            <label>{t('form.enterAirline')}</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder={t('form.airline')}
                                value={airline}
                                onChange={handleAirlineChange}
                            />
                            {errors.airline && <div className="error-message text-danger">{errors.airline}</div>}
                        </div>
                    </div>
                    <div className="AjoutAnnonce_inside_left_form_item mt-3">
                        <div className="AjoutAnnonce_inside_left_form_item_input not_marge">
                            <label>{t('form.shareDetailsImportant')}</label>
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

export default AjoutAnnonceKilo;
