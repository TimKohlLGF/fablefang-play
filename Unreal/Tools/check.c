#include "RushVM.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
int main(void){
 FILE *f=fopen("Content/Rush/rules.txt","rb");if(!f)return 1;
 fseek(f,0,SEEK_END);long n=ftell(f);rewind(f);
 char *s=calloc(n+1,1);if(fread(s,1,n,f)!=(size_t)n)return 1;fclose(f);
 void *vm=rr_open();if(!vm)return 1;
 const char *r=rr_eval(vm,s);free(s);
 if(!r||strcmp(r,"undefined")){puts(r?r:"VM error");return 2;}rr_free(vm,r);
 r=rr_eval(vm,"(()=>{let wins=0;for(let i=0;i<48;i++){let g=JSON.parse(Rush.start(i,i%6));if(g.units.length!==8||g.hand.length!==4)throw Error('opening');for(let t=0;t<900&&!g.done;t++){if(t%20===0){let c=g.hand.find(c=>c.cost<=g.mana);if(c)Rush.cast(c.id,t%40?1:5,3.8)}g=JSON.parse(Rush.tick())}if(!g.done)throw Error('timeout '+i);wins+=g.won}return '48 completed, wins '+wins})()");
 puts(r?r:"VM error");int ok=r&&!strncmp(r,"48 completed",12);rr_free(vm,r);rr_close(vm);return !ok;
}
