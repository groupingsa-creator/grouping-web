import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

function useElapsedTime(postDate) {
    const [elapsedTime, setElapsedTime] = useState(null);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        if (postDate) {
            const calculateElapsedTime = () => {
                const now = new Date();
                const postTime = new Date(postDate);
                const difference = now - postTime;

                const seconds = Math.floor(difference / 1000);
                const minutes = Math.floor(seconds / 60);
                const hours = Math.floor(minutes / 60);
                const days = Math.floor(hours / 24);

                if (days > 0) {
                    return `${days} ${t('time.days')}`;
                } else if (hours > 0) {
                    return `${hours} ${t('time.hours')}`;
                } else if (minutes > 0) {
                    return `${minutes} ${t('time.minutes')}`;
                } else {
                    return `${seconds} ${t('time.seconds')}`;
                }
            };

            setElapsedTime(calculateElapsedTime());
        }
    }, [postDate, i18n.language, t]);

    return elapsedTime;
}

export default useElapsedTime;
