'use strict';

module.exports = function(electronApp, menuState) {
  return [
    [ 'Simulation öffnen', 'camundet-workspace' ],
    [ 'Allgemeine Einstellungen', 'camundet-settings' ],
    [ 'Ressourcen verwalten', 'camundet-resources' ],
    [ 'Arbeitszeitkalender', 'camundet-calendars' ]
  ].map(([ label, action ]) => ({
    label,
    enabled: () => Boolean(menuState.bpmn),
    action: () => electronApp.emit('menu:action', action)
  }));
};
