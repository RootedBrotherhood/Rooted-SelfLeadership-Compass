import {describe, expect, it} from 'vitest';
import {BOOK_CHAPTERS} from '../../data/bookChapters';
import {readings, bookEntry} from './book';
import {moments} from './moments';
import {skills} from './catalog';

describe('Vom Buch zur Praxis',()=>{
  const read=(hash:string,search='?lang=de',pathname='/app')=>bookEntry({hash,search,pathname});
  it('only opens explicit German links, outside authentication and classic mode',()=>{
    expect(read('#buch')).toBe(0);
    for(const search of ['?lang=en','?lang=de&code=test','?lang=de&error=1','?lang=de&classic=1','']) expect(read('#buch',search)).toBeNull();
    for(const hash of ['#buch/','##buch','#buch/kapitel-6','#buch/prolog/extra','#spiegel/tag1','#anfang']) expect(read(hash)).toBeNull();
    expect(read('#buch','?lang=de','/entdecken')).toBeNull();
  });
  readings.forEach((item,index)=>{
    it('uses the published preview and an existing exercise for '+item.id,()=>{
      const chapter=BOOK_CHAPTERS.find(c=>c.id===item.id);
      expect(chapter?.contentMarkdown.replace(/[*_]/g,'').includes(item.quote)).toBe(true);
      expect(read('#buch/'+item.id)).toBe(index);
      expect(moments[item.lesson].practice).toBeTruthy();
      expect(skills[item.lesson].id).toBeTruthy();
    });
  });
});
