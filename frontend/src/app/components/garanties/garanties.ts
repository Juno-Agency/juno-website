import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RevealDirective } from '../../directives/reveal.directive';
import { I18nService, Lang } from '../../i18n/i18n.service';

interface Guarantee {
  n: string;
  title: string;
  text: string;
}

/** The headline statement, per language. */
const STATEMENTS: Record<Lang, string> = {
  fr: 'Vous validez le design avant qu’on développe. Jamais de mauvaise surprise',
  en: 'You approve the design before we build. Never a bad surprise',
  de: 'Sie geben das Design frei, bevor wir entwickeln. Nie böse Überraschungen',
};

/**
 * The "promise" band: a large statement that fades in on scroll, plus
 * three qualitative guarantees (01/02/03). No numeric KPIs — by design.
 */
@Component({
  selector: 'app-garanties',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective],
  templateUrl: './garanties.html',
  styleUrl: './garanties.scss',
})
export class GarantiesComponent {
  private readonly i18n = inject(I18nService);
  protected readonly tr = this.i18n.tr;
  protected readonly statement = computed(() => STATEMENTS[this.i18n.lang()]);

  protected readonly guarantees: Guarantee[] = [
    {
      n: '01',
      title: 'Vous validez d’abord',
      text: 'Rien n’est codé tant que la maquette ne vous plaît pas. Vous voyez exactement ce que vous aurez.',
    },
    {
      n: '02',
      title: 'Un prix clair, dès le départ',
      text: 'Vous savez ce que vous payez et ce que vous recevez. Pas de coûts cachés en cours de route.',
    },
    {
      n: '03',
      title: 'On s’occupe de tout',
      text: 'Design, développement, hébergement, mise en ligne — clé en main.',
    },
  ];
}
