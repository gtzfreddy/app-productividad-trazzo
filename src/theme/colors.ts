export type ThemeMode = 'light' | 'dark';

export interface TrazzoPalette {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceSubtle: string;
  border: string;
  borderStrong: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  base: string;
  baseSoft: string;
  baseBorder: string;
  meta: string;
  metaSoft: string;
  metaTextOnSolid: string;
  energy: string;
  energySoft: string;
  clarity: string;
  claritySoft: string;
  tabBarBg: string;
  danger: string;
}

export const LIGHT_PALETTE: TrazzoPalette = {
  mode: 'light',
  bg: '#F8F6F2', // Papel marfil cálido estilo editorial Apple
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: '#F1EEE8',
  border: '#E8E3DA',
  borderStrong: '#D5CFC3',
  ink: '#17181A',
  inkSecondary: '#5F5E5A',
  inkMuted: '#99958C',
  // Nivel Base: Salvia serena (trazo fino, calma)
  base: '#4E8975',
  baseSoft: '#EBF4F0',
  baseBorder: '#BCD9CE',
  // Nivel Meta: Esmeralda bosque profundo (trazo lleno, logro)
  meta: '#116B4E',
  metaSoft: '#E0F2EC',
  metaTextOnSolid: '#FFFFFF',
  // Pulso Energía: Terracota cálido
  energy: '#D4713B',
  energySoft: '#FBF0E9',
  // Pulso Claridad Mental: Índigo cristalino
  clarity: '#3A6AD4',
  claritySoft: '#ECF1FC',
  tabBarBg: 'rgba(255, 255, 255, 0.94)',
  danger: '#C94A4A',
};

export const DARK_PALETTE: TrazzoPalette = {
  mode: 'dark',
  bg: '#0D0E11', // OLED profundo
  surface: '#16181D',
  surfaceElevated: '#1E2128',
  surfaceSubtle: '#22252D',
  border: '#262A33',
  borderStrong: '#363B47',
  ink: '#F4F2ED',
  inkSecondary: '#A4A29B',
  inkMuted: '#6D6C66',
  base: '#68AF97',
  baseSoft: 'rgba(104, 175, 151, 0.15)',
  baseBorder: 'rgba(104, 175, 151, 0.35)',
  meta: '#2BB686',
  metaSoft: 'rgba(43, 182, 134, 0.18)',
  metaTextOnSolid: '#081712',
  energy: '#EE8C55',
  energySoft: 'rgba(238, 140, 85, 0.15)',
  clarity: '#6A97F7',
  claritySoft: 'rgba(106, 151, 247, 0.16)',
  tabBarBg: 'rgba(22, 24, 29, 0.95)',
  danger: '#E56B6B',
};
