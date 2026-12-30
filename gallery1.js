// Furniture and Gallery pages: piece numbers, "See it in your room" links, category links, Close while zoomed.
// The page still works without this file.
(function(){
var ROOM='https://shapentra.github.io/fine-custom-woodworking-photos/#',HAS=[6, 9, 10, 13, 15, 21, 27, 29, 32, 44, 51, 53, 55, 57, 63, 70, 71, 73, 77, 78, 83, 84, 88, 92, 93, 95, 105, 107, 108, 109, 110, 111, 115, 118, 119, 120, 121, 131, 132, 133, 135, 137, 138, 139, 140, 144, 145, 146, 151, 153, 158, 159, 163, 166, 170, 171, 174, 175, 177, 178, 184, 186, 187, 189, 191, 192, 196, 197, 199, 200, 201, 205, 206, 207, 208, 210, 214, 219, 267, 278, 282, 290],CSS="#fcw summary b i{display:block;font-style:normal;opacity:.75}div#fcw details:not([open])>summary{padding-bottom:72px}div#fcw details:not([open])>summary b{min-height:72px;-webkit-line-clamp:4}#fcw details[open]>summary b i{display:none}#fcw .rm{display:table;margin:10px 0 0;padding:6px 0;color:#2a241f;text-decoration:underline;text-underline-offset:5px;position:relative;z-index:100003}#fcw .jump{display:flex;flex-wrap:wrap;gap:0 24px;margin:0 0 26px}#fcw .jump a{color:#2a241f;font-size:19px;line-height:46px;text-decoration:underline;text-underline-offset:6px}html body:has(#fcw) div#fcw:has(#zm:checked) details[open]>summary::after{display:block;pointer-events:auto;cursor:pointer}html body:has(#fcw) div#fcw:has(#zm:checked) details[open]>.rm{display:none}";
function go(){
var f=document.getElementById('fcw');if(!f||f.dataset.v2)return;f.dataset.v2=1;
var s=document.createElement('style');s.textContent=CSS;f.prepend(s);
f.querySelectorAll('details[id]').forEach(function(d){
var i=document.createElement('i');i.textContent='No. '+d.id;d.querySelector('summary b').prepend(i);
if(HAS.indexOf(+d.id)>-1){var a=document.createElement('a');a.className='rm';a.href=ROOM+d.id;a.textContent='See it in your room';d.append(a)}});
if(/^\/gallery\/?$/.test(location.pathname)){var n=document.createElement('nav');n.className='jump';n.setAttribute('aria-label','Categories');
f.querySelectorAll('section[id]').forEach(function(c){var a=document.createElement('a');a.href='#'+c.id;a.textContent=c.querySelector('h1').textContent;n.append(a)});
f.querySelector('section').before(n)}
f.addEventListener('click',function(e){if(e.target.localName=='summary')document.getElementById('zm').checked=false});
}
if(document.getElementById('fcw')&&document.readyState!='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
