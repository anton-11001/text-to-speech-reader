import ExpoModulesCore

public class TtsSynthesis: Module {
  public func definition() -> ModuleDefinition {
    Name("TtsSynthesis")

    AsyncFunction("getModuleStatus") { () -> [String: Bool] in
      ["implemented": false]
    }
  }
}
