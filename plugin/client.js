(function() {
  'use strict';

  // A02 is read-only. Scenario editing belongs to later milestones.
  function SimulationInfo(props) {
    return 'Lila · Szenarioformat v1 · BPMN-ID: ' + props.element.id +
      ' · Parameterbearbeitung folgt in A03.';
  }

  function SimulationPropertiesProvider(propertiesPanel) {
    propertiesPanel.registerProvider(500, this);
  }

  SimulationPropertiesProvider.$inject = [ 'propertiesPanel' ];

  SimulationPropertiesProvider.prototype.getGroups = function(element) {
    return function(groups) {
      if (!element || !element.businessObject || element.labelTarget ||
          !element.businessObject.$instanceOf('bpmn:BaseElement')) {
        return groups;
      }

      return groups.concat([ {
        id: 'lila-simulation',
        label: 'Simulation',
        entries: [ {
          id: 'lila-simulation-info',
          element: element,
          component: SimulationInfo,
          isEdited: function() { return false; }
        } ]
      } ]);
    };
  };

  // Native Desktop Modeler registration contract, shared by Camunda 7 and 8.
  var plugins = window.plugins = window.plugins || [];
  plugins.push({
    type: 'bpmn.modeler.additionalModules',
    plugin: {
      __init__: [ 'lilaSimulationPropertiesProvider' ],
      lilaSimulationPropertiesProvider: [ 'type', SimulationPropertiesProvider ]
    }
  });
})();
