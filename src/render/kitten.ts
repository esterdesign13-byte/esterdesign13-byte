import { PALETTE } from './theme';

const VIEW_BOX = 40;

export interface KittenOptions {
  x: number;
  y: number;
  size: number;
  fur: string;
  stripe: string;
  eye: string;
  outline: string;
}

export function round(value: number): number {
  return Math.round(value * 10) / 10;
}

export function kitten(options: KittenOptions): string {
  const scale = round(options.size / VIEW_BOX);
  const left = round(options.x - options.size / 2);
  const top = round(options.y - options.size / 2);
  const { fur, stripe, eye, outline } = options;

  return [
    `<g transform="translate(${left} ${top}) scale(${scale})">`,
    `<path d="M5 15 L3 2 L16 9 Z" fill="${fur}" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M35 15 L37 2 L24 9 Z" fill="${fur}" stroke="${outline}" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M6.6 12.4 L5.4 5.8 L11.8 9.4 Z" fill="${PALETTE.earPink}"/>`,
    `<path d="M33.4 12.4 L34.6 5.8 L28.2 9.4 Z" fill="${PALETTE.earPink}"/>`,
    `<ellipse cx="20" cy="22" rx="15" ry="13.4" fill="${fur}" stroke="${outline}" stroke-width="2"/>`,
    `<path d="M15.5 10.6 L17.2 14.6" stroke="${stripe}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<path d="M20 9.8 L20 14.2" stroke="${stripe}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<path d="M24.5 10.6 L22.8 14.6" stroke="${stripe}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<ellipse cx="14.4" cy="21.6" rx="1.9" ry="2.4" fill="${eye}"/>`,
    `<ellipse cx="25.6" cy="21.6" rx="1.9" ry="2.4" fill="${eye}"/>`,
    `<circle cx="15.1" cy="20.7" r="0.7" fill="${PALETTE.white}"/>`,
    `<circle cx="26.3" cy="20.7" r="0.7" fill="${PALETTE.white}"/>`,
    `<ellipse cx="20" cy="27.4" rx="4.6" ry="3.4" fill="${PALETTE.white}" opacity="0.9"/>`,
    `<path d="M20 26 l2 2.1 h-4 z" fill="${PALETTE.earPink}"/>`,
    `<path d="M20 28.4 q-1.8 2.1 -3.3 0.4" stroke="${eye}" stroke-width="1" fill="none" stroke-linecap="round"/>`,
    `<path d="M20 28.4 q1.8 2.1 3.3 0.4" stroke="${eye}" stroke-width="1" fill="none" stroke-linecap="round"/>`,
    `<path d="M4.2 23.6 h5 M4.2 27.2 h5" stroke="${outline}" stroke-width="0.9" opacity="0.5"/>`,
    `<path d="M35.8 23.6 h-5 M35.8 27.2 h-5" stroke="${outline}" stroke-width="0.9" opacity="0.5"/>`,
    '</g>',
  ].join('');
}

export interface PawOptions {
  x: number;
  y: number;
  size: number;
  color: string;
  opacity?: number;
}

export function paw(options: PawOptions): string {
  const scale = round(options.size / 24);
  const left = round(options.x - options.size / 2);
  const top = round(options.y - options.size / 2);
  const opacity = options.opacity ?? 1;

  return [
    `<g transform="translate(${left} ${top}) scale(${scale})" fill="${options.color}" opacity="${opacity}">`,
    '<ellipse cx="12" cy="15.4" rx="5.4" ry="4.6"/>',
    '<ellipse cx="5.4" cy="9.2" rx="2.2" ry="2.8"/>',
    '<ellipse cx="10.2" cy="6.4" rx="2.1" ry="2.9"/>',
    '<ellipse cx="15.6" cy="6.6" rx="2.1" ry="2.8"/>',
    '<ellipse cx="19.4" cy="10.2" rx="2.1" ry="2.7"/>',
    '</g>',
  ].join('');
}

export function teamKittenColors(team: 'laranja' | 'preto'): Pick<KittenOptions, 'fur' | 'stripe' | 'eye' | 'outline'> {
  if (team === 'laranja') {
    return {
      fur: PALETTE.orange,
      stripe: PALETTE.orangeDeep,
      eye: '#2B2422',
      outline: PALETTE.orangeDeep,
    };
  }
  return {
    fur: PALETTE.black,
    stripe: PALETTE.blackDeep,
    eye: '#F6EFE7',
    outline: PALETTE.blackDeep,
  };
}
