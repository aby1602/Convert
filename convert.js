export const formats={
Word:['docx','pdf txt html'],Documents:['odt pptx html htm','pdf txt'],Text:['txt md log xml','pdf docx html txt'],Images:['jpg jpeg png webp bmp gif avif svg ico','png jpg webp pdf'],PDF:['pdf','jpg png txt docx'],Spreadsheets:['xlsx xls ods csv tsv','pdf csv xlsx ods json tsv'],Data:['json','csv xlsx pdf txt'],Audio:['mp3 wav flac ogg m4a aac webm mp4 opus','mp3 wav']}
const fail=user=>{throw {user}},esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),blob=(data,type)=>new Blob([data],{type}),bytes=async b=>new Uint8Array(await b.arrayBuffer())
function canvas(w,h){if(w*h>42000000||!w||!h)fail('Image size unsupported. Try a smaller image.');let c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
async function encode(c,t){let mime='image/'+(t==='jpg'?'jpeg':t),out=await new Promise(res=>c.toBlob(res,mime,.94));if(out?.type!==mime)fail('This browser cannot encode '+t.toUpperCase());return out}
function pdf(){return new jspdf.jsPDF({compress:true,unit:'pt'})}
function page(p,c,full=false){
let w=c.width,h=c.height;if(full)p.addPage([w*.75,h*.75],w>h?'l':'p')
let W=p.internal.pageSize.width,H=p.internal.pageSize.height,s=Math.min(W/w,H/h)
p.addImage(c.toDataURL('image/jpeg',.95),'JPEG',(W-w*s)/2,(H-h*s)/2,w*s,h*s)}
function textPDF(text){
let p=pdf(),c=canvas(1190,1684),g=c.getContext('2d'),y=0
function start(){g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='#111';g.font='23px sans-serif';y=90}
function line(s){if(y>1610){page(p,c);p.addPage();start()}g.fillText(s,70,y);y+=34}
start();for(let l of text.replaceAll('\r','').split('\n')){let s='';for(let word of l.split(/(\s+)/)){if(g.measureText(s+word).width>1045){if(s)line(s);s='';for(let ch of word){if(g.measureText(s+ch).width>1045){line(s);s=''}s+=ch}}else s+=word}line(s)}page(p,c);return p.output('blob')}
function doc(text){
let pack={},put=(k,v)=>pack[k]=fflate.strToU8(v)
put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
put('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
put('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+text.split(/\r?\n/).map(s=>'<w:p><w:r><w:t xml:space="preserve">'+esc(s)+'</w:t></w:r></w:p>').join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:left="1080" w:right="1080" w:bottom="1080"/></w:sectPr></w:body></w:document>')
return blob(fflate.zipSync(pack),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
async function word(f){
let host=document.createElement('div');host.style.cssText='position:fixed;left:-20000px;top:0;color:black;background:white';document.body.append(host)
try{await docx.renderAsync(f,host,undefined,{inWrapper:false,renderAltChunks:false,ignoreFonts:true,useBase64URL:true});let p=pdf(),pages=host.querySelectorAll('section.docx');if(!pages.length)throw Error()
for(let el of pages){let c=await html2canvas(el,{scale:1.6,logging:false,height:el.scrollHeight});page(p,c,true)}p.deletePage(1);return p.output('blob')}finally{host.remove()}}
async function readPDF(f,t){
let lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
let task=lib.getDocument({data:await bytes(f),isEvalSupported:false,useSystemFonts:true}),images={},pages=[]
try{let d=await task.promise
for(let n=1;n<=d.numPages;n++){let pg=await d.getPage(n)
if(['txt','docx'].includes(t)){pages.push((await pg.getTextContent()).items.map(i=>i.str+(i.hasEOL?'\n':' ')).join(''))}
else{let viewport=pg.getViewport({scale:2}),c=canvas(viewport.width,viewport.height);await pg.render({viewport,canvasContext:c.getContext('2d')}).promise;let out=await encode(c,t);if(d.numPages===1)return [out,t];images['page-'+n+'.'+t]=await bytes(out)}pg.cleanup()}
if(!pages.length)return [blob(fflate.zipSync(images,{level:0}),'application/zip'),'zip']
let text=pages.join('\n\n');if(!text.trim())fail('No selectable text found. Try JPG or PNG for scanned pages.');return [t==='txt'?blob(text,'text/plain'):doc(text),t]
}finally{await task.destroy()}}
async function audio(f,t){
let ac=new AudioContext({sampleRate:44100}),a
try{a=await ac.decodeAudioData(await f.arrayBuffer())}catch{fail('No supported audio track found in this browser.')}finally{await ac.close()}
let n=Math.min(2,a.numberOfChannels),ch=Array.from({length:n},(_,i)=>Int16Array.from(a.getChannelData(i),v=>Math.max(-1,Math.min(1,v))*32767))
if(t==='mp3'){let {Mp3Encoder}=await import('./lamejs.js'),enc=new Mp3Encoder(n,44100,160),blocks=[]
for(let i=0;i<a.length;i+=1152)blocks.push(enc.encodeBuffer(...ch.map(c=>c.subarray(i,i+1152))))
return new Blob([...blocks,enc.flush()],{type:'audio/mpeg'})}
let size=a.length*n*2,v=new DataView(new ArrayBuffer(44+size));function str(i,s){for(let x of s)v.setUint8(i++,x.charCodeAt(0))}
str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');for(let [i,x] of [[4,size+36],[16,16],[24,44100],[28,88200*n],[40,size]])v.setUint32(i,x,true)
for(let [i,x] of [[20,1],[22,n],[32,n*2],[34,16]])v.setUint16(i,x,true)
for(let i=0,k=44;i<a.length;i++)for(let c of ch){v.setInt16(k,c[i],true);k+=2}return blob(v.buffer,'audio/wav')}
export async function convert(f,e,t){
let has=k=>formats[k][0].split(' ').includes(e),text=''
if(has('Audio'))return [await audio(f,t),t]
if(e==='pdf')return readPDF(f,t)
if(has('Images')){
let im=new Image(),url=URL.createObjectURL(f)
try{im.src=url;await im.decode();let c=canvas(im.naturalWidth,im.naturalHeight),g=c.getContext('2d');if(['jpg','pdf'].includes(t)){g.fillStyle='white';g.fillRect(0,0,c.width,c.height)}g.drawImage(im,0,0)
if(t==='pdf'){let p=pdf();page(p,c);return [p.output('blob'),t]}return [await encode(c,t),t]}finally{URL.revokeObjectURL(url)}}
if(has('Spreadsheets')||e==='json'&&['csv','xlsx'].includes(t)){
let u=XLSX.utils,w
if(e==='json'){let a=JSON.parse(await f.text());if(!Array.isArray(a)||!a.length||a.some(x=>!x||typeof x!=='object'))fail('Use a JSON array of rows.');w=u.book_new();u.book_append_sheet(w,Array.isArray(a[0])?u.aoa_to_sheet(a):u.json_to_sheet(a))}
else w=XLSX.read(await f.arrayBuffer(),{type:'array',cellFormula:false})
let sheet=w.Sheets[w.SheetNames[0]]
if(t==='pdf')return [textPDF(w.SheetNames.map(k=>k+'\n'+u.sheet_to_csv(w.Sheets[k],{FS:'    '})).join('\n\n')),t]
if(t==='json')return [blob(JSON.stringify(u.sheet_to_json(sheet),null,2),'application/json'),t]
if(['csv','tsv'].includes(t))return [blob(u.sheet_to_csv(sheet,{FS:t==='csv'?',':'\t'}),'text/plain'),t]
return [blob(XLSX.write(w,{bookType:t,type:'array'}),'application/octet-stream'),t]}
if(e==='docx'){
if(t==='pdf')return [await word(f),t]
text=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value
}else if(['odt','pptx'].includes(e)){
let z=fflate.unzipSync(await bytes(f),{filter:x=>e==='odt'?x.name==='content.xml':/^ppt\/slides\/slide\d+\.xml$/.test(x.name)})
text=Object.keys(z).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(k=>Array.from(new DOMParser().parseFromString(fflate.strFromU8(z[k]),'application/xml').getElementsByTagNameNS('*','p'),x=>x.textContent).join('\n')).join('\n\n')
}else{text=await f.text();if(e==='html'||e==='htm'){let d=new DOMParser().parseFromString(text,'text/html');d.querySelectorAll('style,script,noscript').forEach(x=>x.remove());d.querySelectorAll('div,p,br,li,h1,h2,h3').forEach(x=>x.append('\n'));text=d.body.textContent}}
if(!text.trim())fail('No readable text found.')
return [t==='pdf'?textPDF(text):t==='docx'?doc(text):t==='html'?blob('<!doctype html><meta charset=utf-8><pre style="white-space:pre-wrap">'+esc(text)+'</pre>','text/html'):blob(text,'text/plain'),t]}
