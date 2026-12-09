// Безопасная работа с памятью браузера.
// В некоторых местах (приватный режим, встроенные браузеры, data:-ссылки)
// localStorage запрещён и бросает ошибку — тогда просто ничего не запоминаем.

export function getItem(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function setItem(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // память недоступна — не страшно
  }
}
