import * as React from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr'; // Importation de la locale française
import 'dayjs/locale/en'; // Importation de la locale anglaise
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import IconButton from '@mui/material/IconButton';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useTranslation } from 'react-i18next';

export default function SimpleDatePicker({handleDateChange, date}) {
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language === 'en' ? 'en' : 'fr';

  // Définir la date minimale sélectionnable au début du mois en cours
  const minDate = dayjs().startOf('month');

  // Fonction pour personnaliser l'icône du sélecteur de date
  const renderInput = (props) => (
    <IconButton {...props} edge="end">
      <ArrowDropDownIcon />
    </IconButton>
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={currentLocale}>
      <DatePicker
        label={t('form.departureMonth')}
        views={['month', 'year']}
        minDate={minDate}
        renderInput={renderInput}
        inputFormat="MM/YYYY"
        onChange={handleDateChange}
        value={date}
      />
    </LocalizationProvider>
  );
}
