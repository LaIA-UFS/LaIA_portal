import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const base = 'https://laiaufs.com.br/';
const logo = base + 'assets/favicon-laia-dark.png';
const template = await readFile('dist/index.html', 'utf8');
const server = await createServer({
  configFile: false, appType: 'custom', esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const component = async name => (await server.ssrLoadModule('/src/' + name + '.tsx')).default;
  const Header = await component('components/Header');
  const Footer = await component('components/Footer');
  const Skip = await component('components/SkipLink');
  const Activities = await component('pages/ActivitiesPage');
  const { pages } = await server.ssrLoadModule('/src/data/activities.ts');
  const routes = [
    ['', template.match(/<title>(.*?)<\/title>/)[1], template.match(/name="description" content="([^"]+)"/)[1], h(await component('pages/HomePage'))],
    ['blog', 'Blog da LaIA — UFS', 'Notícias, oficinas, eventos e atividades da Liga Acadêmica de Inteligência Artificial da UFS.', h(await component('pages/BlogPage'))],
    ['blog/laia-no-portal-ufs', 'A LaIA no Portal UFS — Blog da LaIA', 'Conheça a origem da LaIA e como estudantes e professores do Departamento de Computação da UFS se uniram para pesquisar e ensinar inteligência artificial.', h(await component('pages/ArticlePage'))],
    ...Object.entries(pages).map(([section, page]) => [
      section, page.title[0] + ' - LaIA/UFS', page.intro[0],
      h(Activities, {section, language:'pt', news:[]}),
    ]),
  ];
  const organization = {
    '@type': 'Organization', '@id': base + '#organizacao', name: 'LaIA UFS',
    alternateName: ['LaIA', 'Liga Acadêmica de Inteligência Artificial da Universidade Federal de Sergipe'],
    url: base, logo, email: 'laia@dcomp.ufs.br',
    sameAs: ['https://github.com/LaIA-UFS','https://www.instagram.com/laia.ufs/','https://www.linkedin.com/company/liga-acadêmica-de-inteligência-artificial/'],
  };
  const website = {
    '@type': 'WebSite', '@id': base + '#website', url: base, name: 'LaIA UFS',
    alternateName: ['LaIA','LaIA/UFS'], inLanguage: 'pt-BR', publisher: {'@id': organization['@id']},
  };
  // Use only local, reviewed content. Live news remains under the publishing controls of LaIAMAP.
  for (const [slug, title, description, view] of routes) {
    const url = base + slug;
    const page = {
      '@type': slug === 'blog' ? 'CollectionPage' : 'WebPage', '@id': url + '#page',
      name: title, url, description, inLanguage: 'pt-BR', isPartOf: {'@id': website['@id']},
    };
    const graph = {'@context':'https://schema.org','@graph':slug ? [page] : [organization, website, page]};
    const tags = [
      h('title', null, title), h('link', {rel:'canonical', href:url}),
      h('meta', {name:'description', content:description}),
      ...Object.entries({site_name:'LaIA UFS', type:'website', locale:'pt_BR', title, description, url, image:logo, 'image:alt':'Símbolo da LaIA UFS'})
        .map(([key,content])=>h('meta',{property:'og:'+key,content})),
      h('meta',{name:'twitter:card',content:'summary'}),
    ].map(tag=>renderToStaticMarkup(tag)).join('\n    ');
    const schema = '<script type="application/ld+json">' + JSON.stringify(graph).replaceAll('<','\\u003c') + '</script>';
    const body = [h(Skip),h(Header,{language:'pt'}),h('main',{id:'conteudo',tabIndex:-1},view),h(Footer)]
      .map(element=>renderToStaticMarkup(element)).join('').replace(' hidden="" aria-labelledby=', ' aria-labelledby=');
    const html = template.replace(/<meta name="description"[^>]+>|<link rel="canonical"[^>]+>|<title>.*?<\/title>/g,'')
      .replace('</head>',()=>tags+'\n    '+schema+'\n  </head>')
      .replace('<div id="root"></div>',()=>'<div id="root">'+body+'</div>');
    if (!html.includes('<h1') || /<(section|article) [^>]* hidden=""/.test(html) || !html.includes('google-site-verification')) throw Error('HTML inválido: '+url);
    const file = 'dist/' + (slug || 'index') + '.html';
    await mkdir(dirname(file),{recursive:true});
    await writeFile(file,html);
  }
  const urls = routes.map(([slug])=> '  <url><loc>'+base+slug+'</loc></url>').join('\n');
  await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls+'\n</urlset>\n');
  await writeFile('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n');
} finally {
  await server.close();
}
