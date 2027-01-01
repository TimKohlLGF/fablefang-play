#pragma once
#include <cstdint>

// Only used between matches, when no live pawn refers to a model.
struct FRushCacheBudget {
 static constexpr std::uint64_t Limit=24ull*1024*1024;
 std::uint64_t Remaining=Limit;
 bool Keep(std::uint64_t Bytes){
  if(!Bytes||Bytes>Remaining)return false;
  Remaining-=Bytes;
  return true;
 }
};
