import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import en from './locales/en.json'
import { getItem } from './data/storage.js'

const browser = navigator.language.startsWith('ru') ? 'ru' : 'en'
const saved = getItem('lang') || browser

i18n.use(initReactI18next).init({
  resources: { ru: { translation: ru }, en: { translation: en } },
  lng: saved,
  fallbackLng: 'ru',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = saved

export default i18n
