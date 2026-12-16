// Only a deliberate developer recovery link opens the legacy interface.
export function prefersV2() {
  return typeof location === 'undefined' || new URLSearchParams(location.search).get('classic') !== '1';
}

export const switchLabel = {
  de: 'Zu Rooted V2 wechseln',
  en: 'Switch to Rooted V2',
  lv: 'Pārslēgties uz Rooted V2',
};


export const fallbackLabel = {
  de: 'V2 konnte nicht geöffnet werden. Zurück zur bisherigen Ansicht?',
  en: 'V2 could not be opened. Return to the previous view?',
  lv: 'V2 nevarēja atvērt. Atgriezties iepriekšējā skatā?',
};
