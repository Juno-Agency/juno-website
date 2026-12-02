import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../directives/reveal.directive';
import { JunoLogo } from '../../shared/juno-logo/juno-logo';
import { I18nService } from '../../i18n/i18n.service';

/** Closing call-to-action: giant JUNO logotype + button + mini footer. */
@Component({
  selector: 'app-cta-final',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RevealDirective, JunoLogo],
  templateUrl: './cta-final.html',
  styleUrl: './cta-final.scss',
})
export class CtaFinalComponent {
  protected readonly tr = inject(I18nService).tr;
}
