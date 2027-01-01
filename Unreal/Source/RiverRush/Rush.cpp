#include "Rush.h"
#include "RushVM.h"
#include "Misc/ConfigCacheIni.h"
#include "HAL/PlatformProcess.h"
#include "GameFramework/PlayerInput.h"
#include "RushCache.h"
#include "Architecture.h"
#include "ProceduralMeshComponent.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Misc/Paths.h"
#include "InputCoreTypes.h"
#include "Engine/Canvas.h"
#include "Engine/DirectionalLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/Texture2D.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/GameplayStatics.h"
#include "Kismet/KismetRenderingLibrary.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Misc/FileHelper.h"
#include "Misc/CoreDelegates.h"
#include "Modules/ModuleManager.h"
IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl,RiverRush,"RiverRush");

ARushMode::ARushMode(){HUDClass=ARushHUD::StaticClass();DefaultPawnClass=nullptr;}
using FObjRush=TSharedPtr<FJsonObject>;
static FString RushPath(FString File){return FPaths::ProjectContentDir()/TEXT("Rush")/File;}
static FVector Cell(double X,double Y,double Z=0){return {(Y-5)*100,(X-3)*100,Z};}
static FLinearColor Team(int32 S){return S?FLinearColor(1,.12,.06):FLinearColor(.025,.55,1);}
struct FRushModel {
 TArray<FVector> P,N,D[4];
 TArray<FColor> C;
 TArray<int32> I;
 bool Architecture(int32 Region,int32 Id,int32 Side){
  TArray<uint8> Data;
  if(!FFileHelper::LoadFileToArray(Data,*RushPath(FString::Printf(TEXT("%d-%d.rrb"),Region,Id))))return false;
  return RiverBuilding::Decode(Data.GetData(),Data.Num(),Side,[&](const RiverBuilding::Point* V,int Count,const uint8* RGB){
   int32 First=P.Num();
   for(int32 J=0;J<Count;J++)P.Emplace(V[J].X,V[J].Y,V[J].Z);
   FVector Normal=FVector::CrossProduct(P[First+1]-P[First],P[First+2]-P[First]).GetSafeNormal();
   for(int32 J=0;J<Count;J++){N.Add(Normal);C.Emplace(RGB[0],RGB[1],RGB[2],255);}
   for(int32 J=2;J<Count;J++){I.Add(First);I.Add(First+J-1);I.Add(First+J);}
  });
 }
 uint64 StorageBytes() const{
  uint64 Bytes=P.GetAllocatedSize()+N.GetAllocatedSize()+C.GetAllocatedSize()+I.GetAllocatedSize();
  for(const auto& Delta:D)Bytes+=Delta.GetAllocatedSize();
  return Bytes;
 }
 bool Load(int32 Id){
  TArray<uint8> B;
  if(!FFileHelper::LoadFileToArray(B,*RushPath(FString::FromInt(Id)+TEXT(".rrm")))||B.Num()<16)return false;
  auto Read=[&](int32 At,auto& V){FMemory::Memcpy(&V,B.GetData()+At,sizeof(V));};
  int32 Count,IndexCount,Indexed;float Span;
  Read(0,Count);Read(4,IndexCount);Read(8,Indexed);Read(12,Span);
  if(Count<3||Count>500000||IndexCount<3||IndexCount>1500000||IndexCount%3||B.Num()!=16+Count*44+(Indexed?2*IndexCount:0))return false;
  for(int32 J=0;J<Count;J++){
   const int32 At=16+44*J;
   float V[3];int8 A[3];int16 Delta[12];
   Read(At,V);Read(At+12,A);Read(At+20,Delta);
   P.Emplace(-V[2],V[0],V[1]);N.Add(FVector(-A[2],A[0],A[1]).GetSafeNormal());
   C.Emplace(B[At+16],B[At+17],B[At+18],255);
   for(int32 K=0;K<4;K++){auto Q=Delta+3*K;D[K].Add(FVector(-Q[2],Q[0],Q[1])*(Span/32767.));}
  }
  for(int32 J=0;J<IndexCount;J++){
   uint16 Idx=0;if(Indexed)Read(16+44*Count+J*2,Idx);
   int32 Value=Indexed?int32(Idx):J;if(Value>=Count)return false;I.Add(Value);
  }
  return true;
 }
};
struct FRushPawn {
 UProceduralMeshComponent* Skin=nullptr;
 bool Fixed=false;
 UStaticMeshComponent* Base=nullptr;
 FVector Pos=FVector::ZeroVector,Goal=FVector::ZeroVector;
 float Yaw=0,Phase=0,PoseAt=-1,HitAt=-1,Start=-1,Life=1;
 int32 Id=0,Side=0;
 bool Flying=false,Moving=false,Frozen=false;
 int32 Focus=0;
 float Release=-1;
};
struct FRushShot {
 FVector A,B;
 float Start,End;
 int32 Side;
 bool Burst;
 FString Key;
 FLinearColor Color;
};
struct FRushSession {
 ARushHUD* H;
 APlayerController* PC;
 ACameraActor* Camera=nullptr;
 void* VM=nullptr;
 FObjRush View,Collection;
 TArray<int32> Draft;
 bool About=false,ConfirmErase=false;
 FString PrivacyURL,SupportURL,Notice;
 bool Editing=false;
 int32 Page=0,Replace=0;
 FString DeckNotice;
 FString List(const TArray<int32>& Cards){
  FString S=TEXT("[");
  for(int32 I=0;I<Cards.Num();++I){if(I)S+=TEXT(",");S+=FString::FromInt(Cards[I]);}
  return S+TEXT("]");
 }
 bool Valid(const TArray<int32>& Cards){
  return Cards.Num()==8&&Eval(TEXT("Rush.valid(")+List(Cards)+TEXT(")"))==TEXT("true");
 }
 TMap<int32,FRushModel> Models;
 TArray<int32> Recent;
 TMap<int32,FRushPawn> Pawns;
 TArray<UStaticMeshComponent*> Board;
 TArray<FRushShot> Shots;
 TArray<FVector> Scratch;
 TMap<uint32,TWeakObjectPtr<UMaterialInstanceDynamic>> Tints;
 float Time=0,Debt=0,Width=0,Height=0,HintUntil=0;
 int32 Selected=-1;
 bool SaveFailed=false,Down=false,Menu=true,Paused=false,Fault=false;
 FString Hint;
 FDelegateHandle Background;
 explicit FRushSession(ARushHUD* Owner):H(Owner),PC(Owner->GetOwningPlayerController()){}
 ~FRushSession(){FCoreDelegates::ApplicationWillEnterBackgroundDelegate.Remove(Background);rr_close(VM);if(Camera)Camera->Destroy();}
 FString Eval(const FString& Source){
  const char* R=rr_eval(VM,TCHAR_TO_UTF8(*Source));
  if(!R)return TEXT("VM error");
  FString S=UTF8_TO_TCHAR(R);rr_free(VM,R);return S;
 }
 void Init(){
  PC->bShowMouseCursor=true;PC->bAutoManageActiveCameraTarget=false;
  Camera=H->GetWorld()->SpawnActor<ACameraActor>();
  auto Cam=Camera->GetCameraComponent();Cam->ProjectionMode=ECameraProjectionMode::Orthographic;Cam->bConstrainAspectRatio=false;
  Camera->SetActorLocationAndRotation(FVector(-940,0,1628),FRotator(-60,0,0));PC->SetViewTarget(Camera);
  auto Sun=H->GetWorld()->SpawnActor<ADirectionalLight>();
  Sun->GetLightComponent()->SetMobility(EComponentMobility::Movable);
  Sun->SetActorRotation(FRotator(-52,32,0));Sun->GetLightComponent()->SetIntensity(3.2f);
  if(auto Light=Cast<UDirectionalLightComponent>(Sun->GetLightComponent())){
   Light->SetDynamicShadowCascades(1);Light->SetDynamicShadowDistanceMovableLight(3200.f);
  }
  GConfig->GetString(TEXT("RiverRush.Store"),TEXT("PrivacyURL"),PrivacyURL,GGameIni);
  GConfig->GetString(TEXT("RiverRush.Store"),TEXT("SupportURL"),SupportURL,GGameIni);
  H->Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Materials/M_Rush.M_Rush"));
  for(auto File:{TEXT("troops.png"),TEXT("remaining.png"),TEXT("premium-realms.png")}){
   TArray<uint8> Data;FFileHelper::LoadFileToArray(Data,*RushPath(File));
   H->Sheets.Add(UKismetRenderingLibrary::ImportBufferAsTexture2D(H,Data));
  }
  FString Code;VM=rr_open();
  Fault=!H->Surface||!VM||!FFileHelper::LoadFileToString(Code,*RushPath(TEXT("rules.txt")))||Eval(Code)!=TEXT("undefined");
  if(!Fault){
   auto Reader=TJsonReaderFactory<>::Create(Eval(TEXT("Rush.collection()")));
   Fault=!FJsonSerializer::Deserialize(Reader,Collection)||!Collection.IsValid();
   if(!Valid(H->Progress->Custom)){H->Progress->Custom.Reset();H->Progress->UseCustom=false;}
   for(auto Tex:H->Sheets)if(!Tex)Fault=true;
  }
  Background=FCoreDelegates::ApplicationWillEnterBackgroundDelegate.AddLambda([this](){if(!Menu)Paused=true;});
 }
 UStaticMeshComponent* Block(FVector At,FVector Size,FLinearColor Tint,bool Round=false){
  auto M=NewObject<UStaticMeshComponent>(H);
  M->SetStaticMesh(LoadObject<UStaticMesh>(nullptr,Round?TEXT("/Engine/BasicShapes/Cylinder.Cylinder"):TEXT("/Engine/BasicShapes/Cube.Cube")));
  M->SetCollisionEnabled(ECollisionEnabled::NoCollision);M->SetCastShadow(false);M->SetWorldLocation(At);M->SetWorldScale3D(Size*.01);
  M->RegisterComponent();auto& Cached=Tints.FindOrAdd(Tint.ToFColor(true).ToPackedARGB());
  auto Mat=Cached.Get();
  if(!Mat){Mat=UMaterialInstanceDynamic::Create(H->Surface,H);Mat->SetVectorParameterValue(TEXT("Tint"),Tint);Cached=Mat;}
  M->SetMaterial(0,Mat);return M;
 }
 void Clear(){
  for(auto& Pair:Pawns){auto& P=Pair.Value;if(P.Skin)P.Skin->DestroyComponent();P.Base->DestroyComponent();}
  for(auto M:Board)M->DestroyComponent();
  Pawns.Reset();Board.Reset();Shots.Reset();View.Reset();Tints.Reset();
  FRushCacheBudget Budget;
  for(int32 I=Recent.Num()-1;I>=0;--I){
   const auto* Mesh=Models.Find(Recent[I]);
   if(!Mesh||Mesh->P.IsEmpty()||!Budget.Keep(Mesh->StorageBytes()))Recent.RemoveAt(I);
  }
  for(auto It=Models.CreateIterator();It;++It)if(!Recent.Contains(It.Key()))It.RemoveCurrent();
  Scratch.Empty();
  Selected=-1;Paused=false;Debt=Time=0;HintUntil=0;
 }
 void Start(){
  Clear();Menu=false;const int32 Level=H->Progress->Stage;
  const FLinearColor Biome[]={{.13,.42,.18},{.23,.57,.72},{.56,.31,.11},{.25,.15,.44},{.1,.38,.35},{.44,.14,.08}};
  for(int32 Parity=0;Parity<2;Parity++){
   auto Tiles=NewObject<UInstancedStaticMeshComponent>(H);
   Tiles->SetStaticMesh(LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube")));
   Tiles->SetCollisionEnabled(ECollisionEnabled::NoCollision);Tiles->SetCastShadow(false);Tiles->RegisterComponent();
   auto Mat=UMaterialInstanceDynamic::Create(H->Surface,H);
   Mat->SetVectorParameterValue(TEXT("Tint"),Biome[Level/8]*(Parity?.86f:1.f));Tiles->SetMaterial(0,Mat);
   for(int32 Y=0;Y<11;Y++)for(int32 X=0;X<7;X++)if(Y!=5&&(X+Y)%2==Parity)
    Tiles->AddInstance(FTransform(FQuat::Identity,Cell(X,Y,-14),FVector(.99,.99,.26)));
   Board.Add(Tiles);
  }
  Board.Add(Block(Cell(3,5,-18),FVector(104,700,25),FLinearColor(.01,.38,.76)));
  for(int32 X:{1,5}){
   for(int32 J=-4;J<=4;J++)Board.Add(Block(Cell(X,5+J*.13,2),FVector(12,106,7),FLinearColor(.56,.28,.09)));
   for(int32 S:{-1,1})Board.Add(Block(Cell(X+S*.51,5,8),FVector(120,6,12),FLinearColor(.91,.53,.15)));
  }
  const FString Cards=H->Progress->UseCustom?List(H->Progress->Custom):FString(TEXT("null"));
  Apply(FString::Printf(TEXT("Rush.start(%d,%d,%s)"),Level,H->Progress->Deck,*Cards));
 }
 void Save(){SaveFailed=!UGameplayStatics::SaveGameToSlot(H->Progress,TEXT("RiverRush_v1"),0);}
 void Spawn(FRushPawn& P,const FObjRush& U){
  P.Id=U->GetIntegerField(TEXT("id"));P.Side=U->GetIntegerField(TEXT("side"));P.Flying=U->GetBoolField(TEXT("air"));
  P.Pos=P.Goal;P.Yaw=P.Side?0:180;
  bool Troop=U->GetStringField(TEXT("type"))==TEXT("troop");
  P.Fixed=!Troop;
  const int32 Design=P.Id?P.Id:U->GetBoolField(TEXT("king"))?0:P.Pos.Y<0?68:69;
  P.Base=Block(P.Pos+FVector(0,0,1),Troop?FVector(48,48,5):FVector(62,62,4),Team(P.Side),true);
  auto& M=Models.FindOrAdd(Troop?P.Id:100+Design+P.Side*100);
  if(!M.P.Num()){
   const bool Loaded=Troop?M.Load(P.Id):M.Architecture(H->Progress->Stage/8,Design,P.Side);
   if(!Loaded){Fault=true;return;}
  }
  if(Troop){Recent.Remove(P.Id);Recent.Add(P.Id);}
  if(P.Fixed)P.Yaw=0;
  auto Skin=P.Skin=NewObject<UProceduralMeshComponent>(H);
  Skin->SetCollisionEnabled(ECollisionEnabled::NoCollision);Skin->RegisterComponent();
  Skin->CreateMeshSection(0,M.P,M.I,M.N,TArray<FVector2D>(),M.C,TArray<FProcMeshTangent>(),false);
  Skin->SetMaterial(0,H->Surface);Skin->SetWorldScale3D(FVector(P.Fixed?1.16:P.Id==7?1.32:.92));
  Skin->SetWorldLocationAndRotation(P.Pos,FRotator(0,P.Yaw,0));
 }
 void Apply(const FString& Cmd){
  FObjRush Next;auto Reader=TJsonReaderFactory<>::Create(Eval(Cmd));
  if(!FJsonSerializer::Deserialize(Reader,Next)||!Next.IsValid()){Fault=true;return;}
  View=Next;
  const FString Error=View->GetStringField(TEXT("error"));
  if(!Error.IsEmpty()){Hint=Error==TEXT("mana")?TEXT("Te weinig mana"):TEXT("Kies een ander doel");HintUntil=Time+1.4f;return;}
  TSet<int32> Alive;
  for(auto& Value:View->GetArrayField(TEXT("units"))){
   auto U=Value->AsObject();int32 Key=U->GetIntegerField(TEXT("uid"));Alive.Add(Key);
   auto& P=Pawns.FindOrAdd(Key);P.Goal=Cell(U->GetNumberField(TEXT("x")),U->GetNumberField(TEXT("y")),5);
   P.Frozen=U->GetNumberField(TEXT("freeze"))>0;
   P.Life=U->GetNumberField(TEXT("hp"))/FMath::Max(1.,U->GetNumberField(TEXT("max")));
   if(!P.Base)Spawn(P,U);
  }
  for(auto It=Pawns.CreateIterator();It;++It)if(!Alive.Contains(It.Key())){
   auto& P=It.Value();P.Base->DestroyComponent();if(P.Skin)P.Skin->DestroyComponent();It.RemoveCurrent();
  }
  const int32 Pulse=View->GetIntegerField(TEXT("pulse"));
  const float Now=Time-Debt;
  TSet<FString> Live;
  for(auto& Value:View->GetArrayField(TEXT("flights"))){
   auto E=Value->AsObject();
   const FString Key=E->GetStringField(TEXT("key"));
   auto Target=Pawns.Find(E->GetIntegerField(TEXT("target")));
   bool Fixed=E->GetBoolField(TEXT("fixed"));
   if(!Fixed&&!Target)continue;
   FVector End=Fixed?Cell(E->GetNumberField(TEXT("x")),E->GetNumberField(TEXT("y")),35):
     Target->Goal+FVector(0,0,Target->Flying?67:35);
   Live.Add(Key);
   if(auto Existing=Shots.FindByPredicate([&](const FRushShot& S){return S.Key==Key;})){Existing->B=End;continue;}
   auto Owner=Pawns.Find(E->GetIntegerField(TEXT("uid")));
   if(!Owner)continue;
   FVector Source=Owner->Pos+FVector(0,0,Owner->Fixed?72:Owner->Flying?76:46);
   Shots.Add(FRushShot{Source,End,Now,Now+.1f*(E->GetIntegerField(TEXT("until"))-Pulse),Owner->Side,false,Key,Team(Owner->Side)});
  }
  Shots.RemoveAll([&](const FRushShot& F){return !F.Burst&&!Live.Contains(F.Key);});
  for(auto& Value:View->GetArrayField(TEXT("events"))){
   auto E=Value->AsObject();const FString Type=E->GetStringField(TEXT("type"));
   if(Type==TEXT("attack")){
    auto A=Pawns.Find(E->GetIntegerField(TEXT("uid")));
    if(!A)continue;
    A->Focus=E->GetIntegerField(TEXT("target"));
    A->Start=Now;A->Release=Now+.1f*(E->GetIntegerField(TEXT("releaseAt"))-Pulse);
    A->HitAt=E->GetBoolField(TEXT("melee"))?Now+.1f*(E->GetIntegerField(TEXT("impactAt"))-Pulse):A->Release;
   }else if(Type==TEXT("cancelStrike")){
    if(auto A=Pawns.Find(E->GetIntegerField(TEXT("uid")))){A->Start=-1;A->Focus=0;}
   }else if(Type==TEXT("impact")||Type==TEXT("spell")||Type==TEXT("power")||Type==TEXT("restore")||Type==TEXT("chain")){
    FVector At=Cell(E->GetNumberField(TEXT("x")),E->GetNumberField(TEXT("y")),35);
    const int32 Side=E->GetIntegerField(TEXT("side"));
    FLinearColor Color=Type==TEXT("restore")?FLinearColor(.25,1,.48):Type==TEXT("impact")?FLinearColor(1,.75,.22):Team(Side);
    if(Type==TEXT("impact"))if(auto Victim=Pawns.Find(E->GetIntegerField(TEXT("target"))))if(Victim->Flying)At.Z+=34;
    Shots.Add(FRushShot{At,At,Now,Now,Side,true,FString(),Color});
   }
  }
  if(View->GetBoolField(TEXT("done"))&&View->GetBoolField(TEXT("won"))){
   int32 Level=H->Progress->Stage;
   H->Progress->Victories|=int64(1)<<Level;
   H->Progress->Stars[Level]=FMath::Max(H->Progress->Stars[Level],View->GetIntegerField(TEXT("stars")));Save();
  }
 }
 void Animate(float Dt){
  Debt+=FMath::Min(Dt,.3f);Time+=FMath::Min(Dt,.3f);
  while(Debt>=.1f&&!Fault&&!View->GetBoolField(TEXT("done"))){Debt-=.1f;Apply(TEXT("Rush.tick()"));}
  if(Fault)return;
  for(auto& Pair:Pawns){
   auto& P=Pair.Value;if(!P.Skin||P.Fixed)continue;
   FVector Dir=P.Goal-P.Pos;
   P.Pos+=Dir*(1.-FMath::Exp(-16.f*Dt));
   const bool Walking=!P.Frozen&&Dir.SizeSquared()>.5;
   if(P.Start>=0&&Time<P.HitAt+.16f){
    if(auto Focus=Pawns.Find(P.Focus))Dir=Focus->Pos-P.Pos;
   }
   if(!P.Frozen&&Dir.SizeSquared()>1)P.Yaw=FMath::FixedTurn(P.Yaw,float(Dir.Rotation().Yaw+180),Dt*610.f);

   if(!P.Frozen)P.Phase+=Dt*(P.Flying?10:7);
   P.Base->SetWorldLocation(P.Pos+FVector(0,0,2));
   P.Skin->SetWorldLocationAndRotation(P.Pos+FVector(0,0,(P.Flying?34:0)+FMath::Sin(P.Phase)*(P.Flying?4:1)),FRotator(0,P.Yaw,0));
   bool Attack=!P.Frozen&&P.Start>=0&&Time<P.HitAt+.18f;
   if(Time-P.PoseAt<(Attack?.016f:Pawns.Num()>16?.066f:.033f)||(!Walking&&(!P.Flying||P.Frozen)&&!Attack&&!P.Moving))continue;
   P.Moving=Walking||Attack;P.PoseAt=Time;
   const auto& M=Models.FindChecked(P.Id);
   Scratch.SetNumUninitialized(M.P.Num(),EAllowShrinking::No);
   const float Wave=!P.Frozen&&(Walking||P.Flying)?FMath::Sin(P.Phase):0;
   float Load=0,Strike=0;
   if(Attack){
    const float Peak=P.Start+(P.Release-P.Start)*.65f;
    if(Time<Peak)Load=FMath::SmoothStep(P.Start,Peak,Time);
    else if(Time<P.HitAt){Strike=FMath::SmoothStep(Peak,P.HitAt,Time);Load=1-Strike;}
    else Strike=1-FMath::SmoothStep(P.HitAt,P.HitAt+.18f,Time);
   }
   const float Step=FMath::Abs(Wave)*(1-Load-Strike);
   const auto& Walk=M.D[Wave>=0?0:1];
   for(int J=0;J<Scratch.Num();J++)Scratch[J]=M.P[J]+Walk[J]*Step+M.D[2][J]*Load+M.D[3][J]*Strike;
   P.Skin->UpdateMeshSection(0,Scratch,TArray<FVector>(),TArray<FVector2D>(),TArray<FColor>(),TArray<FProcMeshTangent>());
  }
 }
 FVector2D Project(FVector V){FVector2D Out(0,0);PC->ProjectWorldLocationToScreen(V,Out);return Out;}
 void DrawBattle(){
  for(auto& Pair:Pawns){
   auto& P=Pair.Value;auto S=Project(P.Pos+FVector(0,0,P.Flying?128:98));float W=Width*.075f;
   H->DrawRect(FLinearColor::Black,S.X-W/2,S.Y,W,5);
   H->DrawRect(P.Frozen?FLinearColor(.52,.92,1):Team(P.Side),S.X-W/2,S.Y,W*P.Life,4);
  }
  Shots.RemoveAll([&](const FRushShot& F){return Time>F.End+.24f;});
  for(auto& F:Shots){
   if(Time<F.Start)continue;
   if(!F.Burst){
    float T=FMath::Clamp((Time-F.Start)/FMath::Max(.01f,F.End-F.Start),0.f,1.f);
    auto Path=[&](float U){return Project(FMath::Lerp(F.A,F.B,U)+FVector(0,0,190*U*(1-U)));};
    auto A=Path(FMath::Max(0.f,T-.2f)),B=Path(T);
    H->DrawLine(A.X,A.Y,B.X,B.Y,Team(F.Side),Width*.013f);
    H->DrawLine(A.X,A.Y,B.X,B.Y,FLinearColor::White,Width*.005f);
   }else if(Time>=F.End){
    auto B=Project(F.B);float R=(Time-F.End)/.24f;
    for(int I=0;I<10;I++){
     FVector2D D(FMath::Cos(I*.628f),FMath::Sin(I*.628f));D*=Width*.09f;
     auto A=B+D*R,C=B+D*(.38+.62*R);
     H->DrawLine(A.X,A.Y,C.X,C.Y,F.Color.CopyWithNewOpacity(1-R),Width*.006f);
    }
   }
  }
 }
 void Frame(float Dt,float W,float Y){
  if(W<=0||Y<=0||!PC||!Camera)return;
  Width=FMath::Min(W,Y*.535f);Height=Y;
  const float L=(W-Width)/2,U=Width/390.f;
  Camera->GetCameraComponent()->SetOrthoWidth(780*W/Width);
  float X=0,Z=0;bool Press=false;
  PC->GetInputTouchState(ETouchIndex::Touch1,X,Z,Press);
  if(!Press&&PC->IsInputKeyDown(EKeys::LeftMouseButton))Press=PC->GetMousePosition(X,Z);
  bool Tap=Press&&!Down;Down=Press;
  FLinearColor Ink(.009,.021,.047,.96),Gold(1,.69,.19),White=FLinearColor::White;
  auto Label=[&](FString Text,float Mid,float Top,float Scale,FLinearColor Color){
   float TW=0,TH=0;H->GetTextSize(Text,TW,TH,nullptr,Scale*U);
   H->DrawText(Text,Color,Mid-TW/2,Top-TH/2,nullptr,Scale*U);
  };
  auto Btn=[&](FString Text,float Mid,float Top,float Size,bool On=false){
   float A=L+Mid*Width,B=Top*Y,R=Size*Width*.5f;
   H->DrawRect(On?Gold:FLinearColor(.07,.17,.27),A-R,B-24*U,2*R,48*U);
   Label(Text,A,B,1.34f,On?Ink:White);
   return Tap&&FMath::Abs(X-A)<=R&&FMath::Abs(Z-B)<=24*U;
  };
  auto Progress=H->Progress;
  if(Fault){Label(TEXT("Controleer spelbestanden en materiaal"),W/2,Y/2,1.1,Gold);return;}
  const bool Back=PC->WasInputKeyJustPressed(EKeys::Escape)||PC->WasInputKeyJustPressed(FKey(TEXT("Android_Back")));
  if(Back&&(ConfirmErase||About||Editing||!Menu)){
   if(ConfirmErase)ConfirmErase=false;
   else if(About)About=false;
   else if(Editing)Editing=false;
   else if(!Menu&&View.IsValid()&&!View->GetBoolField(TEXT("done")))Paused=!Paused;
   return;
  }
  if(About){
   H->DrawRect(Ink,0,0,W,Y);
   Label(TEXT("Privacy en hulp"),W/2,Y*.10,1.9,Gold);
   if(ConfirmErase){
    Label(TEXT("Lokale voortgang wissen?"),W/2,Y*.32,1.45,White);
    Label(TEXT("Je sterren en eigen deck gaan verloren."),W/2,Y*.4,1.07,White);
    if(Btn(TEXT("Annuleren"),.5,.57,.72,true))ConfirmErase=false;
    if(Btn(TEXT("Definitief wissen"),.5,.7,.72)){
     const FString Slot=TEXT("RiverRush_v1");
     bool Removed=!UGameplayStatics::DoesSaveGameExist(Slot,0)||UGameplayStatics::DeleteGameInSlot(Slot,0);
     if(Removed){
      H->Progress=NewObject<URushSave>(H);H->Progress->Stars.SetNumZeroed(48);
      Draft.Reset();SaveFailed=false;
     }
     Notice=Removed?TEXT("Lokale voortgang gewist"):TEXT("Wissen mislukt");
     ConfirmErase=false;
    }
    return;
   }
   Label(TEXT("Je speelt offline, zonder account."),W/2,Y*.20,1.16,White);
   Label(TEXT("Je deck, level en sterren worden"),W/2,Y*.26,1.16,White);
   Label(TEXT("op dit apparaat bewaard."),W/2,Y*.30,1.16,White);
   Label(TEXT("Geen advertenties of aankopen."),W/2,Y*.37,1.16,White);
   auto External=[&](const FString& Url){
    FString Error;FPlatformProcess::LaunchURL(*Url,nullptr,&Error);
    Notice=Error.IsEmpty()?TEXT(""):TEXT("Pagina niet beschikbaar");
   };
   if(PrivacyURL.StartsWith(TEXT("https://"))){
    if(Btn(TEXT("Privacybeleid"),.5,.48,.72))External(PrivacyURL);
   }else Label(TEXT("Privacy: privacy@timsapp.nl"),W/2,Y*.48,1.15,Gold);
   if(SupportURL.StartsWith(TEXT("https://"))){
    if(Btn(TEXT("Hulp en contact"),.5,.58,.72))External(SupportURL);
   }else Label(TEXT("Spelhulp: help@timsapp.nl"),W/2,Y*.58,1.15,Gold);
   if(Btn(TEXT("Voortgang wissen"),.5,.69,.72))ConfirmErase=true;
   Label(Notice,W/2,Y*.78,1.15,Gold);
   if(Btn(TEXT("Terug"),.5,.88,.72,true))About=false;
   return;
  }
  if(Editing){
   H->DrawRect(Ink,0,0,W,Y);
   const auto& Cards=Collection->GetArrayField(TEXT("cards"));
   auto Info=[&](int32 Id){return Cards[Id-1]->AsObject();};
   auto Tile=[&](int32 Id,float Mid,float Row,float Fraction,bool Active){
    const float D=FMath::Min(Width*Fraction,Y*.106f),A=L+Width*Mid-D/2,B=Y*Row-D/2;
    const int32 Slot=(Id-1)%36;
    H->DrawRect(Active?Gold:Team(0),A,B,D,D);
    H->DrawTexture(H->Sheets[Id>36?1:0],A+2*U,B+2*U,D-4*U,D-4*U,(Slot%6)/6.f,(Slot/6)/6.f,1.f/6,1.f/6);
    H->DrawRect(Ink,A+2*U,B+2*U,17*U,17*U);
    Label(FString::FromInt(Info(Id)->GetIntegerField(TEXT("cost"))),A+10*U,B+10*U,1.f,Gold);
    return Tap&&X>=A&&X<A+D&&Z>=B&&Z<B+D;
   };
   int32 Cost=0;
   for(int32 I=0;I<8;I++){
    Cost+=Info(Draft[I])->GetIntegerField(TEXT("cost"));
    if(Tile(Draft[I],(I+.5f)/8,.15f,.118f,I==Replace)){Replace=I;DeckNotice.Reset();}
   }
   Label(FString::Printf(TEXT("Mijn deck    %.1f mana"),Cost/8.),W/2,Y*.066,1.52,Gold);
   Label(FString(TEXT("Vervang "))+Info(Draft[Replace])->GetStringField(TEXT("name")),W/2,Y*.225,1.27,White);
   for(int32 I=0;I<16&&Page*16+I<Cards.Num();I++){
    int32 Id=Page*16+I+1;
    if(Tile(Id,.125f+.25f*(I%4),.316f+.116f*(I/4),.217f,Draft.Contains(Id))){
     auto Next=Draft;Next[Replace]=Id;
     if(Valid(Next)){Draft=Next;DeckNotice=Info(Id)->GetStringField(TEXT("name"));}
     else DeckNotice=Draft.Contains(Id)?TEXT("Deze kaart zit al in je deck"):TEXT("Kies maximaal een held");
    }
   }
   Label(DeckNotice,W/2,Y*.752f,1.18,Gold);
   int32 Pages=(Cards.Num()+15)/16;
   if(Btn(TEXT("<"),.18,.815,.18))Page=(Page+Pages-1)%Pages;
   if(Btn(TEXT(">"),.82,.815,.18))Page=(Page+1)%Pages;
   Label(FString::Printf(TEXT("%d / %d"),Page+1,Pages),W/2,Y*.815,1.3,White);
   if(Btn(TEXT("Annuleer"),.258,.916,.43))Editing=false;
   if(Btn(TEXT("Bewaar"),.742,.916,.43,true)&&Valid(Draft)){
    Progress->Custom=Draft;Progress->UseCustom=true;Save();Editing=false;
   }
   return;
  }
  if(Menu){
   H->DrawRect(Ink,0,0,W,Y);
   if(SaveFailed)Label(TEXT("Opslaan mislukt. Probeer opnieuw."),W/2,Y*.065,1.05,Gold);
   int Region=Progress->Stage/8;
   if(H->Sheets[2])H->DrawTexture(H->Sheets[2],L,Y*.10,Width,Y*.34,(Region%3)/3.f,(Region/3)/2.f,1.f/3,.5);
   Label(TEXT("RIVER RUSH"),W/2,Y*.39,3.2,Gold);
   if(Btn(TEXT("<"),.15,.52,.14))Progress->Stage=(Progress->Stage+47)%48;
   if(Btn(TEXT(">"),.85,.52,.14))Progress->Stage=(Progress->Stage+1)%48;
   Label(FString::Printf(TEXT("Level %d / 48"),Progress->Stage+1),W/2,Y*.52,1.7,White);
   int32 Total=0;for(int32 Stars:Progress->Stars)Total+=Stars;
   Label(FString::Printf(TEXT("%d/3 sterren    Totaal %d/144"),Progress->Stars[Progress->Stage],Total),W/2,Y*.586,1.12,Gold);
   FString Title=Progress->UseCustom?FString(TEXT("Mijn deck >")):FString::Printf(TEXT("Deck %d >"),Progress->Deck+1);
   if(Btn(Title,.28,.69,.4)){
    if(Progress->UseCustom){Progress->UseCustom=false;Progress->Deck=0;}
    else if(Progress->Deck==5&&Progress->Custom.Num()==8)Progress->UseCustom=true;
    else Progress->Deck=(Progress->Deck+1)%6;
    Save();
   }
   if(Btn(TEXT("Bewerken"),.72,.69,.4)){
    Draft.Reset();Page=Replace=0;DeckNotice.Reset();
    if(Progress->UseCustom)Draft=Progress->Custom;
    else for(auto& Item:Collection->GetArrayField(TEXT("decks"))[Progress->Deck]->AsArray())Draft.Add(int32(Item->AsNumber()));
    Editing=Valid(Draft);
   }
   if(Btn(TEXT("Privacy en hulp"),.5,.89,.65)){Notice.Reset();About=true;return;}
   if(Btn(TEXT("Speel"),.5,.79,.72,true)){Save();Start();}return;
  }
  if(!Paused&&!View->GetBoolField(TEXT("done")))Animate(Dt);
  if(Fault)return;
  DrawBattle();
  const bool Done=View->GetBoolField(TEXT("done")),Won=View->GetBoolField(TEXT("won"));
  if(Paused||Done){
   H->DrawRect(Ink,L,Y*.3,Width,Y*.40);
   Label(Done?(Won?TEXT("Gewonnen"):TEXT("Einde gevecht")):TEXT("Pauze"),W/2,Y*.37,2,Gold);
   if(SaveFailed)Label(TEXT("Opslaan mislukt"),W/2,Y*.66,1.04,Gold);
   if(Done&&Won)Label(FString::Printf(TEXT("%d / 3 sterren"),View->GetIntegerField(TEXT("stars"))),W/2,Y*.427,1.2,White);
   if(Btn(!Done?TEXT("Verder"):Won&&Progress->Stage<47?TEXT("Volgend level"):TEXT("Opnieuw"),.5,.5,.65,true)){
    if(Done){if(Won&&Progress->Stage<47)Progress->Stage++;Save();Start();}else Paused=false;
   }
   if(Btn(TEXT("Hoofdmenu"),.5,.61,.65)){Clear();Menu=true;}return;
  }
  const auto& Score=View->GetArrayField(TEXT("score"));
  Label(FString::Printf(TEXT("%d  -  %d"),int(Score[0]->AsNumber()),int(Score[1]->AsNumber())),L+Width*.16,Y*.076,1.5,White);
  Label(FString::Printf(TEXT("%02d s"),FMath::Max(0,(View->GetIntegerField(TEXT("round"))>30?72:60)-View->GetIntegerField(TEXT("pulse"))/10)),W/2,Y*.076,1.6,Gold);
  if(Btn(TEXT("Pauze"),.84,.076,.25)){Paused=true;return;}
  float Base=Y*.842f,CardW=Width*.236f,CardH=FMath::Min(CardW,Y*.107f);
  H->DrawRect(Ink,L,Base-31*U,Width,Y-Base+31*U);
  Label(FString::Printf(TEXT("Mana %d"),View->GetIntegerField(TEXT("mana"))),L+Width*.16,Base-15*U,1.3,Gold);
  if(View->GetIntegerField(TEXT("hero"))&&Btn(TEXT("Heldenkracht"),.76,(Base-22*U)/Y,.41,Selected==0)){Selected=0;return;}
  const auto& Hand=View->GetArrayField(TEXT("hand"));
  for(int I=0;I<Hand.Num();I++){
   auto C=Hand[I]->AsObject();int Id=C->GetIntegerField(TEXT("id")),Slot=(Id-1)%36;
   float A=L+Width*(.007+.25*I);
   H->DrawRect(Id==Selected?Gold:Team(0),A,Base,CardW,CardH);
   if(auto Tex=H->Sheets[Id>36?1:0].Get())H->DrawTexture(Tex,A+3*U,Base+3*U,CardW-6*U,CardH-6*U,(Slot%6)/6.f,(Slot/6)/6.f,1.f/6,1.f/6);
   H->DrawRect(Ink,A,Base,22*U,21*U);
   Label(FString::FromInt(C->GetIntegerField(TEXT("cost"))),A+11*U,Base+10*U,1.3,Gold);
   if(Tap&&X>=A&&X<=A+CardW&&Z>=Base&&Z<Base+CardH){Selected=Selected==Id?-1:Id;return;}
  }
  if(Time<HintUntil)Label(Hint,W/2,Y*.75,1.4,Gold);
  if(Tap&&Selected>=0&&Z<Base-32*U){
   FVector O,D;
   if(PC->DeprojectScreenPositionToWorld(X,Z,O,D)&&FMath::Abs(D.Z)>.001){
    FVector Hit=O-D*(O.Z/D.Z);
    Apply(FString::Printf(TEXT("Rush.cast(%d,%.5f,%.5f)"),Selected,Hit.Y/100+3,Hit.X/100+5));
    if(!Fault&&View->GetStringField(TEXT("error")).IsEmpty())Selected=-1;
   }
  }
 }
};
void ARushHUD::BeginPlay(){
 Super::BeginPlay();SetActorHiddenInGame(false);
 Progress=Cast<URushSave>(UGameplayStatics::LoadGameFromSlot(TEXT("RiverRush_v1"),0));
 if(!Progress)Progress=NewObject<URushSave>(this);
 Progress->Stage=FMath::Clamp(Progress->Stage,0,47);Progress->Deck=FMath::Clamp(Progress->Deck,0,5);
 Progress->Stars.SetNumZeroed(48);
 for(int32 I=0;I<48;I++)Progress->Stars[I]=FMath::Clamp(Progress->Stars[I],(Progress->Victories&(int64(1)<<I))?1:0,3);
 State=new FRushSession(this);State->Init();
}
void ARushHUD::DrawHUD(){
 Super::DrawHUD();if(State&&Canvas)State->Frame(GetWorld()->GetDeltaSeconds(),Canvas->SizeX,Canvas->SizeY);
}
void ARushHUD::EndPlay(const EEndPlayReason::Type Reason){
 delete State;State=nullptr;Super::EndPlay(Reason);
}
