#!/usr/bin/env node
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const app = fs.readFileSync('app.js', 'utf8');
const legend = {open: false};
const classes = new Set();
const visual = {querySelector: () => legend, classList:{add: value => classes.add(value),remove: value => classes.delete(value)}};
const button = {disabled: false};
const message = {hidden: true, textContent: ''};
let downloaded = null;
const context = {
  document: {
    addEventListener() {},
    querySelector: () => visual,
    getElementById: id => ({climateExportPngButton:button, climateMapMessage:message})[id],
    createElement: () => ({click(){ downloaded = {href:this.href, name:this.download}; }})
  },
  window: {devicePixelRatio:1}, Intl, Date, Map, URLSearchParams,
  console, setTimeout: () => 0, clearTimeout() {},
  html2canvas: async () => {
    assert.equal(legend.open, true, 'La leyenda debe estar visible durante la captura');
    return {toDataURL: () => 'data:image/png;base64,dGVzdA=='};
  }
};
vm.createContext(context);
vm.runInContext(app, context);
(async () => {
  await vm.runInContext('exportClimateMapPng()', context);
  assert.match(downloaded.name, /^mapa-climatico-corrientes-\d{4}-\d{2}-\d{2}\.png$/);
  assert.match(downloaded.href, /^data:image\/png/);
  assert.equal(legend.open, false, 'Se restaura el estado original de la leyenda');
  assert.equal(button.disabled, false);
  assert.equal(classes.size, 0);
  context.html2canvas = async () => { throw new Error('fallo controlado'); };
  legend.open = true;
  await vm.runInContext('exportClimateMapPng()', context);
  assert.equal(legend.open, true, 'También se restaura al fallar');
  assert.equal(button.disabled, false);
  assert.match(message.textContent, /No fue posible exportar/);
  console.log('Exportación: incluye leyenda, conserva su estado y notifica fallas controladas.');
})().catch(error => { console.error(error); process.exitCode = 1; });
