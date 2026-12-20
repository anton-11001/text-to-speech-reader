package expo.modules.ttssynthesis

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TtsSynthesis : Module() {
  override fun definition() = ModuleDefinition {
    Name("TtsSynthesis")

    AsyncFunction("getModuleStatus") {
      mapOf("implemented" to false)
    }
  }
}
