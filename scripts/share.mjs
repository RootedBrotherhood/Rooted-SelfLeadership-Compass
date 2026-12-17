// Crawlers often read the initial HTML without running React.
import { readFile, writeFile, access } from 'node:fs/promises';

const shell = await readFile('dist/index.html', 'utf8');
const host = 'https://rooted-self-leadership-compass.vercel.app';
const text = JSON.parse(await readFile('src/components/landing/meta.json', 'utf8'));
const escape = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
for (const lang of ['de', 'en']) {
  const { metaTitle, metaDescription } = text[lang];
  const image = '/compass-' + lang + '.jpg';
  await access('dist' + image);
  const fields = {
    'og:type': 'website', 'og:site_name': 'Rooted Compass',
    'og:title': metaTitle, 'og:description': metaDescription,
    'og:locale': lang === 'en' ? 'en_GB' : 'de_DE',
    'og:url': host + '/entdecken?lang=' + lang,
    'og:image': host + image, 'og:image:width': '1200', 'og:image:height': '630',
    'og:image:alt': metaTitle,
    'twitter:card': 'summary_large_image', 'twitter:image': host + image,
    'twitter:title': metaTitle, 'twitter:description': metaDescription
  };
  const tags = Object.entries(fields).map(([key, value]) =>
    '<meta ' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '" content="' + escape(value) + '" />');
  const html = shell.replace('<html lang="de">', '<html lang="' + lang + '">')
    .replace(/<title>.*?<\/title>/, '<title>' + escape(metaTitle) + '</title>')
    .replace(/<meta\s+name="description"[^>]+>/, '<meta name="description" content="' + escape(metaDescription) + '" />')
    .replace('</head>', tags.join('\n    ') + '\n  </head>');
  await writeFile(lang === 'en' ? 'dist/share-en.html' : 'dist/index.html', html);
}
