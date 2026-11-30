export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export const smooth=p=>{p=clamp(p);return p*p*(3-2*p)};
export function sceneProgress(top,height,viewport,stickyTop=0){return clamp((stickyTop-top)/Math.max(1,height-viewport))}
export function heroValues(p){const t=smooth(p);return {scale:1-.12*t,radius:36*t,drop:30*t,titleY:-170*t,titleOpacity:1-clamp((p-.12)/.72),videoY:150*t,orbX:80*t,orbY:-200*t,orbRotate:20*t}}
export function projectValues(p,small=false){const t=smooth(p),f=small?.6:1;return {frontX:-85*t*f,frontY:(40-155*t)*f,frontZ:80*t,frontRx:10-12*t,frontRy:-12+18*t,frontRz:-5+8*t,backX:120*t*f,backY:-240*t*f,backRz:13-9*t,textX:-180*t,textY:110*t,captionA:130*t,captionB:-120*t}}
export function cardValues(top,nextTop,viewport){const entry=clamp((viewport*.92-top)/(viewport*.36));const compress=nextTop==null?0:clamp((viewport*.7-nextTop)/(viewport*.6));return {opacity:entry,y:50*(1-smooth(entry)),scale:1-.065*compress,light:1-.23*compress,rx:-3*compress}}
