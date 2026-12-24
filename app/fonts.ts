import localFont from 'next/font/local';

// Stored in the repo, so the site looks right and builds without reaching a font host.
const frame = localFont({ src: './fonts/bricolage.woff2', variable: '--font-display', weight: '200 800', display: 'swap' });

// Each product keeps its own type. Not preloaded: a browser fetches one only when text on the page uses it.
const sora = localFont({ src: './fonts/sora.woff2', variable: '--f-sora', weight: '100 800', display: 'swap', preload: false });
const nunitoLatin = localFont({ src: './fonts/nunito.woff2', variable: '--f-nunito-latin', weight: '200 1000', display: 'swap', preload: false, adjustFontFallback: false });
const nunitoExt = localFont({ src: './fonts/nunito-ext.woff2', variable: '--f-nunito-ext', weight: '200 1000', display: 'swap', preload: false, adjustFontFallback: false });
const nunitoDots = localFont({ src: './fonts/nunito-dots.woff2', variable: '--f-nunito-dots', weight: '200 1000', display: 'swap', preload: false, adjustFontFallback: false });
const raleway = localFont({ src: './fonts/raleway.woff2', variable: '--f-raleway', weight: '100 900', display: 'swap', preload: false });
const jetbrains = localFont({ src: './fonts/jetbrains-mono.woff2', variable: '--f-jetbrains', weight: '100 800', display: 'swap', preload: false });
const inter = localFont({ src: './fonts/inter.woff2', variable: '--f-inter', weight: '100 900', display: 'swap', preload: false });
const fraunces = localFont({ src: './fonts/fraunces.woff2', variable: '--f-fraunces', weight: '100 900', display: 'swap', preload: false, adjustFontFallback: 'Times New Roman' });
const dmSans = localFont({ src: './fonts/dm-sans.woff2', variable: '--f-dmsans', weight: '100 1000', display: 'swap', preload: false });
const cormorant = localFont({ src: './fonts/cormorant.woff2', variable: '--f-cormorant', weight: '700', display: 'swap', preload: false, adjustFontFallback: 'Times New Roman' });
const jost = localFont({ src: './fonts/jost.woff2', variable: '--f-jost', weight: '100 900', display: 'swap', preload: false });

export const fontVariables = [frame, sora, nunitoLatin, nunitoExt, nunitoDots, raleway, jetbrains, inter, fraunces, dmSans, cormorant, jost]
  .map((f) => f.variable)
  .join(' ');
