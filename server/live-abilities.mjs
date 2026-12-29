// Special attacks mirror the offline specialHit rules at ranked level 1.
// Explicit state/context only: no local saves, client values or random damage.
export function specialAttack(g,u,v,foes,d,ctx){
 const {harm:hit,heal,pulse,player,roster}=ctx,id=u.id,n=u.duels=(u.duels||0)+1,dir=u.side?-1:1
 const friends=g.units.filter(a=>a.side===u.side&&a.h>0&&a!==u),here=friends.filter(a=>a.l===u.l)
 const close=r=>foes.filter(a=>Math.abs(a.x-v.x)<=r)
 const harm=(a,k)=>{if(!a)return;if(a===v)d+=k;else hit(a,k,u)}
 const shield=(a,k)=>{if(a)a.ward=Math.max(a.ward||0,k)}
 const burn=(a,k,count,step)=>{a.ticks||=[];for(let i=1;i<=count;i++)a.ticks.push({t:step*i,d:k,color:roster[id].color})}
 const freeze=(a,t)=>a.ice=Math.max(a.ice||0,t)
 const push=(a,x)=>{a.x=Math.max(220,Math.min(1316,a.x+dir*x))}
 const weak=arr=>arr.filter(a=>a.h<a.max).sort((a,b)=>a.h/a.max-b.h/b.max||a.uid-b.uid)[0]
 switch(id){
 case 0:if(n===1)u.cd-=.38;break
 case 1:if(Math.abs(u.x-v.x)>170)d+=6;break
 case 2:if(n%3===0)push(v,22);break
 case 10:if(n===1)d+=Math.min(9,here.length*3);break
 case 17:if(u.blocks===2&&!u.riposte){u.riposte=true;d+=9}break
 case 3:close(130).filter(a=>a!==v).forEach(a=>harm(a,10));break
 case 4:if(n===1)push(v,38);break
 case 5:if(n%2===0)freeze(v,.32);break
 case 6:close(130).filter(a=>a!==v).forEach(a=>harm(a,10));burn(v,4,1,.48);break
 case 7:if(n%2===0)heal(u,8);break
 case 8:if(n%3===0)d*=2;break
 case 9:v.cd=Math.max(v.cd,Math.min(1.4,v.cd+.34));break
 case 11:if(u.reborn)d+=4;break
 case 12:if(n===1)d*=2;break
 case 13:if(n%3===0)freeze(v,1.2);break
 case 14:heal(here.filter(a=>a.h<a.max).sort((a,b)=>a.h-b.h)[0],13);break
 case 15:heal(u,7);break
 case 16:if(n%3===0)d+=18;break
 case 18:close(150).filter(a=>a!==v).slice(0,3).forEach(a=>harm(a,5));break
 case 19:harm(foes.find(a=>a!==v),9);break
 case 20:if(v.h>.8*v.max)d+=10;break
 case 21:if(n%3===0)close(125).forEach(a=>push(a,40));break
 case 22:if(n%2===0)burn(v,12,1,.3);break
 case 23:if(v.ice>0)d+=8;if(n%3===0)freeze(v,.65);break
 case 24:burn(v,2,3,.3);break
 case 25:burn(v,4,1,.6);v.slow=1.5;break
 case 26:if(u.h<.4*u.max)d+=12;break
 case 27:here.filter(a=>Math.abs(a.x-u.x)<165).forEach(a=>heal(a,5));break
 case 28:if(close(175).length===1)d+=9;break
 case 29:if(n%3===0)here.filter(a=>Math.abs(a.x-u.x)<180).forEach(a=>a.cd=Math.max(0,a.cd-.45));break
 case 30:if(n===1)shield(u,16);break
 case 31:if(n%2===0)close(160).slice(0,2).forEach(a=>a.cd+=.28);break
 case 32:foes.filter(a=>a!==v).slice(0,2).forEach(a=>harm(a,7));break
 case 33:if(n%3===0){const own=player(u.owner),enemy=player(v.owner),k=Math.max(0,Math.min(.35,enemy.mana,10-own.mana));own.mana+=k;enemy.mana-=k}break
 case 34:if(v.h<.3*v.max)d+=15;break
 case 35:shield(weak(here),8);break
 case 36:if(n===1)close(150).forEach(a=>harm(a,12));break
 case 37:v.root=1.6;push(v,-Math.min(20,Math.max(0,dir*(v.x-u.x)-42)));break
 case 38:if(n%3===0)close(130).forEach(a=>burn(a,5,4,.24));break
 case 39:d+=Math.min(16,4*here.filter(a=>Math.abs(a.x-u.x)<185).length);break
 case 40:if(n%2===0)for(let l=0;l<3;l++)heal(weak(friends.filter(a=>a.l===l)),8);break
 case 41:if(n%3===0)foes.forEach(a=>harm(a,11));break
 case 42:if(n%3===0)v.cd=Math.max(1.25,v.cd);break
 case 43:if(n%4===0)foes.forEach(a=>freeze(a,.8));break
 case 44:if(n%3===0)for(let l=0;l<3;l++)harm(g.units.filter(a=>a.h>0&&a.l===l&&a.side!==u.side).sort((a,b)=>dir*(a.x-b.x))[0],13);break
 case 45:if(n%2===0)[u,...here].filter(a=>Math.abs(a.x-u.x)<140).forEach(a=>shield(a,6));break
 case 46:if(n%3===1)d+=12;else if(n%3===2)[u,...friends].forEach(a=>heal(a,10));else foes.forEach(a=>freeze(a,.45));break
 }
 if(v.id===2&&v.h<v.max/2)d=Math.max(0,d-5)
 if(v.id===17&&(v.blocks||0)<2){v.blocks=(v.blocks||0)+1;d=Math.round(d*.5)}
 if(foes.some(a=>a.id===10&&a!==v&&Math.abs(a.x-v.x)<175))d=Math.round(d*.7)
 if(v.ward){const block=Math.min(v.ward,d);v.ward-=block;d-=block}
 return Math.max(0,d)
}
