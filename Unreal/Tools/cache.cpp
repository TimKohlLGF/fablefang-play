#include "RushCache.h"
#include <cassert>
#include <cstdio>
int main(){
 FRushCacheBudget budget;
 assert(!budget.Keep(0));
 assert(!budget.Keep(FRushCacheBudget::Limit+1));
 assert(budget.Keep(1024));
 assert(budget.Keep(FRushCacheBudget::Limit-1024));
 assert(!budget.Keep(1));
 for(int round=0;round<48;++round){
  FRushCacheBudget next;
  unsigned long long bytes=0;
  for(int id=0;id<43;id++){
   auto size=unsigned(350000+(id+round)*45013);
   if(next.Keep(size))bytes+=size;
   assert(bytes<=FRushCacheBudget::Limit);
  }
  assert(bytes+next.Remaining==FRushCacheBudget::Limit);
 }
 puts("PASS between-match cache capacity, 48 synthetic rounds");
}
