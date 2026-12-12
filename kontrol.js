// Hesapsız düzeltme: Türkçe düşününce sık yapılan hatalar telefonda, gerisi LanguageTool ile.
const BASE={saw:'see',went:'go',came:'come',said:'say',got:'get',had:'have',did:'do',was:'be',were:'be',made:'make',took:'take',gave:'give',knew:'know',thought:'think',told:'tell',found:'find',felt:'feel',left:'leave',ate:'eat',drank:'drink',slept:'sleep',bought:'buy',wrote:'write',met:'meet',heard:'hear',spoke:'speak',forgot:'forget',lost:'lose',understood:'understand',liked:'like',wanted:'want',worked:'work',lived:'live',loved:'love',talked:'talk',called:'call',watched:'watch',needed:'need',remembered:'remember'};
const ER='easier|better|bigger|smaller|faster|older|younger|taller|colder|hotter|calmer|cheaper|happier|funnier|harder|stronger|nicer|tidier|slower|shorter|longer|warmer|quieter|busier|worse';
const third=v=>v==='have'?'has':/(ch|sh|s|x|o)$/.test(v)?v+'es':v+'s';
const RULES=[
 [/\b(he|she|it) (don't|do not)\b/i,m=>m[1]+" doesn't","He / she / it ile don't değil doesn't kullanılır."],
 [new RegExp("\\b(didn't|did not|doesn't|don't) ("+Object.keys(BASE).join('|')+")\\b",'i'),m=>m[1]+' '+BASE[m[2].toLowerCase()],"Olumsuzu didn't / don't zaten söylüyor. Ondan sonra fiil yalın gelir."],
 [new RegExp('\\bmore ('+ER+')\\b','i'),m=>m[1],"Bu sıfat zaten 'daha' anlamı taşıyor, yanına more gelmez."],
 [new RegExp('\\b('+ER+') from (me|you|him|her|us|them|my|your|his)\\b','i'),m=>m[1]+' than '+m[2],"Kıyaslarken '-den' eki from değil, than olur."],
 [/\bsince ((?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|many|a few|several) (?:years?|months?|weeks?|days?|hours?))\b(?! ago)/i,m=>'for '+m[1],"Süre söylerken for, başlangıç noktası söylerken since kullanılır."],
 [/(?:^|[.!?]\s+)(if (?:i|you|he|she|it|we|they)) (would|will) (\w+)/i,m=>m[1]+' ...',"If'li parçada would / will olmaz. Hayal için geçmiş (If I had), gerçek ihtimal için geniş zaman (If I have) kullan."],
 [/\b(we|you|they) was\b/i,m=>m[1]+' were',"we / you / they ile were kullanılır."],
 [/\bpeople is\b/i,()=>'people are',"people çoğuldur, are ile kullanılır."],
 [/\b(i am|i'm|he is|she is|we are|they are|you are) (agree|want|know|need|go|get|understand|think|live|work|wake|make|feel|have)\b/i,m=>{const p=m[1].split(/[ ']/)[0];return p+' '+(/^s?he$/i.test(p)?third(m[2].toLowerCase()):m[2])},"Geniş zamanda am / is / are araya girmez, fiil tek başına yeter."],
 [/\b(can|must|should|would|could|might) to (\w+)\b/i,m=>m[1]+' '+m[2],"can, should, would gibi yardımcılardan sonra to gelmez."],
 [/\b(i|we|you|they)(?: have|'ve) (\w+ed)\b([^.!?]{0,40}?)\b(yesterday|last (?:night|week|month|year))\b/i,m=>m[1]+' '+m[2]+m[3]+m[4],"Bitmiş bir zaman söylediğinde (yesterday, last week) have kullanılmaz."],
 [/(?:(\w+) )?\b(he|she) (like|want|make|have|know|say|think|work|live|love|need|get|come|take|sleep|drink|eat|cook|feel|look|talk|help)\b/i,m=>/^(does|did|can|could|will|would|should|must|may|might|let|make|makes|made|help|helped|see|saw|hear|heard|and|or|do|if|that)$/i.test(m[1]||'')?null:(m[1]?m[1]+' ':'')+m[2]+' '+third(m[3].toLowerCase()),"Geniş zamanda he / she ile fiile -s eklenir."],
 [/\bmarried with\b/i,()=>'married to',"'ile evli' derken with değil, to kullanılır."],
 [/\bdiscuss about\b/i,()=>'discuss',"discuss zaten 'hakkında konuşmak' demek, about almaz."],
 [/\bexplain (me|him|us|them)\b/i,m=>'explain to '+m[1],"Birine açıklamak: explain to someone."],
 [/\bsaid (me|him|us|them)\b/i,m=>'told '+m[1],"Kime söylediğini belirtiyorsan told kullan: told me."]
];
function localCheck(t){const s=t.replace(/[’]/g,"'"),out=[];
  for(const[re,f,why]of RULES){const g=new RegExp(re.source,'gi');let m;while(m=g.exec(s)){const a=f(m);if(a){const b=m[0].replace(/^[.!?\s]+/,'');out.push({before:b,after:a,why,i:m.index+m[0].length-b.length,fix:!a.includes('...')});break}}}
  return out}
async function webCheck(t){const c=new AbortController(),k=setTimeout(()=>c.abort(),9000);
  try{const r=await fetch('https://api.languagetool.org/v2/check',{method:'POST',signal:c.signal,body:new URLSearchParams({text:t,language:'en-US',disabledCategories:'TYPOGRAPHY,CASING,PUNCTUATION,STYLE,REDUNDANCY'})});
    if(!r.ok)throw 0;const j=await r.json();
    return j.matches.filter(m=>m.replacements.length).map(m=>({before:t.substr(m.offset,m.length),after:m.replacements[0].value,typo:m.rule.category.id==='TYPOS',i:m.offset,fix:true}))
      .filter(m=>!(m.typo&&/^[A-ZÇĞİÖŞÜ]/.test(m.before))&&m.before.toLowerCase()!==m.after.toLowerCase())
      .map(m=>({...m,why:m.typo?'Yazılışı farklı olabilir.':'Burada dil bilgisi takılıyor olabilir.'}))}
  finally{clearTimeout(k)}}
async function checkText(t){const a=localCheck(t);let w=[],offline=false;try{w=await webCheck(t)}catch{offline=true}
  for(const x of w)if(!a.some(y=>x.i<y.i+y.before.length&&y.i<x.i+x.before.length))a.push(x);
  return{notes:a.slice(0,3),offline}}
