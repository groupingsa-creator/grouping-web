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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            if (type === 'kilo') {
                const body = {
                    _id: id,
                    kilosCount: parseInt(kilosCount, 10),
                    kiloPrice: kiloPrice ? kiloPrice.replace(',', '.') : undefined,
                    devise,
                    company: DOMPurify.sanitize(company, { ALLOWED_TAGS: [] }),
                    description: DOMPurify.sanitize(description, { ALLOWED_TAGS: [] }),
                    dateOfDeparture: new Date(dateOfDeparture).toISOString(),
                    active: false,
                    modifyDate: new Date()
                };

                const res = await fetch(`${process.env.REACT_APP_API_URL}/api/annonce/modifierkilo`, {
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
                    setError(t('edit.error'));
                }
            } else {
                // Container - use FormData for file upload
                const formData = new FormData();
                formData.append('_id', id);
                formData.append('pieds', pieds);
                formData.append('company', DOMPurify.sanitize(company, { ALLOWED_TAGS: [] }));
                formData.append('transitaire', DOMPurify.sanitize(transitaire, { ALLOWED_TAGS: [] }));
                formData.append('description', DOMPurify.sanitize(description, { ALLOWED_TAGS: [] }));
                formData.append('dateOfDeparture', new Date(dateOfDeparture).toISOString());

                if (file) {
                    formData.append('file', file);
                }

                const endpoint = file && file.type === 'application/pdf'
                    ? '/api/annonce/modifierannoncepdf'
                    : '/api/annonce/modifierannonceimg';

                const res = await fetch(`${process.env.REACT_APP_API_URL}${endpoint}`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                const result = await res.json();
                if (result.status === 0) {
                    setSuccess(t('edit.success'));
                    setTimeout(() => navigate('/showAnnonce'), 1500);
                } else {
                    setError(t('edit.error'));
                }
            }
        } catch {
            setError(t('edit.error'));
        }
        setSaving(false);
    };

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
