import * as React from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr'; // Importation de la locale française
import 'dayjs/locale/en'; // Importation de la locale anglaise
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useTranslation } from 'react-i18next';

// dayPicker=false : sélection mois/année (recherche)
// dayPicker=true  : sélection du jour exact (création d'annonce)
export default function SimpleDatePicker({handleDateChange, date, dayPicker = false}) {
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language === 'en' ? 'en' : 'fr';

  // Date minimale : aujourd'hui (jour exact) ou début du mois en cours (mode mois)
  const minDate = dayPicker ? dayjs().startOf('day') : dayjs().startOf('month');
  // Date maximale cohérente : 2 ans dans le futur (le sélecteur autorisait 2099)
  const maxDate = dayjs().add(2, 'year').endOf('year');

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={currentLocale}>
      <DatePicker
        label={dayPicker ? t('form.departureDate') : t('form.departureMonth')}
        views={dayPicker ? ['year', 'month', 'day'] : ['month', 'year']}
        minDate={minDate}
        maxDate={maxDate}
        format={dayPicker ? 'DD/MM/YYYY' : 'MM/YYYY'}
        onChange={handleDateChange}
        value={date}
        slots={{
          openPickerIcon: ArrowDropDownIcon,
        }}
        slotProps={{
          // La saisie manuelle provoquait une page blanche : on force la
          // sélection via le calendrier uniquement.
          textField: { inputProps: { readOnly: true } },
        }}
      />
    </LocalizationProvider>
  );
}
