// Popup listbox behaviour shared by <kloy-language-switcher> and select-type <kloy-field>.
// Markup: a trigger <button aria-haspopup="listbox"> and a <ul role="listbox" tabindex="-1">
// whose <li role="option"> children each carry an id.
//
// Keyboard: Enter / Space / ↑ / ↓ on the trigger opens; in the list ↑ ↓ Home End move,
// typing jumps to the next option starting with that text, Enter / Space selects,
// Esc closes (focus back on the trigger), Tab closes and moves on.
//
// floating: true renders the list in the top layer (Popover API) and positions it under the
// trigger, so it isn't clipped by overflow: hidden / transformed ancestors (the wizard viewport).

const supportsPopover =
  typeof HTMLElement !== "undefined" &&
  HTMLElement.prototype.hasOwnProperty("popover");
const GAP_PX = 6;
const EDGE_PX = 8;
const TYPEAHEAD_RESET_MS = 600;
const MAX_HEIGHT_PX = 288; // keep in sync with .listbox max-height (18rem)

export class Listbox {
  /**
   * @param {object} o
   * @param {HTMLElement} o.root      element that contains trigger + menu (outside clicks / focus close)
   * @param {HTMLButtonElement} o.button
   * @param {HTMLElement} o.menu
   * @param {() => number} o.selectedIndex   index of the currently selected option
   * @param {(option: HTMLElement) => void} o.onSelect
   * @param {boolean} [o.floating]
   */
  constructor({
    root,
    button,
    menu,
    selectedIndex,
    onSelect,
    floating = false,
  }) {
    Object.assign(this, { root, button, menu, selectedIndex, onSelect });
    this.floating = floating && supportsPopover;
    this.activeIndex = -1;
    this.typed = "";
    this.typedAt = 0;

    if (this.floating) {
      menu.popover = "manual";
      menu.classList.add("is-floating");
    }
    menu.hidden = true;

    button.addEventListener("click", () =>
      this.isOpen ? this.close() : this.open(),
    );
    button.addEventListener("keydown", (event) => {
      if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        this.open();
      }
    });
    menu.addEventListener("click", (event) => {
      const option = event.target.closest('[role="option"]');
      if (option && option.getAttribute("aria-disabled") !== "true")
        this.choose(option);
    });
    menu.addEventListener("mousemove", (event) => {
      const index = this.options.indexOf(
        event.target.closest('[role="option"]'),
      );
      if (index >= 0 && index !== this.activeIndex)
        this.setActive(index, { scroll: false });
    });
    menu.addEventListener("keydown", (event) => this.onKey(event));
    root.addEventListener("focusout", (event) => {
      if (this.isOpen && !root.contains(event.relatedTarget))
        this.close({ restoreFocus: false });
    });

    this.onDocumentPointer = (event) => {
      if (this.isOpen && !root.contains(event.target))
        this.close({ restoreFocus: false });
    };
    this.onViewportChange = () => this.position();
  }

  get options() {
    return [...this.menu.querySelectorAll('[role="option"]')];
  }

  get isOpen() {
    return !this.menu.hidden;
  }

  open() {
    if (this.isOpen || this.button.disabled) return;
    this.menu.hidden = false;
    if (this.floating) {
      this.menu.showPopover();
      this.position();
      window.addEventListener("scroll", this.onViewportChange, true);
      window.addEventListener("resize", this.onViewportChange);
    }
    document.addEventListener("pointerdown", this.onDocumentPointer);
    this.button.setAttribute("aria-expanded", "true");
    this.setActive(Math.max(0, this.selectedIndex()));
    this.menu.focus({ preventScroll: true });
  }

  close({ restoreFocus = true } = {}) {
    if (!this.isOpen) return;
    if (this.floating) {
      this.menu.hidePopover();
      window.removeEventListener("scroll", this.onViewportChange, true);
      window.removeEventListener("resize", this.onViewportChange);
    }
    this.menu.hidden = true;
    document.removeEventListener("pointerdown", this.onDocumentPointer);
    this.button.setAttribute("aria-expanded", "false");
    this.menu.removeAttribute("aria-activedescendant");
    if (restoreFocus) this.button.focus();
  }

  destroy() {
    this.close({ restoreFocus: false });
  }

  choose(option) {
    this.close();
    this.onSelect(option);
  }

  setActive(index, { scroll = true } = {}) {
    const options = this.options;
    if (!options.length) return;
    this.activeIndex = (index + options.length) % options.length;
    options.forEach((option, i) =>
      option.classList.toggle("is-active", i === this.activeIndex),
    );
    const active = options[this.activeIndex];
    this.menu.setAttribute("aria-activedescendant", active.id);
    if (scroll) active.scrollIntoView({ block: "nearest" });
  }

  onKey(event) {
    const last = this.options.length - 1;
    const moves = {
      ArrowDown: this.activeIndex + 1,
      ArrowUp: this.activeIndex - 1,
      Home: 0,
      End: last,
      PageDown: last,
      PageUp: 0,
    };
    if (event.key in moves) {
      event.preventDefault();
      this.setActive(moves[event.key]);
    } else if (event.key === "Enter" || (event.key === " " && !this.typed)) {
      event.preventDefault();
      const option = this.options[this.activeIndex];
      if (option) this.choose(option);
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.close();
    } else if (event.key === "Tab") {
      this.close({ restoreFocus: false });
    } else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      this.typeahead(event.key);
    }
  }

  /** Jumps to the next option whose text starts with what was just typed. */
  typeahead(char) {
    const now = Date.now();
    this.typed =
      now - this.typedAt > TYPEAHEAD_RESET_MS ? char : this.typed + char;
    this.typedAt = now;
    setTimeout(() => {
      if (Date.now() - this.typedAt >= TYPEAHEAD_RESET_MS) this.typed = "";
    }, TYPEAHEAD_RESET_MS);
    const query = this.typed.toLocaleLowerCase();
    const options = this.options;
    const start =
      this.typed.length === 1 ? this.activeIndex + 1 : this.activeIndex;
    for (let i = 0; i < options.length; i++) {
      const index = (start + i) % options.length;
      if (
        options[index].textContent.trim().toLocaleLowerCase().startsWith(query)
      ) {
        this.setActive(index);
        return;
      }
    }
  }

  /** Places the floating list under the trigger (or above it when there's no room below). */
  position() {
    if (!this.floating || !this.isOpen) return;
    const rect = this.button.getBoundingClientRect();
    const menu = this.menu;
    const below = window.innerHeight - rect.bottom - GAP_PX - EDGE_PX;
    const above = rect.top - GAP_PX - EDGE_PX;
    menu.style.width = `${rect.width}px`;
    menu.style.left = `${Math.max(EDGE_PX, Math.min(rect.left, window.innerWidth - rect.width - EDGE_PX))}px`;
    menu.style.maxHeight = "";
    const natural = Math.min(menu.scrollHeight + 2, MAX_HEIGHT_PX);
    const flip = natural > below && above > below;
    menu.style.maxHeight = `${Math.max(120, Math.min(natural, flip ? above : below))}px`;
    menu.style.top = flip
      ? `${rect.top - GAP_PX - Math.min(natural, above)}px`
      : `${rect.bottom + GAP_PX}px`;
    menu.classList.toggle("is-above", flip);
  }
}
