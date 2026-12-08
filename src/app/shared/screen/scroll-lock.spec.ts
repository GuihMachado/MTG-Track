import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { ScrollLock } from './scroll-lock';

describe('ScrollLock', () => {
  let lock: ScrollLock;
  let root: HTMLElement;
  let scrollTo: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    lock = TestBed.inject(ScrollLock);
    const doc = TestBed.inject(DOCUMENT);
    root = doc.documentElement;
    root.style.overflow = '';
    scrollTo = vi.fn();
    Object.defineProperty(doc.defaultView!, 'scrollY', { value: 420, configurable: true });
    doc.defaultView!.scrollTo = scrollTo as unknown as typeof window.scrollTo;
  });

  it('trava a página e devolve a posição ao destravar', () => {
    lock.lock();
    expect(root.style.overflow).toBe('hidden');
    expect(lock.locked).toBe(true);
    lock.unlock();
    expect(root.style.overflow).toBe('');
    expect(scrollTo).toHaveBeenCalledWith(0, 420);
    expect(lock.locked).toBe(false);
  });

  it('com duas folhas empilhadas, só a última a fechar destrava', () => {
    lock.lock();
    lock.lock();
    lock.unlock();
    expect(root.style.overflow).toBe('hidden');
    expect(scrollTo).not.toHaveBeenCalled();
    lock.unlock();
    expect(root.style.overflow).toBe('');
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('destravar sem travar não faz nada', () => {
    lock.unlock();
    expect(root.style.overflow).toBe('');
    expect(scrollTo).not.toHaveBeenCalled();
    lock.lock();
    expect(root.style.overflow).toBe('hidden');
  });

  it('sob o bloqueio do CDK, guarda o top dele e deixa o CDK devolver a posição', () => {
    root.classList.add('cdk-global-scrollblock');
    root.style.top = '-250px';
    lock.lock();
    lock.unlock();
    expect(scrollTo).not.toHaveBeenCalled();
    lock.lock();
    root.classList.remove('cdk-global-scrollblock');
    root.style.top = '';
    lock.unlock();
    expect(scrollTo).toHaveBeenCalledWith(0, 250);
  });
});
