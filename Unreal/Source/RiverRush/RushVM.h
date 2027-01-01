#pragma once
#ifdef __cplusplus
extern "C" {
#endif
void *rr_open(void);
const char *rr_eval(void *vm,const char *source);
void rr_free(void *vm,const char *result);
void rr_close(void *vm);
#ifdef __cplusplus
}
#endif
