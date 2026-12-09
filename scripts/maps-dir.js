// Где хранятся карты этого человека.
// У каждого своя папка в домашнем каталоге: ~/.explain-maps
// Можно поменять переменной окружения EXPLAIN_MAPS_DIR.
import os from 'node:os'
import path from 'node:path'

export function mapsDir() {
  return process.env.EXPLAIN_MAPS_DIR || path.join(os.homedir(), '.explain-maps')
}
