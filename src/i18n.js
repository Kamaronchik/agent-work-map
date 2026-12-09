import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import en from './locales/en.json'

const browser = navigator.language.startsWith('ru') ? 'ru' : 'en'
const saved = localStorage.getItem('lang') || browser

i18n.use(initReactI18next).init({
  resources: { ru: { translation: ru }, en: { translation: en } },
  lng: saved,
  fallbackLng: 'ru',
  interpolation: { escapeValue: false },
})

export default i18n
