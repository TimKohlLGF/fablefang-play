using UnrealBuildTool;
public class RiverRushEditorTarget : TargetRules {
 public RiverRushEditorTarget(TargetInfo Target):base(Target){
  Type=TargetType.Editor;
  DefaultBuildSettings=BuildSettingsVersion.V5;
  ExtraModuleNames.Add("RiverRush");
 }
}
