'use strict';

module.exports = {
  name: 'CaMundet',
  style: './style.css',
  menu: './menu.js',
  script: require('./files')(require('node:path').join(__dirname, 'client.js'))
};
