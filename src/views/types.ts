export interface ViewModule {
  el: HTMLElement;
  mount?(): void | Promise<void>;
  onShow?(): void;
  onHide?(): void;
}
