using UnrealBuildTool;
public class RiverRushTarget : TargetRules {
 public RiverRushTarget(TargetInfo Target):base(Target){
  Type=TargetType.Game;
  DefaultBuildSettings=BuildSettingsVersion.V5;
  ExtraModuleNames.Add("RiverRush");
 }
}
