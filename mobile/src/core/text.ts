/** For comparing texts: without accents, capitals and apostrophes, so "l'oeuf" finds "L’Œuf" */
export const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/['’‘`´]/g, ' ')
    .trim()
