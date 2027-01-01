#include "RushVM.h"
#include "QJS/quickjs.h"
#include <string.h>
void *rr_open(void){
 JSRuntime *rt=JS_NewRuntime();
 if(!rt)return NULL;
 JS_SetMemoryLimit(rt,32*1024*1024);
 JS_SetMaxStackSize(rt,512*1024);
 JSContext *ctx=JS_NewContext(rt);
 if(!ctx)JS_FreeRuntime(rt);
 return ctx;
}
const char *rr_eval(void *vm,const char *source){
 JSContext *ctx=vm;
 JSValue v=JS_Eval(ctx,source,strlen(source),"Rush",JS_EVAL_TYPE_GLOBAL);
 if(JS_IsException(v))v=JS_GetException(ctx);
 const char *s=JS_ToCString(ctx,v);
 JS_FreeValue(ctx,v);
 return s;
}
void rr_free(void *vm,const char *result){JS_FreeCString(vm,result);}
void rr_close(void *vm){
 if(!vm)return;
 JSRuntime *rt=JS_GetRuntime(vm);JS_FreeContext(vm);JS_FreeRuntime(rt);
}
