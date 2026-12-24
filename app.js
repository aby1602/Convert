import {convert,formats} from './convert.js'
const $=s=>document.querySelector(s), paths={
moon:'M21 13A9 9 0 1 1 11 3A7 7 0 0 0 21 13Z',lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',plus:'M12 4V20M4 12H20',x:'M6 6L18 18M18 6L6 18',right:'M9 6L15 12L9 18',down:'M7 10L12 15L17 10',
doc:'M5 2H14L19 7V22H5ZM14 2V8H19M9 12H15M9 16H15',img:'M3 4H21V20H3ZM3 17L9 11L14 16L17 13L21 17M15 8h1v1h-1z',sheet:'M3 4H21V20H3ZM3 9H21M3 14H21M9 9V20M15 9V20',sound:'M9 17V6L20 3V15M9 17a3 3 0 1 0 0 .1M20 15a3 3 0 1 0 0 .1',pdf:'M4 19C1 16 21 10 21 15S7 7 12 3S9 23 4 19Z',lines:'M4 6H19M4 11H19M4 16H14'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
$('.art').innerHTML=['DOCX','PDF','JPG'].map((s,i)=>'<div class=paper>'+icon(['lines','pdf','img'][i])+'<b><span>'+s+'</span></b></div>').join('')
paths.sun='M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5L20 20M4 20l1.5-1.5M18.5 5.5L20 4'
$('#theme').innerHTML=icon('sun');$('#theme').onclick=()=>{$('#theme').innerHTML=icon(document.body.classList.toggle('dark')?'sun':'moon')}
$('#trust').innerHTML=icon('lock')+'Files stay on your device. No uploads or sign-up.'
$('#pick').innerHTML=icon('plus')+'Choose files'
const dialog=$('dialog'),input=$('#input'),go=$('#go'),rows=$('#rows')
function show(title,html){$('#title').textContent=title;$('#info').innerHTML=html;dialog.showModal()}
$('#closeBtn').innerHTML=icon('x');$('#closeBtn').onclick=()=>dialog.close()
document.querySelectorAll('.privacy').forEach(b=>b.onclick=()=>show('Your files stay local','<p>Convert reads and converts files in this tab. It has no file server, conversion history or analytics. Only Download saves a result.</p><p>Clear all or close the tab to release files and temporary results. Your browser manages memory, downloads and their history. The hosting provider handles ordinary page requests.</p>'))
document.querySelectorAll('.formats').forEach(b=>b.onclick=()=>show('Supported formats',Object.entries(formats).map(([name,[src,dst]])=>'<b>'+name+'</b><p>'+src.toUpperCase()+'<br>Convert to '+dst.toUpperCase()+'</p>').join('')+'<p>Same-format outputs are excluded. Word layouts can shift. Slides, OpenDocument text and HTML use text extraction. Spreadsheet PDFs use plain rows. CSV, TSV and JSON exports use the first sheet. Generated PDFs contain page images. PDF to Word and Word to HTML transfer text only. PDF text requires selectable text. Animated images use one frame. Audio decoding depends on your browser.</p>'))
let files=[],busy=false,preset
const badge=(k,c)=>'<i style="color:'+c+'">'+icon(k)+'</i>'
for(const [a,b,k,c] of [['Word','PDF','doc','#367afa'],['PDF','JPG','pdf','#f74a57'],['JPG','PNG','img','#14aa7e'],['PNG','JPG','img','#9356ec'],['Excel','PDF','sheet','#17a569'],['MP4','MP3','sound','#ee862d']]){
let tile=document.createElement('button');tile.className='tile';tile.innerHTML=badge(k,c)+a+' to '+b+icon('right');tile.onclick=()=>choose(({Word:'docx',Excel:'xlsx xls',JPG:'jpeg jpg'})[a]||a.toLowerCase(),b.toLowerCase());$('#popular').append(tile)}
function choose(src,dst){if(busy)return;preset={src,dst};input.accept=(src||Object.values(formats).map(v=>v[0]).join(' ')).split(' ').map(x=>'.'+x).join(',');input.click()}
$('#pick').onclick=$('#add').onclick=()=>choose()
input.onchange=()=>{add(input.files,preset);input.value=''}
for(let e of ['dragover','drop','dragleave'])window.addEventListener(e,event=>{event.preventDefault();$('#box').classList.toggle('hover',e==='dragover');if(e==='drop')add(event.dataTransfer.files)})
function add(list,p){
if(busy)return
let errors=[]
for(let f of list){
let ext=f.name.split('.').pop().toLowerCase(),group=Object.values(formats).find(([s])=>s.split(' ').includes(ext))
if(!group){errors.push(f.name);continue}
let opts=group[1].split(' ').filter(o=>o!==ext&&!(ext==='jpeg'&&o==='jpg'))
files.push({f,ext,opts,to:p?.src?.split(' ').includes(ext)?p.dst:opts[0]})
}
$('#error').hidden=!errors.length;$('#error').textContent='Unsupported file type. Check View all formats. '+errors.join(', ');render()
}
function release(r){if(r.url)URL.revokeObjectURL(r.url);if(r.downloadURL)URL.revokeObjectURL(r.downloadURL);r.downloadURL=null;r.blob=r.url=r.msg=null}
function reset(){files.forEach(release);files=[];$('#error').hidden=true;render()}
$('#clear').onclick=reset;window.addEventListener('pagehide',reset)
function render(){
$('#empty').hidden=!!files.length;$('#queue').hidden=!files.length;rows.replaceChildren()
for(let r of files){
let row=document.createElement('div');row.className='row';row.innerHTML=badge('doc','#7451fb')+'<div class=name></div><div class=sel><select aria-label="Output format"></select>'+icon('down')+'</div><button aria-label="Remove file">'+icon('x')+'</button>'
let name=row.querySelector('.name'),status=document.createElement('small');name.textContent=r.f.name;name.append(status);status.textContent=r.msg||Math.ceil(r.f.size/1024)+' KB'+(r.to==='pdf'&&['pptx','odt','html','htm'].includes(r.ext)?' · Text only':'')
let s=row.querySelector('select');for(let o of r.opts)s.add(new Option(o.toUpperCase(),o));s.value=r.to;s.onchange=()=>{release(r);r.to=s.value;render()}
let del=row.querySelector('button');del.onclick=()=>{release(r);files=files.filter(x=>x!==r);render()}
if(r.url){
name.firstChild.textContent=r.output
let actions=document.createElement('div');actions.className='actions'
let link=document.createElement('a');link.href=r.downloadURL;link.download=r.output;link.className='download';link.textContent='Download'
link.onclick=()=>{status.textContent='Check your browser’s downloads. If blocked, open the site in a separate browser tab.'}
actions.append(link)
function option(label,fn){let b=document.createElement('button');b.className='link';b.textContent=label;b.onclick=async()=>{try{await fn()}catch(e){status.textContent=e.name==='AbortError'?'Cancelled · Ready to download':'Save unavailable here. Open this site in your browser and try Download.'}};actions.append(b)}
if(window.showSaveFilePicker && window.self===window.top)option('Save as…',async()=>{
let handle=await window.showSaveFilePicker({suggestedName:r.output})
let writable=await handle.createWritable();await writable.write(r.blob);await writable.close();status.textContent='Saved to device'
})
let file=new File([r.blob],r.output,{type:r.blob.type})
if(navigator.canShare?.({files:[file]}))option('Share…',()=>navigator.share({files:[file]}))
if(!['html','xml'].includes(r.output.split('.').pop()))option('Open',()=>{let a=document.createElement('a');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.click();status.textContent='Use your browser’s Save or Share menu to keep the file.'})
row.insertBefore(actions,del)}
rows.append(row)}
document.querySelectorAll('#queue button,select,.tile').forEach(b=>b.disabled=busy)
go.hidden=files.every(r=>r.url);go.textContent=busy?'Converting…':files.length>1?'Convert all':'Convert'
}
go.onclick=async()=>{busy=true;for(let r of files){if(r.url)continue;r.msg='Converting…';render()
try{let [blob,ext]=await convert(r.f,r.ext,r.to);if(!files.includes(r))break;r.blob=blob;r.downloadURL=URL.createObjectURL(blob.slice(0,blob.size,'application/octet-stream'));r.url=URL.createObjectURL(blob);r.output=r.f.name.replace(/\.[^.]+$/,'')+'.'+ext;r.msg='Ready · '+Math.ceil(blob.size/1024)+' KB'+(ext==='zip'?' · ZIP':'')}
catch(e){r.msg=e.user||'Could not read this file. Check its format or try a smaller file.'}}
busy=false;render()}
