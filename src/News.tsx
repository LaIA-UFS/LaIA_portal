import { useEffect, useState } from 'react';
import { endpoint, request, type StoryData } from './useNews';

function cover(item: StoryData) {
  return endpoint + '?cover=' + item.id + '&v=' + item.revision;
}

type Props = {item: StoryData; en: boolean};
function Meta({item,en,long=false}:Props & {long?:boolean}) {
  const date = new Date(item.date+'T12:00:00Z');
  return <div className="story-meta"><span className="tag">{item.category}</span>
    <time dateTime={item.date}>{date.toLocaleDateString(en?'en-US':'pt-BR',{dateStyle:long?'long':'medium', timeZone:'UTC'})}</time></div>;
}

export function Story({item,en,home=false}:Props & {home?:boolean}) {
  const Heading = home ? 'h3' : 'h2';
  return <a className={home?'featured-story':'featured-story blog-feature'} href={'#/blog/'+item.id} style={{overflowWrap:'anywhere'}}>
    <div className={home?'journal-photo':'blog-photo'}>
      <img crossOrigin="anonymous" draggable={false} src={cover(item)} alt={item.alt} loading="lazy"/>
      <span className="photo-credit">{en?'Photo: ':'Foto: '}{item.credit}</span>
    </div>
    <div className={home?'journal-story-copy':'blog-story-copy'}>
      <Meta item={item} en={en}/><Heading>{item.title}</Heading><p>{item.summary}</p>
      {!home && <span className="story-source">{en?'Source: ':'Fonte: '}{item.source}</span>}
      <span className="story-footer"><span>{en?'Read article':'Ler notícia'}</span></span>
    </div>
  </a>;
}

export function Publication({item, en, loading}:{item?:StoryData; en:boolean; loading:boolean}) {
  const [body,setBody] = useState<string|null>(null);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    if (!item) return;
    let stopped = false;
    request('?body='+item.id+'&v='+item.revision).then(text=>{
      if (stopped) return;
      if (typeof text === 'string' && text.length <= 30000) setBody(text);
      else setFailed(true);
    }).catch(()=>{if (!stopped) setFailed(true);});
    return ()=>{stopped=true;};
  },[item]);
  const wait = en?'Loading…':'Carregando…';
  return <div className="container" style={{overflowWrap:'anywhere'}}>
    <a className="back-link" href="#/blog">{en?'Back to blog':'Voltar ao Blog'}</a>
    {!item ? <h1 id="article-title" tabIndex={-1}>{loading?wait:en?'Article unavailable':'Notícia indisponível'}</h1> : <>
      <header className="article-heading"><Meta item={item} en={en} long/>
        <h1 id="article-title" tabIndex={-1}>{item.title}</h1><p>{item.summary}</p>
        <div className="article-byline"><span>{en?'Source: ':'Fonte: '}{item.source}</span><span>{item.byline}</span></div>
      </header>
      <figure className="article-photo"><img crossOrigin="anonymous" draggable={false} src={cover(item)} alt={item.alt}/>
        <figcaption>{en?'Photo: ':'Foto: '}{item.credit}</figcaption></figure>
      <div className="article-body">
        {body ? body.split(/\r?\n+/).map((line,index)=><p key={index}>{line}</p>) :
          <p role="status">{failed?(en?'Reload to try again.':'Recarregue a página para tentar novamente.'):wait}</p>}
        {/^https:\/\//i.test(item.sourceUrl) && <aside className="source-box">
          <span className="field-label">{en?'Read at source':'Leia na fonte'}</span>
          <a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.source}</a>
        </aside>}
        <a className="back-link article-back" href="#/blog">{en?'All posts':'Todas as publicações'}</a>
      </div>
    </>}
  </div>;
}
