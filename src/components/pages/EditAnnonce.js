import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getToken } from '../sessionManager';
import '../../styles/EditAnnonce.scss';
import iconRetour from '../../assets/iconRetour.svg';
import DOMPurify from 'dompurify';

const devises = ['$', '€', '£', 'XAF', 'XOF', 'NGN', 'KES', 'ZAR', 'GHS', 'CDF'];

function EditAnnonce() {
    const { type, id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const token = getToken();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [annonce, setAnnonce] = useState(null);

    // Kilo fields
    const [kilosCount, setKilosCount] = useState('');
    const [kiloPrice, setKiloPrice] = useState('');
    const [devise, setDevise] = useState('$');
    const [company, setCompany] = useState('');
    const [description, setDescription] = useState('');
    const [dateOfDeparture, setDateOfDeparture] = useState('');

    // Container fields
    const [pieds, setPieds] = useState('');
    const [transitaire, setTransitaire] = useState('');
    const [file, setFile] = useState(null);

    useEffect(() => {
        if (!token) {
            navigate('/');
            return;
        }
        fetch(`${process.env.REACT_APP_API_URL}/api/annonce/getannonce`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(res => res.json())
        .then(result => {
            const a = result.annonce;
            if (!a) {
                navigate('/showAnnonce');
                return;
            }
            setAnnonce(a);
            setDescription(a.description || '');
            setCompany(a.company || '');
            setTransitaire(a.transitaire || '');
            if (a.dateOfDeparture) {
                const d = new Date(a.dateOfDeparture);
                setDateOfDeparture(d.toISOString().split('T')[0]);
            }
            if (type === 'kilo') {
                setKilosCount(a.kilosCount?.toString() || '');
                setKiloPrice(a.kiloPrice?.toString() || '');
                setDevise(a.devise || '$');
            } else {
                setPieds(a.pieds?.toString() || '');
            }
            setLoading(false);
        })
        .catch(() => {
            setError(t('edit.error'));
            setLoading(false);
        });
    }, [id, token, type, navigate, t]);

    // Bornes de cohérence des champs numériques
    const MAX_KILOS = 10000;
    const MAX_PRICE = 10000000;

    const validateFields = () => {
        if (type === 'kilo') {
            const kilos = parseInt(kilosCount, 10);
            if (!Number.isFinite(kilos) || kilos < 1 || kilos > MAX_KILOS) {
                return t('edit.kilosOutOfRange', { max: MAX_KILOS });
            }
            if (kiloPrice) {
                const price = parseFloat(String(kiloPrice).replace(',', '.'));
                if (!Number.isFinite(price) || price <= 0 || price > MAX_PRICE) {
                    return t('edit.priceOutOfRange');
                }
            }
            if (!company.trim()) {
                return t('edit.companyRequired');
            }
        }
        if (description && !description.trim()) {
            return t('edit.descriptionNotBlank');
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const validationError = validateFields();
        if (validationError) {
            setError(validationError);
            return;
        }

        setSaving(true);

        try {
            if (type === 'kilo' || !file) {
                // Mise à jour simple (sans fichier) : l'annonce reste active,
                // c'est bien une modification et non une suppression.
                const body = { _id: id };
                if (type === 'kilo') {
                    body.kilosCount = parseInt(kilosCount, 10);
                    if (kiloPrice) body.kiloPrice = kiloPrice.replace(',', '.');
                    body.devise = devise;
                } else {
                    body.pieds = pieds;
                    body.transitaire = DOMPurify.sanitize(transitaire, { ALLOWED_TAGS: [] }).trim();
                }
                body.company = DOMPurify.sanitize(company, { ALLOWED_TAGS: [] }).trim();
                body.description = DOMPurify.sanitize(description, { ALLOWED_TAGS: [] }).trim();
                body.dateOfDeparture = new Date(dateOfDeparture).toISOString();

                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/annonce/modifierannonce`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(body)
                });
                const result = await res.json();
                if (result.status === 0) {
                    setSuccess(t('edit.success'));
                    setTimeout(() => navigate('/showAnnonce'), 1500);
                } else {
                    setError(result.message || t('edit.error'));
                }
            } else {
                // Conteneur avec nouveau fichier BL : repasse par la validation admin
                const formData = new FormData();
                formData.append('_id', id);
                formData.append('pieds', pieds);
                formData.append('company', DOMPurify.sanitize(company, { ALLOWED_TAGS: [] }).trim());
                formData.append('transitaire', DOMPurify.sanitize(transitaire, { ALLOWED_TAGS: [] }).trim());
                formData.append('description', DOMPurify.sanitize(description, { ALLOWED_TAGS: [] }).trim());
                formData.append('dateOfDeparture', new Date(dateOfDeparture).toISOString());
                formData.append('file', file);

                const endpoint = file.type === 'application/pdf'
                    ? '/api/annonce/modifierannoncepdf'
                    : '/api/annonce/modifierannonceimg';

                const res = await fetch(`${process.env.REACT_APP_API_URL}${endpoint}`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                const result = await res.json();
                if (result.status === 0) {
                    setSuccess(t('edit.successRevalidation'));
                    setTimeout(() => navigate('/showAnnonce'), 1500);
                } else {
                    setError(result.message || t('edit.error'));
                }
            }
        } catch {
            setError(t('edit.error'));
        }
        setSaving(false);
    };

    // Limites du sélecteur de date : d'aujourd'hui (heure locale) à +2 ans.
    // Si l'annonce a déjà une date passée, on l'accepte comme borne basse
    // pour ne pas bloquer la modification des autres champs.
    const toLocalDateStr = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };
    const todayStr = toLocalDateStr(new Date());
    const maxDateStr = toLocalDateStr(new Date(new Date().setFullYear(new Date().getFullYear() + 2)));
    const originalDateStr = annonce?.dateOfDeparture
        ? new Date(annonce.dateOfDeparture).toISOString().split('T')[0]
        : null;
    const minDateStr = originalDateStr && originalDateStr < todayStr ? originalDateStr : todayStr;

    if (loading) {
        return (
            <div className='EditAnnonce'>
                <div className='EditAnnonce_loading'>{t('common.loading')}...</div>
            </div>
        );
    }

    return (
        <div className='EditAnnonce'>
            <div className='EditAnnonce_inside'>
                <div className='EditAnnonce_header'>
                    <div className='EditAnnonce_header_back' onClick={() => navigate(-1)}>
                        <img src={iconRetour} alt='Retour'/>
                        <span>{t('common.back')}</span>
                    </div>
                    <h1>{t('edit.title')}</h1>
                </div>

                {error && <div className='EditAnnonce_error'>{error}</div>}
                {success && <div className='EditAnnonce_success'>{success}</div>}

                <div className='EditAnnonce_route'>
                    <span className='EditAnnonce_route_city'>{annonce?.startCity2?.name || annonce?.startCity2?.country}</span>
                    <span className='EditAnnonce_route_arrow'>→</span>
                    <span className='EditAnnonce_route_city'>{annonce?.endCity2?.name || annonce?.endCity2?.country}</span>
                </div>

                <form className='EditAnnonce_form' onSubmit={handleSubmit}>
                    <div className='EditAnnonce_form_group'>
                        <label>{t('edit.departureDate')}</label>
                        <input
                            type="date"
                            value={dateOfDeparture}
                            min={minDateStr}
                            max={maxDateStr}
                            onChange={(e) => setDateOfDeparture(e.target.value)}
                            required
                        />
                    </div>

                    {type === 'kilo' ? (
                        <>
                            <div className='EditAnnonce_form_group'>
                                <label>{t('edit.kilosCount')}</label>
                                <input
                                    type="number"
                                    value={kilosCount}
                                    onChange={(e) => setKilosCount(e.target.value)}
                                    min="1"
                                    max={MAX_KILOS}
                                    required
                                />
                            </div>
                            <div className='EditAnnonce_form_row'>
                                <div className='EditAnnonce_form_group'>
                                    <label>{t('edit.pricePerKilo')}</label>
                                    <input
                                        type="text"
                                        value={kiloPrice}
                                        onChange={(e) => setKiloPrice(e.target.value)}
                                    />
                                </div>
                                <div className='EditAnnonce_form_group EditAnnonce_form_group_small'>
                                    <label>{t('edit.currency')}</label>
                                    <select value={devise} onChange={(e) => setDevise(e.target.value)}>
                                        {devises.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className='EditAnnonce_form_group'>
                                <label>{t('edit.airline')}</label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                    required
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className='EditAnnonce_form_group'>
                                <label>{t('edit.containerSize')}</label>
                                <select value={pieds} onChange={(e) => setPieds(e.target.value)} required>
                                    <option value="20">20 {t('showPartage.feet')}</option>
                                    <option value="40">40 {t('showPartage.feet')}</option>
                                </select>
                            </div>
                            <div className='EditAnnonce_form_group'>
                                <label>{t('edit.transitaire')}</label>
                                <input
                                    type="text"
                                    value={transitaire}
                                    onChange={(e) => setTransitaire(e.target.value)}
                                />
                            </div>
                            <div className='EditAnnonce_form_group'>
                                <label>{t('edit.company')}</label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                />
                            </div>
                            <div className='EditAnnonce_form_group'>
                                <label>{t('edit.file')}</label>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,application/pdf"
                                    onChange={(e) => setFile(e.target.files[0])}
                                />
                                {annonce?.draft?.length > 0 && !file && (
                                    <span className='EditAnnonce_form_group_existing'>{t('edit.existingFile')}</span>
                                )}
                            </div>
                        </>
                    )}

                    <div className='EditAnnonce_form_group'>
                        <label>{t('edit.description')}</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="4"
                        />
                    </div>

                    <div className='EditAnnonce_form_actions'>
                        <button type="button" className='EditAnnonce_form_cancel' onClick={() => navigate(-1)}>
                            {t('profil.cancel')}
                        </button>
                        <button type="submit" className='EditAnnonce_form_submit' disabled={saving}>
                            {saving ? t('edit.saving') : t('edit.save')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditAnnonce;
