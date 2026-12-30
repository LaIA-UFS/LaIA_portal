import type { Language } from '../data/translations';
import type { StoryData } from '../useNews';
import { Story } from '../News';

import { pages, activityTitle } from '../data/activities';
export default function ActivitiesPage({section, language, news}: {section:string;language:Language;news:StoryData[]}) {
  const page = pages[section as keyof typeof pages];
  const en = language==='en';
  const events = section==='eventos';
  const related = news.filter(item=>page.match.test(item.category.trim()) || (events && item.id==='04059cba-0a9e-4d15-bb10-9fbeec3a3102'));
  return <section className="page-view" id="activities-view" hidden aria-labelledby="activities-title">
    <div className="container">
      <a href="/#inicio" className="back-link">{en?'Back to home':'Voltar ao início'}</a>
      <div className="blog-heading">
        <h1 id="activities-title" tabIndex={-1}>{activityTitle(section, language)}</h1>
        <p>{page.intro[en?1:0]}</p>
      </div>
      <div className="activity-resources">{page.links.map(([href,pt,label])=>
        <a key={href} href={href} {...(href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})}>
          {en?label:pt}<span aria-hidden="true">↗</span>
        </a>)}</div>
      {related.map(item=><Story key={item.id} item={item} en={en}/>)}
    </div>
  </section>;
}
