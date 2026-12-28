export const DEFAULT_NOTE_COLOR = 'paper';

export const NOTE_COLORS = [
  {
    id: 'paper',
    label: 'Paper',
    light: { background: '#FFFDF9', border: '#E5DED2' },
    dark: { background: '#1C1A17', border: '#2B2823' },
  },
  {
    id: 'sand',
    label: 'Sand',
    light: { background: '#F4E9D8', border: '#E4D6BF' },
    dark: { background: '#27231B', border: '#3A3327' },
  },
  {
    id: 'sage',
    label: 'Sage',
    light: { background: '#E7EDE2', border: '#D3DDCB' },
    dark: { background: '#1F261E', border: '#303B2D' },
  },
  {
    id: 'clay',
    label: 'Clay',
    light: { background: '#F4E3DB', border: '#E5CDBF' },
    dark: { background: '#2C211C', border: '#403027' },
  },
  {
    id: 'lilac',
    label: 'Lilac',
    light: { background: '#ECE5F1', border: '#DCD1E4' },
    dark: { background: '#241F2B', border: '#372E40' },
  },
  {
    id: 'mist',
    label: 'Mist',
    light: { background: '#E3EEF2', border: '#CDDFE6' },
    dark: { background: '#1B2529', border: '#2A3A40' },
  },
];

export function isValidNoteColor(colorId) {
  return NOTE_COLORS.some((color) => color.id === colorId);
}

export function getNoteColor(colorId, scheme = 'light') {
  const color = NOTE_COLORS.find((item) => item.id === colorId) || NOTE_COLORS[0];
  return scheme === 'dark' ? color.dark : color.light;
}
