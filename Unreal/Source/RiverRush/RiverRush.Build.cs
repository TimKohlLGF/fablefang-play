using UnrealBuildTool;
public class RiverRush : ModuleRules {
 public RiverRush(ReadOnlyTargetRules Target):base(Target){
  PCHUsage=PCHUsageMode.NoPCHs;
  bUseUnity=false;
  PublicDependencyModuleNames.AddRange(new[]{"Core","CoreUObject","Engine","InputCore","Json","ProceduralMeshComponent","ImageWrapper","RenderCore","RHI"});
  if(Target.IsInPlatformGroup(UnrealPlatformGroup.Unix) || Target.Platform==UnrealTargetPlatform.Android)
    PrivateDefinitions.Add("_GNU_SOURCE=1");
 }
}
