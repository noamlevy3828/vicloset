import type { Address } from './db';

// Hebrew is gendered: every phrase that addresses the user comes in three forms.
// m = masculine, f = feminine, p = plural/neutral (default until the user chooses).
export const say = (a: Address, m: string, f: string, p: string) => (a === 'm' ? m : a === 'f' ? f : p);
