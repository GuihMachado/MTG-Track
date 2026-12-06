import { type NumberInput } from '@angular/cdk/coercion';
import { CdkMenu } from '@angular/cdk/menu';
import { computed, Directive, inject, input, numberAttribute, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { hlm } from '@spartan-ng/helm/utils';
import type { ClassValue } from 'clsx';

@Directive({
	selector: '[hlmDropdownMenu],hlm-dropdown-menu',
	hostDirectives: [CdkMenu],
	host: {
		'data-slot': 'dropdown-menu',
		'[attr.data-state]': '_state()',
		'[attr.data-side]': '_side()',
		'[class]': '_computedClass()',
		'[style.--side-offset]': 'sideOffset()',
		'[style.transform-origin]': '_origin()',
	},
})
export class HlmDropdownMenu {
	private readonly _host = inject(CdkMenu);

	protected readonly _state = signal('open');
	protected readonly _side = signal('top');
	/**
	 * O zoom de entrada cresce a partir da quina presa ao gatilho: com
	 * `align="end"` (avatar, ordenação) o menu brota do canto direito, perto de
	 * quem o abriu, e não do meio da borda de cima. Começa pela posição
	 * preferida, que já existe na construção, e é corrigida pela posição real
	 * (o CDK pode virar o menu) quando ela chega.
	 */
	// eslint-disable-next-line
	protected readonly _origin = signal(originOf((this._host as any)._parentTrigger?.menuPosition?.[0]));

	public readonly userClass = input<ClassValue>('', { alias: 'class' });
	protected readonly _computedClass = computed(() =>
		hlm(
			'glass-panel text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 my-[--spacing(var(--side-offset))] min-w-[8rem] overflow-x-hidden overflow-y-auto rounded-md p-1',
			this.userClass(),
		),
	);

	public readonly sideOffset = input<number, NumberInput>(1, { transform: numberAttribute });

	constructor() {
		this.setSideWithDarkMagic();
		// this is a best effort, but does not seem to work currently
		// TODO: figure out a way for us to know the host is about to be closed. might not be possible with CDK
		this._host.closed.pipe(takeUntilDestroyed()).subscribe(() => this._state.set('closed'));
	}

	private setSideWithDarkMagic() {
		/**
		 * This is an ugly workaround to at least figure out the correct side of where a submenu
		 * will appear and set the attribute to the host accordingly
		 *
		 * First of all we take advantage of the menu stack not being aware of the root
		 * object immediately after it is added. This code executes before the root element is added,
		 * which means the stack is still empty and the peek method returns undefined.
		 */
		const isRoot = this._host.menuStack.peek() === undefined;
		setTimeout(() => {
			// our menu trigger directive leaves the last position used for use immediately after opening
			// we can access it here and determine the correct side.
			// eslint-disable-next-line
			const ps = (this._host as any)._parentTrigger._spartanLastPosition;
			if (!ps) {
				// if we have no last position we default to the most likely option
				// I hate that we have to do this and hope we can revisit soon and improve
				this._side.set(isRoot ? 'top' : 'left');
				return;
			}
			const side = isRoot ? ps.originY : ps.originX === 'end' ? 'right' : 'left';
			this._side.set(side);
			if (isRoot) this._origin.set(originOf(ps));
		});
	}
}

/** Quina do menu presa ao gatilho, como `transform-origin`. Sem posição, o topo (o padrão de antes). */
function originOf(position: { overlayX?: string; overlayY?: string } | undefined): string {
	if (!position) return 'top';
	const x = position.overlayX === 'start' ? 'left' : position.overlayX === 'end' ? 'right' : 'center';
	const y = position.overlayY === 'bottom' ? 'bottom' : position.overlayY === 'center' ? 'center' : 'top';
	return `${x} ${y}`;
}
