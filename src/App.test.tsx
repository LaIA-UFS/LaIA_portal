import { publicStory } from './useNews';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index.html?raw';
import App from './App';

let container: HTMLDivElement;
let root: Root;

function click(selector: string): void {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Elemento não encontrado: ${selector}`);
  element.click();
}

async function renderSite(): Promise<void> {
  await act(async () => {
    root = createRoot(container);
    root.render(<App />);
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', vi.fn(async () => Response.json([])));
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  delete document.documentElement.dataset.theme;
  container = document.createElement('div');
  container.id = 'root';
  document.body.replaceChildren(container);

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes('prefers-color-scheme') ? false : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    })),
  });
  Object.defineProperty(window, 'requestAnimationFrame', {
    configurable: true,
    value: vi.fn((callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    }),
  });
  Object.defineProperty(window, 'cancelAnimationFrame', { configurable: true, value: vi.fn() });
  Object.defineProperty(window, 'scrollTo', { configurable: true, value: vi.fn() });
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });
});

afterEach(async () => {
  await act(async () => root?.unmount());
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe('site interactions', () => {
  it('loads the official VLibras widget once outside the React root', () => {
    const scriptTag = '<script defer src="https://vlibras.gov.br/app/vlibras-plugin.js"></script>';
    const scriptCount = indexHtml.split(scriptTag).length - 1;

    expect(scriptCount).toBe(1);
    expect(indexHtml.indexOf('</div>', indexHtml.indexOf('<div id="root">'))).toBeLessThan(indexHtml.indexOf(scriptTag));
    expect(indexHtml.indexOf(scriptTag)).toBeLessThan(indexHtml.indexOf('src="/src/main.tsx"'));
  });

  it('renders the existing sections and all member portraits without draggable images', async () => {
    await renderSite();

    expect(document.querySelectorAll('#home-view > section')).toHaveLength(6);
    expect(document.querySelectorAll('.person')).toHaveLength(10);
    expect(document.querySelector<HTMLElement>('#blog-view')?.hidden).toBe(true);
    expect([...document.querySelectorAll('img')].every((image) => image.getAttribute('draggable') === 'false')).toBe(true);
    expect(document.querySelector('#hero-title')?.textContent).toContain('Inteligência Artificial');
  });

  it('switches language and persists the selection', async () => {
    await renderSite();

    const language = () => Array.from(document.querySelectorAll('[data-language]'), el => el.textContent?.trim());
    expect(language()).toEqual(['EN']);
    await act(async () => click('[data-language="en"]'));
    expect(language()).toEqual(['PT']);

    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelector('#hero-title')?.innerHTML).toContain('Academic League');
    expect(localStorage.getItem('laia-language')).toBe('en');
    expect(document.querySelectorAll('.person')).toHaveLength(10);

    await act(async () => root.unmount());
    await renderSite();
    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelector('#hero-title')?.innerHTML).toContain('Academic League');
    expect(language()).toEqual(['PT']);
    await act(async () => click('[data-language="pt"]'));
    expect(language()).toEqual(['EN']);
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('toggles the site theme and saves a user-selected preference', async () => {
    await renderSite();
    expect(document.documentElement.dataset.theme).toBe('light');

    await act(async () => click('#theme-toggle'));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('laia-theme')).toBe('dark');
    expect(document.querySelector('#theme-toggle')?.getAttribute('aria-pressed')).toBe('true');

    await act(async () => root.unmount());
    await renderSite();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('follows the operating-system theme on a first visit without saving a default choice', async () => {
    vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
      matches: query.includes('prefers-color-scheme'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    }));

    await renderSite();

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('laia-theme')).toBeNull();
  });

  it('opens and closes the mobile menu and filters the board', async () => {
    await renderSite();

    await act(async () => click('.menu-toggle'));
    expect(document.querySelector('#navigation')?.classList.contains('open')).toBe(true);
    expect(document.querySelector('.menu-toggle')?.getAttribute('aria-expanded')).toBe('true');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(document.querySelector('#navigation')?.classList.contains('open')).toBe(false);

    await act(async () => click('[data-filter="diretoria"]'));
    expect(document.querySelectorAll('.person')).toHaveLength(7);
    expect(document.querySelector('[data-filter="diretoria"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('#team-count')?.textContent).toContain('7 integrantes');
  });

  it('updates the hash routes between the home page, blog, and article', async () => {
    await renderSite();

    await act(async () => {
      window.location.hash = '/blog';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(document.querySelector<HTMLElement>('#blog-view')?.hidden).toBe(false);
    expect(document.querySelector<HTMLElement>('#home-view')?.hidden).toBe(true);

    await act(async () => {
      window.location.hash = '/blog/laia-no-portal-ufs';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(document.querySelector<HTMLElement>('#article-view')?.hidden).toBe(false);
    expect(document.querySelector('#article-title')?.textContent).toContain('A LaIA no Portal UFS');
  });

  it('moves the hero glow with the pointer', async () => {
    await renderSite();
    vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
      matches: query === '(hover: none)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    }));
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero) throw new Error('Hero não encontrado.');
    vi.spyOn(hero, 'getBoundingClientRect').mockReturnValue({
      x: 20, y: 30, left: 20, top: 30, right: 520, bottom: 430, width: 500, height: 400,
      toJSON: () => ({}),
    });

    await act(async () => {
      hero.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 120, clientY: 180 }));
    });

    expect(hero.classList.contains('cursor-active')).toBe(true);
    expect(hero.style.getPropertyValue('--cursor-x')).toBe('100px');
    expect(hero.style.getPropertyValue('--cursor-y')).toBe('150px');
  });

  it('accepts pointer events without relying on MouseEvent inheritance', async () => {
    await renderSite();
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero) throw new Error('Hero não encontrado.');
    vi.spyOn(hero, 'getBoundingClientRect').mockReturnValue({
      x: 10, y: 20, left: 10, top: 20, right: 510, bottom: 420, width: 500, height: 400,
      toJSON: () => ({}),
    });
    const pointerMove = new MouseEvent('pointermove', { bubbles: true, clientX: 110, clientY: 220 });
    Object.defineProperty(pointerMove, 'pointerType', { value: 'mouse' });

    await act(async () => hero.dispatchEvent(pointerMove));

    expect(hero.classList.contains('cursor-active')).toBe(true);
    expect(hero.style.getPropertyValue('--cursor-x')).toBe('100px');
    expect(hero.style.getPropertyValue('--cursor-y')).toBe('200px');
  });
});

it('recebe publicações, mantém o arquivo e atualiza a matéria aberta',async()=>{
  const item = {id:'12345678-1234-4123-8123-123456789abc',revision:'v1',date:'2026-12-27',
    title:'Oficina da Liga',summary:'Resumo',credit:'Equipe',alt:'Auditório',byline:'LaIA',
    category:'Eventos',source:'Liga',sourceUrl:'https://example.org/'};
  let items = [item];
  let version = 'v1';
  vi.stubGlobal('fetch',vi.fn(async (url:string) => {
    if(url.includes('?version')) return Response.json(version);
    if(url.includes('?body=')) return Response.json('Primeiro parágrafo\n<script>teste</script>');
    return Response.json(items);
  }));
  await renderSite();
  expect(document.querySelector('.journal-story-copy h3')?.textContent).toBe(item.title);
  expect(document.querySelector('[data-news-count]')?.textContent).toBe('01 / 02');
  await act(async()=>click('[data-news-next]'));
  expect(document.querySelector<HTMLElement>('[data-news-slide]')?.hidden).toBe(false);
  await act(async()=>click('[data-news-prev]'));
  expect(document.querySelector('.blog-feature')?.getAttribute('href')).toBe('#/blog/'+item.id);
  await act(async()=>{
    window.location.hash='/blog/'+item.id;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(document.querySelector('#article-title')?.textContent).toBe(item.title);
  expect(document.querySelector('.article-body p')?.textContent).toBe('Primeiro parágrafo');
  expect(document.querySelector('.article-body script')).toBeNull();
  items = [];
  version = 'v2';
  await act(async()=>{window.dispatchEvent(new Event('focus'));});
  expect(document.querySelector('#article-title')?.textContent).toBe('Notícia indisponível');
  expect(document.querySelector('[data-news-count]')?.textContent).toBe('01 / 01');
});

it('mantém os cartões na página e distingue perfis de buscas no LinkedIn', async () => {
  await renderSite();
  const cards = document.querySelectorAll('.person');
  expect(cards.length).toBe(10);
  cards.forEach(card => {
    const links = card.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].target).toBe('_blank');
    const url = new URL(links[0].href);
    expect(url.hostname).toBe('www.linkedin.com');
    expect(links[0].textContent?.trim()).toBe('');
    expect(links[0].querySelector('svg')).not.toBeNull();
    expect(links[0].getAttribute('aria-label')).toContain(card.querySelector('h3')!.textContent);
    expect(links[0].rel).toContain('noreferrer');
    if (url.pathname.startsWith('/search/')) expect(links[0].getAttribute('aria-label')).toContain('Buscar');
    else expect(url.pathname).toMatch(/^\/in\//);
  });
  expect(document.querySelector<HTMLAnchorElement>('.hero-link[target]')?.hostname).toBe('www.ufs.br');
});

it.each(['pesquisas','projetos','eventos','cursos'])('abre %s e preserva a página inicial', async section => {
  await renderSite();
  expect(document.querySelector('a[href="/'+section+'"]')).toBeTruthy();
  await act(async () => {
    window.history.replaceState({}, '', '#/'+section);
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector<HTMLElement>('#activities-view')?.hidden).toBe(false);
  expect(document.querySelector<HTMLElement>('#home-view')?.hidden).toBe(true);
  await act(async () => {
    window.history.replaceState({}, '', '#inicio');
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector<HTMLElement>('#home-view')?.hidden).toBe(false);
});

it('limita o modelo de notícias aos campos públicos e descarta links com credenciais', () => {
  const data = { id:'12345678-1234-4123-8123-123456789abc', revision:'v1', date:'2026-12-27',
    title:'Exemplo', summary:'Resumo', credit:'Equipe', alt:'Foto', byline:'LaIA',
    category:'Eventos', source:'Liga', sourceUrl:'https://user@example.org/', internalNote:'private' };
  const story = publicStory(data);
  expect(story).not.toHaveProperty('internalNote');
  expect(story?.sourceUrl).toBe('');
  expect(publicStory({...data, sourceUrl:'javascript:void(0)'})?.sourceUrl).toBe('');
  expect(publicStory({...data, revision:'a&body=x'})).toBeNull();
  expect(publicStory({...data, category:null})).toBeNull();
});

it.each([
  ['/blog', 'blog-view'],
  ['/blog/laia-no-portal-ufs', 'article-view'],
  ['/pesquisas', 'activities-view'],
  ['/projetos', 'activities-view'],
  ['/eventos', 'activities-view'],
  ['/cursos', 'activities-view'],
])('opens the public URL %s without a fragment', async (path, id) => {
  window.history.replaceState({}, '', path);
  await renderSite();
  expect(document.getElementById(id)?.hidden).toBe(false);
  expect(document.getElementById('home-view')?.hidden).toBe(true);
  expect(document.querySelector('#header .brand')?.getAttribute('href')).toBe('/#inicio');
});
