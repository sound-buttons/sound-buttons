import { EventEmitter } from '@angular/core';
import type { Mock } from 'vitest';
import { TranslatePipe, provideTranslateService } from '@ngx-translate/core';
import { DialogService } from '../app/services/dialog.service';

/**
 * TranslatePipe for tests. With no loader, `instant`/`get` echo the key,
 * which keeps assertions on translated text deterministic.
 */
export function translateTestingImports() {
  return [TranslatePipe];
}

/** Providers for a root TranslateService that echoes keys (no loader). */
export function translateTestingProviders() {
  return provideTranslateService();
}

type DialogServiceMethods =
  | 'disablePending'
  | 'toastPending'
  | 'toastError'
  | 'toastWarning'
  | 'toastSuccess'
  | 'clearPending';

export type DialogServiceSpy = DialogService & {
  [K in DialogServiceMethods]: Mock<DialogService[K]>;
};

/** A spy double for DialogService with real EventEmitters for modal channels. */
export function makeDialogServiceSpy(): DialogServiceSpy {
  const spy = {
    disablePending: vi.fn(),
    toastPending: vi.fn().mockReturnValue(1),
    toastError: vi.fn(),
    toastWarning: vi.fn(),
    toastSuccess: vi.fn(),
    clearPending: vi.fn(),
    showModal: new EventEmitter<{ title: string; message: string }>(),
    onHideModal: new EventEmitter(),
  };
  return spy as unknown as DialogServiceSpy;
}
