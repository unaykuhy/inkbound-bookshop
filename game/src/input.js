// A single delegated input surface keeps mouse and keyboard actions identical.
export function bindInput(ui, dispatch, command) {
  // Native buttons supply Tab, Shift+Tab, Enter, and Space without a separate focus model.
  ui.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.command) command(button.dataset.command);
    else if (button.dataset.hotspot) dispatch('hotspot',button.dataset.hotspot);
    else if (button.dataset.item) dispatch('item',button.dataset.item);
    else if (button.dataset.action) {
      dispatch('action',button.dataset.action,ui.querySelector('#true-name')?.value);
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLInputElement) {
      if(event.key==='Escape') { command('close'); event.preventDefault(); }
      if(event.key==='Enter') { dispatch('action','write-name',event.target.value); event.preventDefault(); }
      return;
    }
    const keys = { Escape:'close', h:'hints', H:'hints', m:'mute', M:'mute', j:'journal', J:'journal' };
    if(keys[event.key]) { command(keys[event.key]); event.preventDefault(); }
    else if(event.key===' ' && document.activeElement===document.body) {
      dispatch('action','start'); event.preventDefault();
    }
  });
}
