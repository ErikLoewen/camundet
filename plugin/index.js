'use strict';

module.exports = {
  name: 'CaMundet',
  version: '0.1.1',
  style: './style.css',
  menu: './menu.js',
  script: require('./files')(require('node:path').join(__dirname, 'client.js'))
};
