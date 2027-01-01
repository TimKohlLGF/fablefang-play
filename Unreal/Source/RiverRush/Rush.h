#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/SaveGame.h"
#include "Rush.generated.h"

UCLASS()
class URushSave : public USaveGame {
 GENERATED_BODY()
public:
 UPROPERTY(SaveGame) int32 Stage=0;
 UPROPERTY(SaveGame) int32 Deck=0;
 UPROPERTY(SaveGame) int64 Victories=0;
 UPROPERTY(SaveGame) TArray<int32> Stars;
 UPROPERTY(SaveGame) TArray<int32> Custom;
 UPROPERTY(SaveGame) bool UseCustom=false;
};
UCLASS()
class ARushMode : public AGameModeBase {
 GENERATED_BODY()
public:
 ARushMode();
};
struct FRushSession;
UCLASS()
class ARushHUD : public AHUD {
 GENERATED_BODY()
public:
 virtual void BeginPlay() override;
 virtual void DrawHUD() override;
 virtual void EndPlay(const EEndPlayReason::Type Reason) override;
 UPROPERTY() TObjectPtr<URushSave> Progress;
 UPROPERTY() TObjectPtr<UMaterialInterface> Surface;
 UPROPERTY() TArray<TObjectPtr<UTexture2D>> Sheets;
 FRushSession* State=nullptr;
};
