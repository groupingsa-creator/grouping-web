import * as React from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr'; // Importation de la locale française
import 'dayjs/locale/en'; // Importation de la locale anglaise
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useTranslation } from 'react-i18next';

export default function SimpleDatePicker({handleDateChange, date}) {
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language === 'en' ? 'en' : 'fr';

  // Définir la date minimale sélectionnable au début du mois en cours
  const minDate = dayjs().startOf('month');

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={currentLocale}>
      <DatePicker
        label={t('form.departureMonth')}
        views={['month', 'year']}
        minDate={minDate}
        format="MM/YYYY"
        onChange={handleDateChange}
        value={date}
        slots={{
          openPickerIcon: ArrowDropDownIcon,
        }}
      />
    </LocalizationProvider>
  );
}
