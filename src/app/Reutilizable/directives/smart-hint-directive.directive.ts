import { AfterViewInit, Directive, ElementRef, HostListener, Input, NgZone, OnDestroy, Optional, Renderer2 } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appSmartHint]',
  standalone: true
})
export class SmartHintDirectiveDirective implements AfterViewInit, OnDestroy {
  private hintEl: HTMLElement | null = null;
  private labelEl: HTMLElement | null = null;
  private formFieldEl: HTMLElement | null = null;
  private valueSub: any = null;
  private _timer: any = null;
  private listeners: Array<() => void> = [];
  private _forceHideLabel = false;

  @Input('appSmartHint') enabled: any = true;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private ngZone: NgZone,
    @Optional() private control: NgControl
  ) {}

  ngAfterViewInit(): void {
    if (!this.isEnabled()) return;
    const host = this.el.nativeElement as HTMLElement;
    // Encontrar el mat-form-field asociado
    this.formFieldEl = (host.tagName && host.tagName.toLowerCase() === 'mat-form-field')
      ? host
      : host.closest('mat-form-field');
    if (!this.formFieldEl) return;

    // Localizar label y hint (si existen)
    this.labelEl = this.formFieldEl.querySelector('mat-label, label[matformfieldfloatinglabel], .mdc-floating-label, .mat-form-field-label');
    this.hintEl = this.formFieldEl.querySelector('mat-hint, .mat-hint') as HTMLElement | null;

    // Si no existe hint, crear uno simple (no pesado)
    if (!this.hintEl) {
      const span = this.renderer.createElement('div');
      this.renderer.addClass(span, 'mat-hint');
      this.renderer.addClass(span, 'smart-generated-hint');
      this.renderer.setStyle(span, 'display', 'none');
      this.renderer.appendChild(this.formFieldEl, span);
      this.hintEl = span as HTMLElement;
    }

    // Estilos para label multilinea
    if (this.labelEl) {
      this.renderer.setStyle(this.labelEl, 'white-space', 'normal');
      this.renderer.setStyle(this.labelEl, 'display', 'block');
      this.renderer.setStyle(this.labelEl, 'line-height', '1.05');
      this.renderer.setStyle(this.labelEl, 'font-size', '0.92rem');
    }

    // Suscribir a cambios de valor si hay NgControl (reactive forms)
    if (this.control && (this.control as any).valueChanges) {
      this.valueSub = (this.control as any).valueChanges.subscribe(() => this.scheduleUpdate());
    }

    // Si hay un mat-select dentro del form-field, escuchar cambios de selección
    try {
      const matSelect = this.formFieldEl.querySelector('mat-select') as HTMLElement | null;
      if (matSelect) {
        // selectionChange es emitido por MatSelect; escuchar para actualizar hint
        this.listeners.push(this.renderer.listen(matSelect, 'selectionChange', () => this.scheduleUpdate()));
        // también detectar clicks/blur en el select trigger
        this.listeners.push(this.renderer.listen(matSelect, 'focusin', () => this.scheduleUpdate(true)));
        this.listeners.push(this.renderer.listen(matSelect, 'focusout', () => this.scheduleUpdate()));

        // Manejar mousedown dentro del overlay panel (cuando el usuario mantiene presionado)
        const panelId = matSelect.id ? `${matSelect.id}-panel` : null;
        const mdown = (ev: Event) => {
          try {
            const tgt = ev.target as Element | null;
            if (!tgt) return;
            if (panelId) {
              if (tgt.closest && tgt.closest(`#${panelId}`)) {
                this.forceHideLabelOn();
                return;
              }
            }
            // fallback: si se hace mousedown sobre una mat-option dentro de overlays
            if (tgt.closest && tgt.closest('mat-option, .mat-mdc-select-panel, .mat-select-panel')) {
              this.forceHideLabelOn();
            }
          } catch (e) {}
        };
        const mup = () => { this.forceHideLabelOff(); };
        this.listeners.push(this.renderer.listen(document, 'mousedown', mdown));
        this.listeners.push(this.renderer.listen(document, 'mouseup', mup));
      }
    } catch (e) {}

    // Estado inicial
    this.scheduleUpdate();
  }

  private isEnabled(): boolean {
    try {
      if (this.enabled === undefined || this.enabled === null) return true;
      if (typeof this.enabled === 'boolean') return this.enabled;
      if (typeof this.enabled === 'string') return this.enabled === '' || this.enabled.toLowerCase() === 'true';
      return Boolean(this.enabled);
    } catch (e) { return true; }
  }

  ngOnDestroy(): void {
    if (this._timer) clearTimeout(this._timer);
    if (this.valueSub && this.valueSub.unsubscribe) this.valueSub.unsubscribe();
    this.listeners.forEach(un => { try { un(); } catch (e) {} });
    this.listeners = [];
  }

  @HostListener('focusin', ['$event'])
  onFocusIn(): void {
    this.scheduleUpdate(true);
  }

  @HostListener('focusout', ['$event'])
  onFocusOut(): void {
    // Defer to allow selection updates
    this.scheduleUpdate();
  }

  @HostListener('input', ['$event'])
  onInput(): void {
    this.scheduleUpdate(true);
  }

  private getLabelText(): string {
    try {
      if (this.labelEl) return (this.labelEl.textContent || '').trim();
      const lab = this.formFieldEl?.querySelector('mat-label');
      return (lab && lab.textContent) ? lab.textContent.trim() : '';
    } catch (e) { return ''; }
  }

  private hasValue(): boolean {
    try {
      if (this.control && (this.control as any).value !== undefined) {
        const v = (this.control as any).value;
        if (Array.isArray(v)) return v.length > 0;
        return v !== null && v !== '';
      }
    } catch (e) {}
    // Fallback: comprobar input/textarea dentro del form-field
    try {
      const input = this.formFieldEl?.querySelector('input, textarea') as HTMLInputElement | HTMLTextAreaElement | null;
      if (input) return String(input.value || '').trim() !== '';
    } catch (e) {}

    // Comprobar mat-select: buscar texto visible en trigger
    try {
      const valueText = this.formFieldEl?.querySelector('.mat-mdc-select-min-line, .mat-select-min-line, .mat-mdc-select-value-text, .mat-select-value-text') as HTMLElement | null;
      if (valueText) {
        const txt = (valueText.textContent || '').trim();
        if (txt) return true;
      }
      const chips = this.formFieldEl?.querySelectorAll('.mat-chip, .mat-mdc-chip');
      if (chips && chips.length > 0) return true;
    } catch (e) {}
    return false;
  }

  private scheduleUpdate(forceShow: boolean | null = null) {
    if (!this.hintEl) return;
    if (this._timer) clearTimeout(this._timer);
    // run outside angular to avoid change-detection thrash
    this.ngZone.runOutsideAngular(() => {
      this._timer = setTimeout(() => {
        try {
          const shouldShow = (forceShow === true) ? true : (forceShow === false ? false : (this.hasValue() || this.isFocused()));
          this.ngZone.run(() => this.update(shouldShow));
        } catch (e) {}
      }, 20);
    });
  }

  private isFocused(): boolean {
    try {
      if (!this.formFieldEl) return false;
      return this.formFieldEl.contains(document.activeElement);
    } catch (e) { return false; }
  }

  private update(show: boolean) {
    if (!this.hintEl) return;
    const labelText = this.getLabelText();
    if (labelText) {
      // Sincronizar texto del hint con el label
      if ((this.hintEl.textContent || '').trim() !== labelText) this.hintEl.textContent = labelText;
    }
    // If force hide was requested (e.g., mouse held), honor it regardless
    if (this._forceHideLabel) {
      this.renderer.setStyle(this.hintEl, 'display', 'block');
      if (this.labelEl) {
        try { (this.labelEl as HTMLElement).style.setProperty('display', 'none', 'important'); } catch (e) { this.renderer.setStyle(this.labelEl, 'display', 'none'); }
        this.renderer.setAttribute(this.labelEl, 'aria-hidden', 'true');
      }
      return;
    }

    if (show) {
      this.renderer.setStyle(this.hintEl, 'display', 'block');
      if (this.labelEl) {
        // normal hide
        try { (this.labelEl as HTMLElement).style.removeProperty('display'); } catch (e) {}
        this.renderer.setStyle(this.labelEl, 'display', 'none');
        this.renderer.setAttribute(this.labelEl, 'aria-hidden', 'true');
      }
    } else {
      this.renderer.setStyle(this.hintEl, 'display', 'none');
      if (this.labelEl) {
        this.renderer.removeAttribute(this.labelEl, 'aria-hidden');
        try { (this.labelEl as HTMLElement).style.removeProperty('display'); } catch (e) {}
        this.renderer.setStyle(this.labelEl, 'display', 'block');
      }
    }
  }

  private forceHideLabelOn() {
    this._forceHideLabel = true;
    if (this.hintEl) this.renderer.setStyle(this.hintEl, 'display', 'block');
    if (this.labelEl) {
      try { (this.labelEl as HTMLElement).style.setProperty('display', 'none', 'important'); } catch (e) { this.renderer.setStyle(this.labelEl, 'display', 'none'); }
      this.renderer.setAttribute(this.labelEl, 'aria-hidden', 'true');
    }
  }

  private forceHideLabelOff() {
    this._forceHideLabel = false;
    // restore normal state after mouseup
    this.scheduleUpdate();
  }
}
