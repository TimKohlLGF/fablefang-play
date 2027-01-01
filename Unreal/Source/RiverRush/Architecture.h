#pragma once
#include <cstdint>
#include <cstddef>
namespace RiverBuilding {
struct Point {float X,Y,Z;};
template<class Emit>
bool Decode(const std::uint8_t* Data,std::size_t Size,int Side,Emit Add){
 if(!Data||Size<4||(Side!=0&&Side!=1))return false;
 const std::uint32_t Faces=Data[0]|(Data[1]<<8)|(Data[2]<<16)|(std::uint32_t(Data[3])<<24);
 if(!Faces||Faces>50000)return false;
 std::size_t Offset=4;
 auto Read=[&](){
  const int Value=Data[Offset]|(Data[Offset+1]<<8);Offset+=2;
  return (Value>=32768?Value-65536:Value)/128.f;
 };
 for(std::uint32_t I=0;I<Faces;I++){
  if(Offset+7>Size)return false;
  const int Count=Data[Offset++];
  if(Count<3||Count>32||Offset+6+6*Count>Size)return false;
  const auto* Color=Data+Offset+Side*3;Offset+=6;
  Point Points[32];
  for(int J=0;J<Count;J++)Points[J]={Read(),Read(),Read()};
  Add(Points,Count,Color);
 }
 return Offset==Size;
}
}
