export type Language = 'pt' | 'en';

export const members = [
  { name: 'Péricles Leite', image: 'pericles-leite.jpg', group: 'administracao', roles: ['Presidente'], roleEn: ['President'] },
  { name: 'Nayara Oliveira', image: 'nayara-oliveira.jpg', group: 'administracao', roles: ['Vice-presidente', 'Diretora de Eventos'], roleEn: ['Vice President', 'Director of Events'] },
  { name: 'Helen Bispo', image: 'helen_bispo-DDSXY7lv.webp', group: 'administracao', roles: ['Secretária Geral'], roleEn: ['General Secretary'] },
  { name: 'Bruno Carvalho', image: 'bruno-carvalho.jpg', group: 'diretoria', roles: ['Diretor de Desenvolvimento Humano e Organizacional'], roleEn: ['Director of Human and Organizational Development'] },
  { name: 'Filipe Ciríaco', image: 'filipe-ciriaco.jpg', group: 'diretoria', roles: ['Diretor de Pesquisas'], roleEn: ['Director of Research'] },
  { name: 'Caio Mendonça', image: 'caio-mendonca.jpg', group: 'diretoria', roles: ['Diretor de Projetos'], roleEn: ['Director of Projects'] },
  { name: 'Raissa Cavalcante', image: 'raissa-cavalcante.jpg', group: 'diretoria', roles: ['Diretora de Inovação'], roleEn: ['Director of Innovation'] },
  { name: 'João Vitor Viana', image: 'joao-vitor-viana.jpg', group: 'diretoria', roles: ['Diretor de Ensino'], roleEn: ['Director of Education'] },
  { name: 'Arthur Barreto', image: 'arthur-barreto.jpg', group: 'diretoria', roles: ['Diretor de Finanças'], roleEn: ['Director of Finance'] },
  { name: 'Luan Amaro', image: 'luan-amaro.jpg', group: 'diretoria', roles: ['Diretor de Marketing'], roleEn: ['Director of Marketing'] },
] as const;

export type Member = (typeof members)[number];
export type MemberGroup = Member['group'];

export const profiles: Partial<Record<Member['name'], string>> = {
  'Péricles Leite': 'p%C3%A9ricles-leite-cs',
  'Nayara Oliveira': 'nayasantos',
  'Helen Bispo': 'helen-bispo-605a23221',
  'Bruno Carvalho': 'brunocarvalhosr',
  'Filipe Ciríaco': 'vilefilipe1',
  'João Vitor Viana': 'jo%C3%A3o-vitor-felix-b18317272',
  'Arthur Barreto': 'arthur-vinicius-6aa097373',
  'Luan Amaro': 'luan-amaro-s-arag%C3%A3o-45473937a',
};
