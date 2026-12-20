import { NativeModule, requireNativeModule } from 'expo';

import type { TtsSynthesisModuleStatus } from './TtsSynthesis.types';

declare class TtsSynthesisModule extends NativeModule {
  getModuleStatus(): Promise<TtsSynthesisModuleStatus>;
}

export default requireNativeModule<TtsSynthesisModule>('TtsSynthesis');
