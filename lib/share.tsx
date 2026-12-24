import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { flagships, screenOf, type Exhibit } from '@/data/exhibits';
import { gridTabs, piece } from '@/lib/pieces';

// Link preview pictures, 1200 by 630. Text uses the site's own face, stored beside this file.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const file = (path: string) => readFile(join(process.cwd(), path));
const picture = async (src: string) => {
  // The renderer can't read WebP, so pictures are converted on the way in.
  const { default: sharp } = await import('sharp');
  const png = await sharp(await file(`public${src}`)).resize({ width: 520, withoutEnlargement: true }).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
};
const fonts = async () => [
  { name: 'Bricolage', data: await file('lib/fonts/bricolage-700.ttf'), weight: 700 as const },
  { name: 'Bricolage', data: await file('lib/fonts/bricolage-500.ttf'), weight: 500 as const },
];

/** The board from the home page, with its empty slot. */
export async function boardImage() {
  const order = ['jadaraya', 'coit', 'waywarrd', 'supplai', 'ontrack', 'annie', 'koji'];
  const [w, h] = [300, 180];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0B1424', color: '#F3F6FA', fontFamily: 'Bricolage' }}>
        <div style={{ position: 'absolute', left: 48, top: 30, fontSize: 104, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>David Idowu</div>
        <div style={{ position: 'absolute', left: 48, top: 136, fontSize: 92, fontWeight: 700, letterSpacing: -5, lineHeight: 1, color: '#9FC0EC' }}>Agentic Software Engineer</div>
        <svg width="1200" height="360" viewBox="0 0 1200 360" style={{ position: 'absolute', left: 0, top: 270 }}>
          {order.map((slug, i) => (
            <path key={slug} d={piece((i % 4) * w, Math.floor(i / 4) * h, w, h, gridTabs(4, 2, i))} fill={flagships.find((e) => e.slug === slug).piece.bg} stroke="#0B1424" strokeWidth="3" />
          ))}
          <path d={piece(3 * w, h, w, h, gridTabs(4, 2, 7))} fill="#0B1424" stroke="#9FC0EC" strokeWidth="5" strokeDasharray="12 10" />
        </svg>
        {order.map((slug, i) => {
          const e = flagships.find((x) => x.slug === slug);
          return (
            <div key={slug} style={{ position: 'absolute', left: (i % 4) * w + 26, top: 270 + Math.floor(i / 4) * h + 18, fontSize: 38, fontWeight: 700, letterSpacing: -1, color: e.piece.text }}>{e.title}</div>
          );
        })}
        <div style={{ position: 'absolute', left: 3 * w + 26, top: 468, fontSize: 38, fontWeight: 700, color: '#9FC0EC' }}>Yours</div>
      </div>
    ),
    { ...size, fonts: await fonts() },
  );
}

/** One product, in its own colours, with its real screens. */
export async function exhibitImage(e: Exhibit) {
  const { field } = e.theme;
  const screens = e.lead.map((name) => screenOf(e, name)).slice(0, 2);
  const images = await Promise.all(screens.map((s) => picture(s.src)));
  const wide = screens[0].width > screens[0].height;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: field.bg, color: field.text, fontFamily: 'Bricolage' }}>
        {images.map((src, i) => {
          const s = screens[i];
          const land = s.width > s.height;
          const width = land ? 760 : wide ? 220 : 270;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src.length}
              alt=""
              src={src}
              width={width}
              height={Math.round((width * s.height) / s.width)}
              style={{ position: 'absolute', left: land ? 640 : wide ? 560 : 590 + i * 305, top: land ? 60 : wide ? 170 : 50 + i * 70, borderRadius: land ? 18 : 34, border: '7px solid #0B0B0C' }}
            />
          );
        })}
        <div style={{ position: 'absolute', left: 60, top: 60, width: 520, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: e.title.length > 7 ? 104 : 124, fontWeight: 700, letterSpacing: -6, lineHeight: 1 }}>{e.title}</div>
          <div style={{ fontSize: 38, fontWeight: 500, lineHeight: 1.22, marginTop: 24, width: 440 }}>{e.line}</div>
        </div>
        <Signature color={field.text} />
      </div>
    ),
    { ...size, fonts: await fonts() },
  );
}

/** Smaller projects share one plain layout. */
export async function plainImage(title: string, line: string) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0B1424', color: '#F3F6FA', fontFamily: 'Bricolage' }}>
        <svg width="620" height="620" viewBox="0 0 56 56" style={{ position: 'absolute', right: -90, top: 60 }}><path d={piece(5, 13, 38, 38, { top: 1, right: 1, bottom: 0, left: 0 }, 34)} fill="#9FC0EC" /></svg>
        <div style={{ position: 'absolute', left: 60, top: 60, width: 640, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 100, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{title}</div>
          <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.22, marginTop: 26, width: 560, color: '#CDD7E5' }}>{line}</div>
        </div>
        <Signature color="#F3F6FA" />
      </div>
    ),
    { ...size, fonts: await fonts() },
  );
}

function Signature({ color }: { color: string }) {
  return (
    <div style={{ position: 'absolute', left: 60, bottom: 48, display: 'flex', alignItems: 'center', fontSize: 32, fontWeight: 700, color }}>
      <svg width="44" height="44" viewBox="0 0 56 56" style={{ marginRight: 12 }}><path d={piece(5, 13, 38, 38, { top: 1, right: 1, bottom: 0, left: 0 }, 34)} fill={color} /></svg>
      David Idowu
    </div>
  );
}
