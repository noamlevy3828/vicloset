// An illustrated figure built from the profile (body shape, skin and hair tone)
// wearing simplified drawings of the look's pieces in their real colours and
// patterns. Pure SVG: no photo is needed and nothing leaves the phone.
import { useId } from 'react';
import type { Item, Profile } from '../db';
import { SHAPE } from '../knowledge/body';
import { CAT } from '../taxonomy';
import { lch } from '../knowledge/colors';
import { useBlobUrl } from '../ui';

export const SKIN_TONES = ['#F5D7C3', '#EBC2A0', '#D9A57E', '#BF8660', '#97603E', '#6B4128'];
export const HAIR_TONES = ['#1E1A17', '#3A2A20', '#6B4A2E', '#A0703F', '#D2B27A', '#9A9A9A'];

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
};

export function Avatar({ profile, items, size = 220 }: { profile: Profile; items: Item[]; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const shape = profile.bodyShape ? SHAPE[profile.bodyShape] : null;
  const fem = (profile.cuts[0] ?? 'fem') === 'fem';
  const [sw, ww, hw] = shape?.widths ?? (fem ? [0.68, 0.55, 0.72] : [0.8, 0.68, 0.68]);
  const skin = profile.avatar?.skin ?? profile.samples.skin ?? SKIN_TONES[2];
  const hair = profile.avatar?.hair ?? profile.samples.hair ?? HAIR_TONES[1];
  const longHair = (profile.avatar?.hairStyle ?? (fem ? 'long' : 'short')) === 'long';
  const headUrl = useBlobUrl(profile.avatar?.ownFace !== false ? profile.avatarHead : undefined);
  const vol = `url(#${uid}-vol)`;

  // body geometry (viewBox 200 x 400)
  const cx = 100, SH = 30 + sw * 34, WA = 18 + ww * 30, HI = 22 + hw * 36;
  const Y = { sh: 82, waist: 160, hip: 200, knee: 290, ankle: 370 };
  const legGap = 4;
  const by = (cat: string) => items.find(i => i.category === cat);
  const of = (g: string) => items.filter(i => CAT[i.category]?.group === g);
  const top = of('top')[0], bottom = of('bottom')[0], one = of('onepiece')[0], outer = of('outer')[0], shoes = of('shoes')[0];

  const fill = (it: Item, key: string) => (it.pattern && it.pattern !== 'solid' ? `url(#${uid}-${key})` : it.colors[0]?.hex ?? '#999');
  const stroke = (it: Item) => shade(it.colors[0]?.hex ?? '#999', lch(it.colors[0]?.hex ?? '#999').L > 60 ? 0.78 : 0.6);
  const pattern = (it: Item | undefined, key: string) => {
    if (!it || !it.pattern || it.pattern === 'solid') return null;
    const base = it.colors[0]?.hex ?? '#999';
    const ink = it.colors[1]?.hex ?? (lch(base).L > 55 ? shade(base, 0.55) : shade(base, 1.6));
    const id = `${uid}-${key}`;
    return (
      <pattern key={id} id={id} width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill={base} />
        {it.pattern === 'stripes' && <rect width="10" height="3" fill={ink} />}
        {it.pattern === 'checks' && <><rect width="10" height="3" fill={ink} opacity=".6" /><rect width="3" height="10" fill={ink} opacity=".6" /></>}
        {(it.pattern === 'dots' || it.pattern === 'floral') && <circle cx="5" cy="5" r={it.pattern === 'dots' ? 1.8 : 2.6} fill={ink} />}
        {it.pattern === 'graphic' && <rect x="2" y="2" width="6" height="6" fill={ink} opacity=".5" />}
        {it.pattern === 'animal' && <ellipse cx="4" cy="5" rx="2.5" ry="1.6" fill={ink} />}
      </pattern>
    );
  };

  // ---- garment paths ----
  const torsoPath = (len: number, flare = 0) =>
    `M${cx - SH + 4} ${Y.sh} Q${cx} ${Y.sh + 12} ${cx + SH - 4} ${Y.sh} L${cx + WA + 4} ${Y.waist} L${cx + HI + 3 + flare} ${len} L${cx - HI - 3 - flare} ${len} L${cx - WA - 4} ${Y.waist} Z`;
  const sleeve = (side: 1 | -1, long: boolean) => long
    ? `M${cx + side * (SH - 6)} ${Y.sh} L${cx + side * (SH + 6)} ${Y.sh + 4} L${cx + side * (HI + 16)} ${Y.hip - 2} L${cx + side * (HI + 4)} ${Y.hip} L${cx + side * (SH - 8)} ${Y.sh + 30} Z`
    : `M${cx + side * (SH - 6)} ${Y.sh} L${cx + side * (SH + 8)} ${Y.sh + 6} L${cx + side * (SH + 12)} ${Y.sh + 36} L${cx + side * (SH - 4)} ${Y.sh + 38} Z`;
  const legs = (end: number) =>
    `M${cx - WA - 4} ${Y.waist + 6} L${cx + WA + 4} ${Y.waist + 6} L${cx + HI + 4} ${Y.hip + 10} L${cx + 26} ${end} L${cx + legGap} ${end} L${cx} ${Y.hip + 24} L${cx - legGap} ${end} L${cx - 26} ${end} L${cx - HI - 4} ${Y.hip + 10} Z`;
  const skirt = (end: number, flare: number) =>
    `M${cx - WA - 4} ${Y.waist + 4} L${cx + WA + 4} ${Y.waist + 4} L${cx + HI + flare} ${end} L${cx - HI - flare} ${end} Z`;

  const topLen = top && ['tshirt', 'tank', 'polo', 'blouse'].includes(top.category) ? Y.hip + 8 : Y.hip + 14;
  const longSleeve = (it: Item) => !['tshirt', 'tank', 'polo'].includes(it.category);

  return (
    <svg width={size} height={size * 2} viewBox="0 0 200 400" role="img" aria-label={`דמות לובשת: ${items.map(i => i.name).join(', ')}`}>
      <defs>
        {[pattern(top, 't'), pattern(bottom, 'b'), pattern(one, 'o'), pattern(outer, 'x')]}
        {/* volume: darker toward each shape's edges, a soft light from the upper left */}
        <filter id={`${uid}-vol`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b" />
          <feComposite in="SourceAlpha" in2="b" operator="arithmetic" k2="1" k3="-1" result="edge" />
          <feFlood floodColor="#1b1426" floodOpacity=".38" />
          <feComposite in2="edge" operator="in" result="shadow" />
          <feSpecularLighting in="b" surfaceScale="3" specularConstant=".12" specularExponent="28" lightingColor="#fff" result="spec">
            <feDistantLight azimuth="235" elevation="55" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="hi" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="shadow" /><feMergeNode in="hi" /></feMerge>
        </filter>
        <linearGradient id={`${uid}-skin`} x1="0" x2="1">
          <stop offset="0" stopColor={shade(skin, 0.86)} /><stop offset=".45" stopColor={skin} /><stop offset="1" stopColor={shade(skin, 0.9)} />
        </linearGradient>
      </defs>
      <ellipse cx={cx} cy="388" rx="60" ry="6" fill="rgba(43,40,51,.10)" />
      {/* hair behind the head */}
      {!headUrl && longHair && <path d={`M${cx - 26} 40 Q${cx - 30} 100 ${cx - 20} 118 L${cx + 20} 118 Q${cx + 30} 100 ${cx + 26} 40 Z`} fill={hair} />}
      {/* body */}
      <g filter={vol}>
      <path d={`M${cx - 26} ${Y.hip} L${cx - 22} ${Y.ankle} L${cx - 8} ${Y.ankle} L${cx - 2} ${Y.hip + 24} L${cx + 2} ${Y.hip + 24} L${cx + 8} ${Y.ankle} L${cx + 22} ${Y.ankle} L${cx + 26} ${Y.hip} Z`} fill={`url(#${uid}-skin)`} />
      <path d={`M${cx - SH} ${Y.sh + 2} L${cx - HI - 12} ${Y.hip} L${cx - HI - 4} ${Y.hip + 4} L${cx - SH + 10} ${Y.sh + 30} Z M${cx + SH} ${Y.sh + 2} L${cx + HI + 12} ${Y.hip} L${cx + HI + 4} ${Y.hip + 4} L${cx + SH - 10} ${Y.sh + 30} Z`} fill={`url(#${uid}-skin)`} />
      <path d={torsoPath(Y.hip + 6)} fill={`url(#${uid}-skin)`} />
      {!headUrl && <>
        <rect x={cx - 8} y="58" width="16" height="26" rx="6" fill={`url(#${uid}-skin)`} />
        <ellipse cx={cx} cy="44" rx="21" ry="25" fill={`url(#${uid}-skin)`} />
        <path d={`M${cx - 22} 42 Q${cx - 22} 14 ${cx} 16 Q${cx + 22} 14 ${cx + 22} 42 Q${cx + 12} 26 ${cx} 28 Q${cx - 12} 26 ${cx - 22} 42 Z`} fill={hair} />
      </>}
      </g>
      {/* the user's own head, cut out of their photo on the phone */}
      {headUrl && <image href={headUrl} x={cx - 46} y={2} width={92} height={Y.sh + 6} preserveAspectRatio="xMidYMax meet" />}

      {/* clothes, bottom to top */}
      {bottom && (['skirt'].includes(bottom.category)
        ? <path d={skirt(Y.knee - 4, 14)} fill={fill(bottom, 'b')} stroke={stroke(bottom)} strokeWidth="1.5" filter={vol} />
        : <path d={legs(bottom.category === 'shorts' ? Y.hip + 50 : Y.ankle - 4)} fill={fill(bottom, 'b')} stroke={stroke(bottom)} strokeWidth="1.5" filter={vol} />)}
      {one && (one.category === 'dress'
        ? <path d={torsoPath(Y.knee + 6, 18)} fill={fill(one, 'o')} stroke={stroke(one)} strokeWidth="1.5" filter={vol} />
        : <><path d={legs(Y.ankle - 4)} fill={fill(one, 'o')} stroke={stroke(one)} strokeWidth="1.5" filter={vol} /><path d={torsoPath(Y.hip + 12)} fill={fill(one, 'o')} stroke={stroke(one)} strokeWidth="1.5" filter={vol} /></>)}
      {one && one.category !== 'dress' && [1, -1].map(sd => <path key={sd} d={sleeve(sd as 1 | -1, true)} fill={fill(one, 'o')} stroke={stroke(one)} strokeWidth="1.5" filter={vol} />)}
      {top && <>
        {top.category !== 'tank' && !outer && [1, -1].map(sd => <path key={sd} d={sleeve(sd as 1 | -1, longSleeve(top))} fill={fill(top, 't')} stroke={stroke(top)} strokeWidth="1.5" filter={vol} />)}
        <path d={torsoPath(topLen)} fill={fill(top, 't')} stroke={stroke(top)} strokeWidth="1.5" filter={vol} />
        {['shirt', 'polo'].includes(top.category) && <path d={`M${cx - 10} ${Y.sh + 3} L${cx} ${Y.sh + 16} L${cx + 10} ${Y.sh + 3}`} fill="none" stroke={stroke(top)} strokeWidth="2" />}
        {top.category === 'hoodie' && <path d={`M${cx - 16} ${Y.sh + 2} Q${cx} ${Y.sh + 22} ${cx + 16} ${Y.sh + 2}`} fill="none" stroke={stroke(top)} strokeWidth="3" />}
      </>}
      {outer && <>
        {[1, -1].map(sd => <path key={sd} d={sleeve(sd as 1 | -1, true)} fill={fill(outer, 'x')} stroke={stroke(outer)} strokeWidth="1.5" filter={vol} />)}
        {[1, -1].map(sd => {
          const end = outer.category === 'coat' ? Y.knee + 4 : Y.hip + 18;
          const inner = sd * 9;
          return <path key={'p' + sd} d={`M${cx + sd * (SH - 2)} ${Y.sh} L${cx + inner} ${Y.sh + 4} L${cx + inner} ${end} L${cx + sd * (HI + 6)} ${end} L${cx + sd * (WA + 6)} ${Y.waist} Z`} fill={fill(outer, 'x')} stroke={stroke(outer)} strokeWidth="1.5" filter={vol} />;
        })}
        {outer.category === 'blazer' && <path d={`M${cx - 9} ${Y.sh + 4} L${cx - 20} ${Y.sh + 30} L${cx - 9} ${Y.sh + 50} M${cx + 9} ${Y.sh + 4} L${cx + 20} ${Y.sh + 30} L${cx + 9} ${Y.sh + 50}`} fill="none" stroke={stroke(outer)} strokeWidth="2" />}
      </>}
      {shoes && [1, -1].map(sd => {
        const heel = shoes.category === 'heels';
        const boot = shoes.category === 'boots';
        const x0 = cx + sd * 15;
        return <path key={'s' + sd} d={boot ? `M${x0 - 9} ${Y.ankle - 40} L${x0 + 9} ${Y.ankle - 40} L${x0 + 9} ${Y.ankle + 8} L${x0 + sd * 16} ${Y.ankle + 12} L${x0 - 9} ${Y.ankle + 12} Z` : `M${x0 - 9} ${Y.ankle - 4} Q${x0} ${Y.ankle - 10} ${x0 + 9} ${Y.ankle - 4} L${x0 + sd * 15} ${Y.ankle + (heel ? 6 : 10)} L${x0 - 9} ${Y.ankle + (heel ? 6 : 10)} Z`}
          fill={shoes.colors[0]?.hex ?? '#333'} stroke={stroke(shoes)} strokeWidth="1.5" filter={vol} />;
      })}
      {!shoes && [1, -1].map(sd => <ellipse key={'f' + sd} cx={cx + sd * 16} cy={Y.ankle + 6} rx="10" ry="5" fill={`url(#${uid}-skin)`} />)}
      {by('hat') && <path d={`M${cx - 30} 26 Q${cx} 18 ${cx + 30} 26 L${cx + 22} 22 Q${cx} -2 ${cx - 22} 22 Z`} fill={by('hat')!.colors[0]?.hex} />}
    </svg>
  );
}
