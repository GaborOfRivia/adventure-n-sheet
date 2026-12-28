import type {TokenMedia} from "./battlemapTokens";

export const minis={guard:"Pajzsos őr",archer:"Íjász",mage:"Mágus"};
export type Mini=keyof typeof minis;
export const miniKeys=Object.keys(minis) as Mini[];

const palettes={
  guard:["#9e3332","#ef7550","#541e27"],
  archer:["#31715b","#8ac674","#153f39"],
  mage:["#57419a","#ae96ee","#2e2458"]
};
export function miniArt(kind:Mini,top:boolean){
  const [cloth,light,shade]=palettes[kind];
  const guard=kind==="guard",mage=kind==="mage";
  const sword='<path d="M17 86L6 22 11 8 18 21 24 85Z" fill="#cadadd"/><path d="M11 14L21 82 16 24Z" fill="#70859a" stroke="none"/><path d="M5 83L34 78 35 85 6 90Z" fill="#e1ae50"/>';
  const staff='<path d="M16 141L13 34" stroke="#382533" stroke-width="8"/><path d="M16 141L13 34" stroke="#cd9950" stroke-width="4"/><path d="M14 43L3 25 13 5 25 25Z" fill="#47bbdc"/><path d="M13 8L10 25 14 35 21 24Z" fill="#c6ffff" stroke="none"/>';
  const bow='<path d="M86 10Q116 57 87 108" fill="none" stroke="#39261f" stroke-width="9"/><path d="M86 10Q116 57 87 108" fill="none" stroke="#d59948" stroke-width="4"/><path d="M86 10L47 63 87 108" fill="none" stroke="#f2d89c" stroke-width="1.7"/>';
  const shield='<path d="M58 70L82 60 105 70 102 104 82 121 62 105Z" fill="#dab267"/><path d="M64 74L82 67 99 74 97 100 82 113 68 101Z" fill="#882639"/><path d="M82 72L87 85 96 89 87 94 82 107 77 94 68 89 77 85Z" fill="#ffe2a0" stroke="none"/>';
  const helm='<path d="M33 43Q29 19 54 16Q79 17 75 43L69 56 39 56Z" fill="url(#steel)"/><path d="M36 35L54 40 72 35 68 44 58 45 55 56 51 56 49 45 39 43Z" fill="#242534"/><path d="M52 16Q62 0 84 9L72 23Q68 14 56 24Z" fill="#ce4940"/>';
  const hood='<path d="M30 50Q28 21 54 12Q78 21 77 50L55 64Z" fill="url(#fabric)"/><path d="M38 43Q43 30 55 29L70 43 63 54 53 60 43 53Z" fill="#3c2931"/><path d="M44 43L51 45M58 45L64 42" stroke="#ffe0a2" stroke-width="3"/>';
  const hat='<path d="M21 36L38 27 53 4 73 9 60 13 73 29 85 38Q55 47 21 36Z" fill="url(#fabric)"/><path d="M39 28L70 29" stroke="#ebbf65" stroke-width="5"/><path d="M41 49L53 55 67 49 61 68 50 78Z" fill="#d2dfdf"/>';
  const base='<ellipse cx="54" cy="146" rx="49" ry="15" fill="#33232a"/><ellipse cx="54" cy="141" rx="49" ry="15" fill="#c39b58"/><ellipse cx="54" cy="139" rx="45" ry="12" fill="#4a4540"/><path d="M17 142Q50 157 91 142" stroke="#a9a08c" fill="none"/>';
  const body='<path d="M33 56L21 134 50 125 86 137 74 56Z" fill="'+shade+'"/><path d="M35 105L29 137 46 138 54 111 63 138 81 138 72 103Z" fill="#50342a"/><path d="M24 64L43 50 67 50 85 64 73 97 83 119 51 127 26 116 36 94Z" fill="url(#fabric)"/><path d="M38 59L67 87M71 57L39 89" stroke="#8c5637" stroke-width="7"/><path d="M34 91H74" stroke="#352931" stroke-width="10"/><path d="M47 85H61V97H47Z" fill="#e6bf6e"/><path d="M44 101L40 116M64 101L69 115" stroke="'+light+'" fill="none"/><path d="M31 60L15 79 21 95 39 75M76 58L93 76 87 91 69 75" fill="'+cloth+'"/>';
  const overhead='<ellipse cx="54" cy="59" rx="48" ry="45" fill="#211c24" stroke="#d2a35a"/><path d="M19 48L10 85 43 97 78 94 97 81 86 49Z" fill="url(#fabric)"/><path d="M25 67L34 90M76 65L71 88" stroke="'+light+'"/><path d="M18 61L16 26 29 23 38 53H72L79 25 93 27 90 61Z" fill="#775034"/><ellipse cx="54" cy="56" rx="40" ry="20" fill="'+(guard?"url(#steel)":cloth)+'"/><circle cx="54" cy="48" r="22" fill="'+(guard?"url(#steel)":"url(#fabric)")+'"/><path d="M42 35L54 29 66 35" fill="none" stroke="#ffdfa1" stroke-width="4"/>';
  const glove=(x:number,y:number)=>'<g transform="translate('+x+' '+y+')"><path d="M-6 -4L-1 -7 6 -4 7 3 2 7 -6 5Z" fill="#9d6642"/><path d="M-4 -1H5M-4 2H5" stroke="#573426" stroke-width="1.4"/></g>';
  const arms='<path d="M24 80L16 88M82 79L93 91" stroke="#4a2d24" stroke-width="10"/>';
  const drawnBow='<path d="M25 83L45 77M85 79L96 78" stroke="#53372b" stroke-width="12"/><g transform="translate(-1 15) scale(.96)">'+bow.replace("47 63","47 65")+'</g><path d="M40 77L105 77" stroke="#d3ae70" stroke-width="3"/><path d="M107 77L98 72 98 82Z" fill="#d4dadd"/>'+glove(45,77)+glove(96,77);
  const figure=top?overhead+(guard?'<path d="M14 54L8 9 16 3 21 52Z" fill="#d6e0e2"/><path d="M68 20L99 13 103 43 72 50Z" fill="#a93835" stroke="#e8bd68"/><path d="M54 46L50 81 63 88 60 46Z" fill="#d94b40"/>':mage?'<circle cx="54" cy="49" r="26" fill="url(#fabric)"/><path d="M38 44L57 34 71 78 52 63Z" fill="'+light+'"/><circle cx="19" cy="22" r="11" fill="#84edff"/>':'<g transform="translate(-5 106) rotate(-90)">'+bow+'</g>'):base+body+(guard?arms+helm+sword+glove(20,88)+shield:mage?arms+hood+hat+staff+glove(14,89)+glove(92,91):drawnBow+hood);
  const height=top?108:164;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="324" height="${height*3}" viewBox="0 0 108 ${height}"><defs>
    <linearGradient id="fabric" x2=".95" y2=".38"><stop stop-color="${light}"/><stop offset=".46" stop-color="${cloth}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
    <linearGradient id="steel"><stop stop-color="#647784"/><stop offset=".38" stop-color="#eef0de"/><stop offset=".56" stop-color="#9fb4ba"/><stop offset="1" stop-color="#47536a"/></linearGradient>
    </defs><g stroke="#251e28" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${figure}</g></svg>`;
}

export const miniUrl=(kind:Mini,top:boolean)=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(miniArt(kind,top));

// Rasterize once at placement so local saves and transfers use ordinary token media.
async function imageFor(kind:Mini,top:boolean):Promise<TokenMedia>{
  const image=new Image();
  image.src=miniUrl(kind,top);
  await image.decode();
  const canvas=document.createElement("canvas");
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const ctx=canvas.getContext("2d");
  if(!ctx)throw Error("Canvas unavailable");
  ctx.drawImage(image,0,0);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!blob)throw Error("No token image");
  return {blob,name:minis[kind]+(top?"-2D.png":"-mini.png"),kind:"image"};
}
export async function miniPair(kind:Mini){
  const [top,standee]=await Promise.all([imageFor(kind,true),imageFor(kind,false)]);
  return {top,standee};
}
