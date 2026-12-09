import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import {
  lucideArrowRight,
  lucideArrowUpDown,
  lucideChevronDown,
  lucideChevronUp,
  lucideCirclePlus,
  lucideCloudOff,
  lucideDownload,
  lucideLayoutGrid,
  lucideLibraryBig,
  lucideList,
  lucidePlus,
  lucideScrollText,
  lucideSearch,
  lucideSlidersHorizontal,
  lucideX,
} from '@ng-icons/lucide';
import { BackButton } from '../../shared/back-button/back-button';
import { NotificationService } from '../../shared/notification/notification.service';
import { CollectionService } from '../../services/collection-service';
import { DeckService } from '../../services/deck-service';
import {
  CollectionEntryDto,
  CollectionFilters,
  CollectionSort,
  CollectionView,
  NO_FILTERS,
  SearchMode,
} from '../../models/collection.models';
import {
  FilterChip,
  activeFilterCount,
  applyCollectionView,
  countTextMatches,
  keywordFacets,
  toggleChip,
  toggleValue,
} from './collection-filters';
import { groupSets } from './collection-sets';
import { formatCount, formatTotal, formatUsd } from './money';
import { EntryRow } from './entry-row/entry-row';
import { EntryTile } from './entry-tile/entry-tile';
import { AddCard } from './add-card/add-card';
import { DeckRow } from './deck-row/deck-row';
import { SetRow } from './set-row/set-row';
import { SetFilter } from './set-filter/set-filter';
import { FiltersSheet } from './filters-sheet/filters-sheet';

type CollectionTab = 'cards' | 'sets' | 'decks';

const VIEW_KEY = 'collection-view';
/** Cartas desenhadas por lote na grade: a lista já é virtual, a grade cresce ao rolar (#29). */
export const GRID_BATCH = 60;
const SORT_KEY = 'collection-sort';
const SUMMARY_KEY = 'collection-summary';

/** Altura da linha da lista, em px — o virtual scroll precisa dela fixa. */
const ROW_SIZE = 69;

/** Menos letras que isto e quase toda carta casa — a contagem não informaria nada. */
const TEXT_HINT_FROM = 3;

/**
 * Coleção pessoal. Responde três perguntas, nesta ordem: eu tenho essa carta,
 * esse deck cabe no que eu tenho, quanto isso vale.
 *
 * A lista é o padrão e a grade é alternativa: a lista mostra preço, idioma e
 * foil sem nenhum toque, que é exatamente a primeira e a terceira pergunta. A
 * grade é melhor só para folhear sem objetivo.
 *
 * `view` e `sort` ficam no localStorage; `query` e `filters` não — filtro que
 * sobrevive ao fechamento da tela faz o usuário achar que perdeu cartas.
 */
@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [
    ScrollingModule,
    NgIcon,
    HlmIcon,
    HlmDropdownMenuImports,
    BackButton,
    EntryRow,
    EntryTile,
    DeckRow,
    SetRow,
    SetFilter,
    FiltersSheet,
    AddCard,
  ],
  providers: [
    provideIcons({
      lucideSearch,
      lucideSlidersHorizontal,
      lucideLayoutGrid,
      lucideList,
      lucideArrowUpDown,
      lucideChevronDown,
      lucideChevronUp,
      lucidePlus,
      lucideX,
      lucideCirclePlus,
      lucideCloudOff,
      lucideLibraryBig,
      lucideDownload,
      lucideScrollText,
      lucideArrowRight,
    }),
  ],
  templateUrl: './collection.html',
  styleUrl: './collection.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Collection implements OnInit {
  private collection = inject(CollectionService);
  private decksService = inject(DeckService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly rowSize = ROW_SIZE;

  protected tab = signal<CollectionTab>('cards');
  protected view = signal<CollectionView>('list');
  protected sort = signal<CollectionSort>('name');
  protected query = signal('');
  /**
   * Como o termo do campo é aplicado. Um campo só, dois alvos: nome (padrão) ou
   * texto de regras. A troca acontece na linha de sugestão sob o campo, que
   * continua visível dizendo qual está valendo — não é modo escondido.
   */
  protected mode = signal<SearchMode>('name');
  protected filters = signal<CollectionFilters>(NO_FILTERS);
  /** Modal de filtros. Antes eram chips na tela; ver `filters-sheet`. */
  protected filtersOpen = signal(false);
  /** Folha de coleções: o eixo de edição não cabe em pílula (são dezenas). */
  protected setsSheetOpen = signal(false);
  /** Resumo (Cartas/Valor) recolhível: recolhido vira uma linha só, para a
   *  lista ganhar a altura dos painéis. A escolha fica no localStorage. */
  protected summaryOpen = signal(true);

  /** Folha de adicionar/editar: null fechada, 'new' ou a entrada em edição. */
  protected sheet = signal<'new' | CollectionEntryDto | null>(null);

  protected entries = this.collection.entries;
  protected summary = this.collection.summary;
  protected loading = this.collection.loading;
  protected decks = this.decksService.decks;
  protected loadingDecks = this.decksService.loading;
  protected collectionSets = this.collection.sets;
  protected loadingSets = this.collection.loadingSets;
  protected setsFailed = this.collection.setsFailed;

  /** As coleções da estante, agrupadas por família — local, sem ida à rede. */
  protected setGroups = computed(() => groupSets(this.entries()));

  protected readonly sortLabels: Record<CollectionSort, string> = {
    name: 'Nome',
    price: 'Preço',
    quantity: 'Quantidade',
    recent: 'Adicionada por último',
  };

  protected readonly sortOptions: CollectionSort[] = ['name', 'price', 'quantity', 'recent'];

  private byName = computed(() =>
    applyCollectionView(this.entries(), this.query(), 'name', this.filters(), this.sort()),
  );

  /** Quantas cartas o termo acha no texto de regras, dentro dos filtros ligados. */
  protected textMatches = computed(() =>
    countTextMatches(this.entries(), this.query(), this.filters()),
  );

  /**
   * O alvo que vale de fato. Nome é o padrão, mas nome sem nenhum resultado e
   * texto com resultado passa para o texto sozinho: "connives" não é nome de
   * carta, e a tela mostrava "Nenhuma carta com esse nome" logo abaixo da
   * sugestão — quem não tocava na sugestão lia que a busca não funcionava.
   */
  protected autoText = computed(
    () =>
      this.mode() === 'name' &&
      this.query().trim().length >= TEXT_HINT_FROM &&
      this.byName().length === 0 &&
      this.textMatches() > 0,
  );

  protected effectiveMode = computed<SearchMode>(() =>
    this.mode() === 'text' || this.autoText() ? 'text' : 'name',
  );

  protected visible = computed(() =>
    this.effectiveMode() === 'text'
      ? applyCollectionView(this.entries(), this.query(), 'text', this.filters(), this.sort())
      : this.byName(),
  );

  protected activeFilters = computed(() => activeFilterCount(this.filters()));

  /** Quantas cartas a grade desenha agora; a sentinela no fim soma mais um lote. */
  protected gridWindow = signal(GRID_BATCH);
  protected gridItems = computed(() => this.visible().slice(0, this.gridWindow()));
  protected gridHasMore = computed(() => this.visible().length > this.gridWindow());
  private gridSentinel = viewChild<ElementRef<HTMLElement>>('gridSentinel');
  private gridTiles = viewChild<ElementRef<HTMLElement>>('gridTiles');

  constructor() {
    // Busca, filtro, ordem ou modo novos: a grade recomeça do primeiro lote.
    effect(() => {
      this.query();
      this.filters();
      this.sort();
      this.mode();
      this.view();
      this.tab();
      untracked(() => {
        this.gridWindow.set(GRID_BATCH);
        // A grade rola por dentro: um resultado novo começa do topo, senão a
        // sentinela já estaria à vista e o lote voltaria a crescer sozinho.
        const tiles = this.gridTiles()?.nativeElement;
        if (tiles) tiles.scrollTop = 0;
      });
    });

    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') return;
    // A sentinela chega a 600px do fim da grade: mais um lote. A grade rola por
    // dentro, então a raiz do observador é ela (com a janela como raiz, a folga
    // não valeria). Observar de novo a cada lote faz o observador reavaliar
    // quando a sentinela continua perto.
    let observer: IntersectionObserver | null = null;
    let root: HTMLElement | null = null;
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
    effect(() => {
      const tiles = this.gridTiles()?.nativeElement ?? null;
      const sentinel = this.gridSentinel()?.nativeElement;
      this.gridWindow();
      if (tiles !== root) {
        observer?.disconnect();
        root = tiles;
        observer = tiles
          ? new IntersectionObserver(
              entries => {
                if (entries.some(entry => entry.isIntersecting) && this.gridHasMore()) {
                  this.gridWindow.update(size => size + GRID_BATCH);
                }
              },
              { root: tiles, rootMargin: '600px 0px' },
            )
          : null;
      }
      observer?.disconnect();
      if (observer && sentinel) observer.observe(sentinel);
    });
  }

  /** As habilidades da estante, para os chips do modal. */
  protected facets = computed(() => keywordFacets(this.entries()));

  /**
   * A linha de sugestão aparece quando há termo suficiente e há o que oferecer.
   * Zero resultado, zero linha: uma linha que promete nada só rouba altura.
   */
  protected showTextHint = computed(() => {
    if (this.tab() !== 'cards') return false;
    if (this.query().trim().length < TEXT_HINT_FROM) return false;
    // Zero em qualquer um dos dois modos, zero linha: no modo texto quem dá o
    // recado (e a volta para o nome) é o painel de vazio, e dizer "0 cartas"
    // logo acima dele é dizer duas vezes a mesma coisa.
    return this.textMatches() > 0;
  });

  /**
   * As coleções marcadas viram pílula na faixa de filtros ativos, como cor e
   * tipo — mas com nome, e não com sigla: "The Hobbit" é o que o usuário
   * marcou, "HOB" é o que o banco guarda.
   */
  protected setChips = computed(() => {
    const groups = this.setGroups();

    return this.filters().sets.map(code => {
      const family = groups.find(group => group.code === code);
      if (family) return { code, label: family.name };

      const child = groups
        .flatMap(group => group.members)
        .find(member => member.code === code);

      return { code, label: child?.name ?? code.toUpperCase() };
    });
  });

  /** Só os nomes, para a linha do eixo de edição dentro do modal. */
  protected setLabels = computed(() => this.setChips().map(chip => chip.label));

  protected totalCards = computed(() => formatCount(this.summary().totalCards));
  protected uniqueCards = computed(() => formatCount(this.summary().uniqueCards));
  protected totalValue = computed(() => formatTotal(this.summary().totalValueUsd));

  /** Nome numa linha, valor na de baixo: o separador " · " espremia os dois. */
  protected mostValuable = computed(() => {
    const top = this.summary().mostValuable;
    return top ? { name: top.name, price: `US$ ${formatUsd(top.priceUsd)}` } : null;
  });

  /** Por que a lista está vazia muda o que a tela oferece como saída. */
  protected emptyReason = computed<'none' | 'query' | 'text' | 'filters' | null>(() => {
    if (this.visible().length > 0) return null;
    if (this.entries().length === 0) return 'none';
    // Vazio buscando efeito não se resolve na Scryfall: o termo pode estar
    // errado, ou você simplesmente não tem carta que faça aquilo.
    if (this.query().trim().length > 0) return this.effectiveMode() === 'text' ? 'text' : 'query';
    if (this.activeFilters() > 0) return 'filters';
    return 'none';
  });

  /** O termo valendo como texto de regras — o que o campo do modal mostra. */
  protected textTerm = computed(() => (this.mode() === 'text' ? this.query() : ''));

  ngOnInit(): void {
    if (!this.isBrowser) return;

    this.view.set(this.stored(VIEW_KEY, ['list', 'grid'], 'list') as CollectionView);
    this.sort.set(
      this.stored(SORT_KEY, ['name', 'price', 'quantity', 'recent'], 'name') as CollectionSort,
    );
    this.summaryOpen.set(this.stored(SUMMARY_KEY, ['open', 'closed'], 'open') === 'open');

    // Voltar do fichário com "ver as minhas" já entra filtrado pela coleção.
    const fromBinder = this.route.snapshot.queryParamMap.get('edicao');
    if (fromBinder) {
      this.filters.set({ ...NO_FILTERS, sets: [fromBinder.toLowerCase()] });
      this.tab.set('cards');
    }

    this.collection.load().subscribe({
      next: () => {
        // Os preços são do dia da consulta. Revalidar em segundo plano é o que
        // mantém o total honesto sem fazer a tela esperar por ele.
        this.collection.refreshPrices();
      },
      error: error =>
        this.notify.apiError(error, { fallback: 'Não foi possível carregar a coleção.' }),
    });

    this.decksService.load().subscribe({ error: () => undefined });
  }

  /** `cdkVirtualFor` recicla os nós: sem chave estável a linha troca de carta. */
  protected readonly trackById = (_: number, entry: CollectionEntryDto) => entry.id;

  protected setTab(tab: CollectionTab): void {
    this.tab.set(tab);
    // O denominador de cada coleção é uma busca na Scryfall: só vale pagá-la
    // quando o usuário pede para ver a aba.
    if (tab === 'sets') this.collection.ensureSets();
  }

  protected retrySets(): void {
    this.collection.retrySets();
  }

  protected toggleView(): void {
    this.view.update(current => (current === 'list' ? 'grid' : 'list'));
    this.remember(VIEW_KEY, this.view());
  }

  protected toggleSummary(): void {
    this.summaryOpen.update(open => !open);
    this.remember(SUMMARY_KEY, this.summaryOpen() ? 'open' : 'closed');
  }

  protected setSort(sort: CollectionSort): void {
    this.sort.set(sort);
    this.remember(SORT_KEY, sort);
  }

  protected onChipToggled(chip: FilterChip): void {
    this.filters.update(filters => toggleChip(chip, filters));
  }

  protected toggleKeyword(keyword: string): void {
    this.filters.update(filters => ({
      ...filters,
      keywords: toggleValue(filters.keywords, keyword),
    }));
  }

  protected clearFilters(): void {
    this.filters.set(NO_FILTERS);
  }

  protected toggleSet(code: string): void {
    this.filters.update(filters => ({ ...filters, sets: toggleValue(filters.sets, code) }));
  }

  protected clearSets(): void {
    this.filters.update(filters => ({ ...filters, sets: [] }));
  }

  protected openSet(code: string): void {
    this.router.navigate(['/colecao/edicao', code]);
  }

  /**
   * Digitar volta a busca para nome, exceto quando ela já está no texto: quem
   * aceitou a sugestão está refinando o efeito, não recomeçando pelo nome.
   */
  protected onQueryInput(value: string): void {
    this.query.set(value);
    if (value.trim().length === 0) this.mode.set('name');
  }

  /** Aceitar a sugestão: o termo fica onde está, só o alvo muda. */
  protected searchInText(): void {
    this.mode.set('text');
  }

  protected searchInName(): void {
    this.mode.set('name');
  }

  /** O campo de texto do modal é o mesmo estado da linha de sugestão. */
  protected onTextFilterChanged(value: string): void {
    this.query.set(value);
    this.mode.set(value.trim().length > 0 ? 'text' : 'name');
  }

  protected clearQuery(): void {
    this.query.set('');
    this.mode.set('name');
  }

  protected openAdd(): void {
    this.sheet.set('new');
  }

  protected openEdit(entry: CollectionEntryDto): void {
    this.sheet.set(entry);
  }

  protected closeSheet(): void {
    this.sheet.set(null);
  }

  /** A coleção mudou, então o "quanto falta" de cada deck mudou junto. */
  protected onCollectionChanged(): void {
    this.decksService.load().subscribe({ error: () => undefined });
    // O "quanto falta" de cada coleção mudou junto com o dos decks.
    if (this.tab() === 'sets') this.collection.loadSets().subscribe({ error: () => undefined });
  }

  protected editingEntry(): CollectionEntryDto | null {
    const state = this.sheet();
    return state === 'new' || state === null ? null : state;
  }

  protected goToImport(destination: 'collection' | 'deck' = 'collection'): void {
    this.router.navigate(['/colecao/importar'], { queryParams: { destino: destination } });
  }

  /** O deck nasce pelo formulário: nome, commander e cores; a lista é opcional. */
  protected newDeck(): void {
    this.router.navigate(['/decks/novo']);
  }

  protected openDeck(id: string): void {
    this.router.navigate(['/decks', id]);
  }

  /** Busca sem resultado oferece a Scryfall: é a ponte para adicionar. */
  protected searchOnScryfall(): void {
    this.sheet.set('new');
  }

  private stored(key: string, allowed: string[], fallback: string): string {
    const value = localStorage.getItem(key);
    return value && allowed.includes(value) ? value : fallback;
  }

  private remember(key: string, value: string): void {
    if (!this.isBrowser) return;
    localStorage.setItem(key, value);
  }
}
