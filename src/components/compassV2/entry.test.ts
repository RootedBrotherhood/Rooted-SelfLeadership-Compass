// @vitest-environment jsdom
import {describe,expect,it,vi} from 'vitest';
import {readEntry,prompts,receiveDraft,isDraft} from './entry';
import {moments} from './moments';
import {skills} from './catalog';
import {extrasKey,loadExtras} from './model';

const route=(hash:string,search='?lang=de',pathname='/app')=>readEntry({hash,search,pathname});
const hash='#spiegel/hand/danach/text/'+'a'.repeat(32);
const origin='https://lasselaube.com';
describe('Website → Spiegel',()=>{
  for(const [key,[first,after,index]] of Object.entries(prompts)){
    it('opens '+key+' and the right follow-up, and links an existing practice',()=>{
      expect(route('#spiegel/'+key)).toMatchObject({key,follow:false,transfer:false});
      expect(route('#spiegel/'+key+'/danach')).toMatchObject({key,follow:true,transfer:false});
      expect(first).not.toEqual(after);
      expect(skills[index].id).toBeTruthy();
      expect(moments[index].practice).toBeTruthy();
    });
  }
  it('does not interfere with login, legacy links or unknown questions',()=>{
    for(const url of ['#spiegel/__proto__','#spiegel/hand/text/fake','#access_token=a','#spiegel/hand/abc','#spiegel/fremd'])expect(route(url)).toBeNull();
    expect(route(hash,'?code=any')).toBeNull();
    expect(route(hash,'?classic=1')).toBeNull();
    expect(route(hash,'','/entdecken')).toBeNull();
  });
  it('refuses other windows, altered references, wrong domains and oversized text',()=>{
    const parent=window;
    const valid={source:parent,origin,data:{type:'rc-draft',hash,draft:'Übung'}};
    for(const patch of [{origin:origin+'.example.org'},{source:null},{data:{...valid.data,hash:'#spiegel/hand'}},{data:{...valid.data,draft:'x'.repeat(241)}}]){
      expect(isDraft({...valid,...patch} as unknown as MessageEvent,parent,route(hash)!)).toBe(false);
    }
    expect(isDraft(valid as unknown as MessageEvent,parent,route('#spiegel/hand')!)).toBe(false);
  });
  it('accepts a single confirmed handoff without writing a journal note',()=>{
    const old=window.opener;
    const spy=vi.spyOn(window,'postMessage').mockImplementation(()=>{});
    window.opener=window;
    try{
      const data={type:'rc-draft',hash,draft:'Test mit äöü'};
      const accept=vi.fn();
      const before=localStorage.getItem(extrasKey());
      receiveDraft(route(hash)!,accept);
      for(let i=0;i<2;i++)window.dispatchEvent(new MessageEvent('message',{source:window,origin,data}));
      expect(accept).toHaveBeenCalledExactlyOnceWith(data.draft);
      expect(localStorage.getItem(extrasKey())).toBe(before);
      expect(window.opener).toBeNull();
    } finally {spy.mockRestore();window.opener=old;}
  });
  it('preserves the original and the follow-up next to an old journal entry',()=>{
    const key='entry-test', data=loadExtras(key).data;
    const date='2026-01-02';
    data.notes=[{date,question:0,text:'vorher'},{date,question:-2,prompt:prompts.hand[0],text:'eins'},{date,question:-3,prompt:prompts.hand[1],text:'zwei'}];
    localStorage.setItem(key,JSON.stringify(data));
    expect(loadExtras(key).data.notes).toEqual(data.notes);
    localStorage.removeItem(key);
  });
});
