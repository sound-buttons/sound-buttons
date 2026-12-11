import {
  Component,
  ElementRef,
  HostBinding,
  HostListener,
  Inject,
  ChangeDetectionStrategy,
  OnDestroy,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import mime from 'mime';
import { IButton } from '../Buttons';
import { DialogService } from '../../services/dialog.service';
import { ShareService } from '../../services/share.service';
import { CONTEXT_MENU_DATA, ContextMenuRef } from './context-menu.tokens';

@Component({
  selector: 'app-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContextMenuComponent implements OnDestroy {
  /** Fade-in/out duration in milliseconds; mirrors the `$fade-duration` in the stylesheet. */
  static readonly FADE_DURATION_MS = 250;

  /**
   * Drives the CSS fade: the host fades in on creation (`enter`) and fades out once the
   * `context-menu-exit` class is applied (`exit`).
   */
  animationState: 'enter' | 'exit' = 'enter';

  @HostBinding('class.context-menu-exit')
  get exiting(): boolean {
    return this.animationState === 'exit';
  }

  button: IButton;

  /** Safety net that disposes the overlay if no `transitionend` arrives (e.g. reduced motion). */
  private disposeFallback?: ReturnType<typeof setTimeout>;
  private disposed = false;

  constructor(
    @Inject(CONTEXT_MENU_DATA) button: IButton,
    private host: ElementRef<HTMLElement>,
    private menuRef: ContextMenuRef,
    public translate: TranslateService,
    public dialogService: DialogService,
    public shareService: ShareService
  ) {
    this.button = button;
  }

  /** Dispose the hosting overlay once the host's own fade-out transition has finished. */
  @HostListener('transitionend', ['$event'])
  @HostListener('transitioncancel', ['$event'])
  onAnimationDone(event: TransitionEvent): void {
    // Transitions on menu items bubble up here; only the host's opacity fade counts.
    if (event.target !== this.host.nativeElement || event.propertyName !== 'opacity') {
      return;
    }
    if (this.animationState === 'exit') {
      this.dispose();
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.disposeFallback);
  }

  /** Close on an outside click. */
  @HostListener('document:click')
  onDocumentClick(): void {
    this.close();
  }

  /** Close on Escape. */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  /**
   * Trigger the fade-out transition; teardown happens in {@link onAnimationDone}.
   *
   * @memberof ContextMenuComponent
   */
  close(): void {
    if (this.animationState === 'exit') {
      return;
    }
    this.animationState = 'exit';
    this.disposeFallback = setTimeout(
      () => this.dispose(),
      ContextMenuComponent.FADE_DURATION_MS + 100
    );
  }

  private dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    clearTimeout(this.disposeFallback);
    this.menuRef.dispose();
  }

  copyLink(): void {
    this.shareService.copyLink(this.button);
    this.close();
  }

  download(): void {
    const url = `${this.button.baseRoute}${this.button.filename}${this.button.SASToken}`;

    fetch(url)
      .then((response) => response.blob())
      .then((response) => {
        const file = new Blob([response], {
          type: mime.getType(this.button.filename) ?? response.type,
        });
        const anchor = document.createElement('a');
        anchor.download = this.button.filename;
        anchor.href = window.URL.createObjectURL(file);
        anchor.click();
      });
    this.dialogService.toastSuccess(this.translate.instant('已開始下載'), '', 2000);
    this.close();
  }

  copyYoutubeLink(): void {
    this.shareService.copyYoutubeLink(this.button);
    this.close();
  }

  openSource(): void {
    if (this.button.source) {
      window.open(this.shareService.generateYoutubeLink(this.button));
    }
    this.close();
  }

  shareToMastodon(): void {
    this.shareService.shareToMastodon(this.button);
    this.close();
  }

  shareToTwitter(): void {
    this.shareService.shareToTwitter(this.button);
    this.close();
  }

  shareToFacebook(): void {
    this.shareService.shareToFacebook(this.button);
    this.close();
  }
}
