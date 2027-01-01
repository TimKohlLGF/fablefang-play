#include "Architecture.h"
#include <cassert>
#include <fstream>
#include <iterator>
#include <iostream>
#include <vector>
#include <set>
#include <string>
int main(){
 int Files=0;
 for(int R=0;R<6;R++){
  std::set<std::string> Shapes;
  for(int Id:{0,68,69,41,42,43,44,45,46,47,48,49,50,51,52}){
   std::ifstream In("Content/Rush/"+std::to_string(R)+"-"+std::to_string(Id)+".rrb",std::ios::binary);
   std::vector<std::uint8_t> B((std::istreambuf_iterator<char>(In)),{});assert(!B.empty());
   std::string Colors[2],Shape;
   for(int S=0;S<2;S++){
    int Triangles=0;
    auto Emit=[&](auto P,int N,auto C){
     Triangles+=N-2;Colors[S].append(reinterpret_cast<const char*>(C),3);
     if(!S)Shape.append(reinterpret_cast<const char*>(P),N*sizeof(*P));
    };
    assert(RiverBuilding::Decode(B.data(),B.size(),S,Emit));
    assert(Triangles>40);
    assert(!RiverBuilding::Decode(B.data(),B.size()-1,S,[](auto,int,auto){}));
   }
   assert(Colors[0]!=Colors[1]);Shapes.insert(Shape);Files++;
  }
  assert(Shapes.size()==15);
 }
 std::cout<<Files<<" models, both team colors, distinct geometry and truncation checks passed\n";
}
