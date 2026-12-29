// Üst menü (hamburger) ve ⋮ paylaşım menüsü: hangi sekme açıksa onun linki ve PDF'i paylaşılır.
(function(){var hb=document.getElementById('hbtn'),nl=document.getElementById('navLinks');if(!hb||!nl)return;
function setOpen(o){nl.classList.toggle('open',o);hb.setAttribute('aria-expanded',o?'true':'false');hb.textContent=o?'✕':'☰'}
hb.addEventListener('click',function(e){e.stopPropagation();setOpen(!nl.classList.contains('open'))});
nl.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.id!=='moreBtn'&&!a.closest('.mm'))setOpen(false)});
document.addEventListener('click',function(e){if(nl.classList.contains('open')&&!nl.contains(e.target)&&e.target!==hb)setOpen(false)});
})();
(function(){var mb=document.getElementById('moreBtn'),mm=document.getElementById('moreMenu');if(!mb)return;
var E=location.pathname.indexOf('/cv/emel')===0;
var AD=E?'Emel Ezgi Erbaş':'Hakan Erbaş';
var U=E?'https://cv.wizaicorp.com/cv/emel/':'https://cv.wizaicorp.com/';
function L(){return(document.documentElement.getAttribute('data-lang')||'tr')==='en';}
function T(){return AD+' – CV';}
function shareText(){if(E)return AD+(L()?' – CV':' – Özgeçmiş');return L()?'Hakan Erbaş – Biomedical Engineer, CV and apps':'Hakan Erbaş – Biyomedikal Mühendisi, CV ve uygulamalarım';}
function pdfPath(){var cv=document.getElementById('dlCv');return cv.getAttribute('href');}
function pdfName(){return pdfPath().split('/').pop();}
function close(){mm.classList.remove('open')}
function toast(t){var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#12354a;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px system-ui;z-index:60';document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
function copy(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(U).then(function(){toast(L()?'Link copied ✓':'Link kopyalandı ✓')},function(){prompt(L()?'Copy link:':'Linki kopyala:',U)})}else{prompt(L()?'Copy link:':'Linki kopyala:',U)}}
function link(){if(navigator.share){navigator.share({title:T(),text:shareText(),url:U}).catch(function(){})}else{copy()}}
function pdf(){fetch(pdfPath()).then(function(r){return r.blob()}).then(function(bl){var f=new File([bl],pdfName(),{type:'application/pdf'});
if(navigator.canShare&&navigator.canShare({files:[f]})){return navigator.share({files:[f],title:T()}).catch(function(){})}
toast(L()?'This device cannot share PDFs, sharing link instead':'Bu cihaz PDF paylaşmayı desteklemiyor, link paylaşılıyor');link()}).catch(function(){toast(L()?'Could not open PDF':'PDF açılamadı');})}
mb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();mm.classList.toggle('open')});
document.addEventListener('click',function(e){if(!mm.contains(e.target))close()});
mm.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var k=a.getAttribute('data-a');if(k){e.preventDefault();close();if(k==='link')link();else if(k==='copy')copy();else if(k==='pdf')pdf();else if(k==='print')window.print();}else{close()}});
})();
