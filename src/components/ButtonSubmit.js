import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';

function ButtonSubmit({classN, disabled}) {
  const { t } = useTranslation();
  return (
    <button className={classN} type='submit' disabled={disabled}>
        <FontAwesomeIcon icon={faMagnifyingGlass} className="navIcon2"/>
        <span>{t('form.search')}</span>
    </button>
  )
}

export default ButtonSubmit;
