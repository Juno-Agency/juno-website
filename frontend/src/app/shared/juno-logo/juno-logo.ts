import { ChangeDetectionStrategy, Component } from '@angular/core';
import { JunoMascot } from '../juno-mascot/juno-mascot';

/**
 * The JUNO lockup: "JUN" drawn hollow, the mascot standing in for the O.
 *
 * Size it with `font-size` on the host from the parent
 * (`.brand juno-logo { font-size: 32px }`): the letters are 1em and the
 * mascot 0.75em — the cap height — so every placement keeps the same
 * proportions. The host belongs to the parent's template, so that rule
 * reaches it despite view encapsulation.
 *
 * Screen readers get "JUNO" from the hidden span; inside a link with its own
 * aria-label, that label wins.
 */
@Component({
  selector: 'juno-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JunoMascot],
  template: `
    <span class="word" aria-hidden="true">JUN</span>
    <juno-mascot />
    <span class="sr-only">JUNO</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      /* the mascot's artboard already leaves a letter's worth of space */
      gap: 0;
      line-height: 1;
    }
    .word {
      font-family: var(--serif);
      font-weight: 800;
      font-size: 1em;
      letter-spacing: -0.045em;
      text-transform: uppercase;
      color: transparent;
      /* thin at nav size, 3px at the 300px of the final CTA */
      -webkit-text-stroke: max(1.25px, 0.01em) var(--cream);
    }
    juno-mascot {
      width: 0.75em;
      height: 0.75em;
      flex: none;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }
  `,
})
export class JunoLogo {}
