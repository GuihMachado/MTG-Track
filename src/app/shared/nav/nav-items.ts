export interface NavItem {
  route: string;
  icon: string;
  label: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Os destinos do app, agrupados como o menu lateral do desktop os mostra. A
 * folha do celular usa a mesma lista achatada — um destino novo entra aqui e
 * aparece nos dois.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Mesa',
    items: [
      { route: '/dashboard', icon: 'lucideHouse', label: 'Home' },
      { route: '/matchs', icon: 'lucideSwords', label: 'Partidas' },
      { route: '/ranking', icon: 'lucideCrown', label: 'Ranking' },
      { route: '/estatisticas', icon: 'lucideChartColumn', label: 'Estatísticas' },
    ],
  },
  {
    label: 'Acervo',
    items: [
      { route: '/colecao', icon: 'lucideLibraryBig', label: 'Coleção' },
      { route: '/proxies', icon: 'lucidePrinter', label: 'Proxies' },
      { route: '/cards', icon: 'lucideSearch', label: 'Buscar carta' },
    ],
  },
  {
    label: 'Casa',
    items: [{ route: '/rules', icon: 'lucideScrollText', label: 'Regras da Casa' }],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap(group => group.items);
