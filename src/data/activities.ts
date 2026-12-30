import type { Language } from '../data/translations';
export const pages = {
  pesquisas: {
    title: ['Pesquisas', 'Research'], match: /^(pesquisa|artigo científico|research)/i,
    intro: ['Estudantes e professores da UFS investigam aplicações da inteligência artificial em conjunto.', 'UFS students and faculty explore applications of artificial intelligence together.'],
    links: [['/#contato','Propor uma colaboração científica','Propose a research collaboration']],
  },
  projetos: {
    title: ['Projetos','Projects'], match: /^(projeto|inovação|project)/i,
    intro: ['Projetos da Liga aproximam a formação acadêmica de problemas reais por meio de aplicações de IA.', 'League projects connect academic training to real-world problems through AI applications.'],
    links: [['https://github.com/LaIA-UFS','Repositórios da LaIA no GitHub','LaIA repositories on GitHub'],['/#contato','Propor um projeto','Propose a project']],
  },
  eventos: {
    title: ['Eventos','Events'], match: /^(evento|oficina|workshop|palestra|event)/i,
    intro: ['Palestras, oficinas e encontros da Liga Acadêmica de Inteligência Artificial.', 'Talks, workshops and meetings of the Academic League of Artificial Intelligence.'],
    links: [['https://www.instagram.com/laia.ufs/','Acompanhar a agenda no Instagram','Follow the calendar on Instagram']],
  },
  cursos: {
    title: ['Cursos e Materiais','Courses and Materials'], match: /^(curso|material|tutorial|course)/i,
    intro: ['Recursos externos gratuitos para estudar inteligência artificial e praticar no seu ritmo.', 'Free external resources to learn and practice AI at your own pace.'],
    links: [['https://developers.google.com/machine-learning/crash-course','Google · Curso intensivo de machine learning','Google · Machine Learning Crash Course'],['https://www.tensorflow.org/tutorials','TensorFlow · Tutoriais com exemplos de código','TensorFlow · Tutorials with code examples']],
  },
};
export function activityTitle(section: string, language: Language) {
  return Object.hasOwn(pages,section) ? pages[section as keyof typeof pages].title[language==='en'?1:0] : undefined;
}
