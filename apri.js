// Decifra il regalo con la chiave che sta solo nel QR, dopo il cancelletto dell’indirizzo.
(async()=>{
 const line=document.querySelector('p'),slot='regalo:'+location.pathname
 let key=location.hash.slice(1)
 try{key=key||localStorage.getItem(slot)||''}catch{}
 if(!key){line.textContent='Inquadra il QR della tua cartolina per aprirlo.';return}
 const base=new URL('.',location.href).href
 const aes=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)),'AES-GCM',false,['decrypt'])
 const open=async name=>{
  const r=await fetch(base+name,{cache:'no-cache'})
  if(!r.ok)throw Error('rete')
  const b=new Uint8Array(await r.arrayBuffer())
  return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},aes,b.slice(12))
 }
 let html
 try{html=new TextDecoder().decode(await open('p.bin'))}
 catch(e){line.textContent=e.name==='OperationError'?'Inquadra di nuovo il QR della cartolina.':'Controlla la connessione e ricarica la pagina.';return}
 try{localStorage.setItem(slot,key)}catch{}
 document.open();document.write(html);document.close()
 const go=document.querySelector('#open'),get=document.querySelector('#get'),note=document.querySelector('.under'),label=go.textContent,name=go.dataset.file
 let file='',busy=false
 go.onclick=async e=>{
  e.preventDefault()
  if(busy)return
  busy=true
  try{
   if(!file){go.textContent=get.textContent='Preparo…';file=URL.createObjectURL(new Blob([await open('a.bin')],{type:'application/vnd.android.package-archive'}))}
   const a=document.createElement('a');a.href=file;a.download=name;document.body.append(a);a.click();a.remove()
   note.textContent='Apri il file scaricato per installare. Se non parte, apri questa pagina con Chrome.'
  }catch{note.textContent='Non riesco a scaricare. Controlla la connessione e riprova.'}
  go.textContent=label;get.textContent='Scarica';busy=false
 }
 const video=document.querySelector('video'),play=document.querySelector('#play')
 try{
  video.src=URL.createObjectURL(new Blob([await open('t.bin')],{type:'video/mp4'}))
  if(play.hidden)video.play().catch(()=>{})
 }catch{}
})()
