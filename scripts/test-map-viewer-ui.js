#!/usr/bin/env node
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const rainfallBefore = fs.readFileSync('data/rainfall.json');

for (const id of ['climateFullscreenButton','climateExportPngButton','climateSatelliteOpacity','climateMapLegend','climateSatelliteDate','climateSatelliteDateStatus','climateSatelliteLatestButton']) {
  if (!html.includes(`id="${id}"`)) throw Error(`Falta el control ${id}`);
}
for (const group of ['Registros propios','Hidrometría','Satélite','Modelos']) {
  if (!html.includes(`<summary>${group}</summary>`)) throw Error(`Falta el grupo ${group}`);
}
if (!html.includes('<details class="climate-source-group climate-source-group-future" hidden>') || !html.includes('Administrativo (preparado)')) {
  throw Error('La tarjeta administrativa futura no está oculta y conservada para reactivación.');
}
if (html.includes('<summary>Administrativo (preparado)</summary>') && !html.includes('climate-source-group-future" hidden')) {
  throw Error('Administrativo (preparado) sigue visible en la UI pública.');
}
for (const id of ['mapPointDetailTitle','mapPointDetailEyebrow','mapPointOperationalDetail','inaHydrometryDetailCard']) {
  if (!html.includes(`id="${id}"`)) throw Error(`Falta el elemento operativo ${id}`);
}
for (const label of ['Referencia histórica comparable','Diferencia porcentual','Fuente','Fecha','Valor observado','Observación']) {
  if (!app.includes(label)) throw Error(`El panel no contempla ${label}`);
}
if (!app.includes('renderSatelliteLayerDetail') || !app.includes('exportClimateMapPng')) throw Error('Falta una función visible central del visor');
for (const requirement of [
  'https://alerta.ina.gob.ar/pub/datos/datos',
  'seriesId=',
  'timeStart=',
  'timeEnd=',
  'Cargando serie hidrométrica…',
  'No fue posible consultar el histórico en este momento.',
  'El último dato del gráfico puede diferir de la lectura más reciente.',
  'Umbrales publicados por INA / autoridades competentes',
  'Umbrales no disponibles para esta estación.',
  'No hay observaciones suficientes para graficar esta ventana.',
  'Serie observada disponible para la ventana seleccionada.',
  'data-ina-history-window="7d"',
  'data-ina-history-window="30d"',
  'inaHydrometryDetailCard',
  'container.hidden = false',
  'inaHistoryCacheKey(seriesId, windowKey)',
  "if (sourceId === 'ina') renderInaHydrometryPanel(station)"
]) if (!app.includes(requirement)) throw Error(`Falta el requisito del histórico INA: ${requirement}`);
if (!app.includes('ina-series-${seriesClass}')) throw Error('Los marcadores INA no permiten verificar inequívocamente su seriesId.');
for (const requirement of [
  'Evolución de la altura del río',
  "hourCycle: 'h23'",
  "'Última observación · '"
]) if (!app.includes(requirement)) throw Error(`Falta el ajuste UX INA: ${requirement}`);
const inaLayerSource = app.slice(app.indexOf('function renderInaPointLayer'), app.indexOf('function renderPrimaryHeightDetail'));
if (inaLayerSource.includes('bindPopup(')) throw Error('El marcador INA todavía abre un popup Leaflet redundante.');
if (app.includes('.slice(-14)')) throw Error('El visor todavía asume que 14 observaciones equivalen a 7 días.');
if (!app.includes('timeZone: INA_TIME_ZONE') || !app.includes('America/Argentina/Buenos_Aires')) throw Error('El histórico INA no explicita la hora local de Argentina.');
for (const requirement of [
  'function scheduleClimateMapInvalidate',
  'invalidateSize({ pan: false, animate: false })',
  'state.climateMap.resizeObserver = new ResizeObserver(() => scheduleClimateMapInvalidate(100))'
]) if (!app.includes(requirement)) throw Error(`Falta el recálculo controlado de Leaflet: ${requirement}`);
const css = fs.readFileSync('operational.css', 'utf8');
for (const requirement of ['align-items: start', 'isolation: isolate', 'scroll-margin-top:', '.ina-history-chart-wrap canvas', '.ina-hydrometry-card', 'grid-column: 1 / -1', '.ina-quick-indicators']) {
  if (!css.includes(requirement)) throw Error(`Falta el resguardo de layout del mapa: ${requirement}`);
}
for (const requirement of ['grid-template-columns: repeat(4, minmax(0, 1fr))', 'grid-template-columns: repeat(2, minmax(0, 1fr))', 'grid-template-columns: 1fr', 'grid-column: 1 / -1', 'justify-self: end']) {
  if (!css.includes(requirement)) throw Error(`Falta la disposición responsive de fuentes: ${requirement}`);
}
for (const control of ['climateSatelliteDate', 'climateSatelliteOpacity', 'climateInaToggle', 'climateSnihToggle', 'climateSaltoToggle', 'climateNasaToggle', 'climateGeoglowsToggle']) {
  if (!html.includes(`id="${control}"`)) throw Error(`Falta el control de fuente ${control}`);
}
for (const requirement of ['function updateClimatePointReference', 'climateHydrologyReference', 'fuentes puntuales visibles', 'inundación satelital']) {
  if (!app.includes(requirement)) throw Error(`Falta la actualización del resumen de fuentes: ${requirement}`);
}
const territorialMarkup = html.slice(html.indexOf('id="climateDepartmentDetail"'), html.indexOf('id="climatePointDetail"'));
for (const label of ['Período comparable','Observado del período','Promedio histórico comparable','Mínimo histórico comparable','Máximo histórico comparable','Diferencia','Diferencia porcentual','Actualización de datos']) {
  if (!html.includes(label)) throw Error(`Falta la métrica territorial: ${label}`);
}
for (const removed of ['Categoría descriptiva','<dt>Fuente</dt>','Cobertura 7 / 15 / 30 días']) {
  if (territorialMarkup.includes(removed)) throw Error(`El detalle territorial conserva información secundaria: ${removed}`);
}
for (const requirement of ['function updateClimateDailyStatuses', 'coverage7d: `${row.observations[7]}/7`']) {
  if (!app.includes(requirement)) throw Error(`El mapa no recalcula la lluvia diaria operativa: ${requirement}`);
}
if (!app.includes("fetchDataFile('rainfall-daily-summary.json').catch") || !app.includes('dailyGeneratedAt: typeof dailySummary?.generatedAt')) {
  throw Error('La metadata de actualización diaria no se carga con fallback opcional.');
}
if (!html.includes('<dt>Actualización de datos</dt>')) throw Error('Falta la etiqueta Actualización de datos.');
const territorialDetailSource = app.slice(app.indexOf('function renderClimateDepartmentDetail'), app.indexOf('function formatClimateMapValue'));
if (territorialDetailSource.includes('status.updatedAt') || !territorialDetailSource.includes('state.dailyGeneratedAt')) {
  throw Error('El detalle territorial todavía depende de status.updatedAt.');
}

const detailElements = new Map();
const context = {
  document: {
    addEventListener() {},
    getElementById(id) {
      if (!detailElements.has(id)) detailElements.set(id, { textContent: '' });
      return detailElements.get(id);
    }
  },
  Intl,
  Date,
  Map,
  URLSearchParams,
  console,
  setTimeout,
  clearTimeout
};
vm.createContext(context);
vm.runInContext(app, context);
for (const requirement of ['OPERATIONAL_SIGNAL_THRESHOLDS', 'function operationalRainSignal', 'function calculateOperationalSignal', 'mapDetailOperationalSignal']) {
  if (!app.includes(requirement) && !html.includes(requirement)) throw Error(`Falta la lógica de señales operativas: ${requirement}`);
}
const operationalSignalChecks = vm.runInContext(`(() => {
  state.climateMap.pointData = new Map();
  const warning = calculateOperationalSignal({ department: 'Capital', rainLastDateMm: 0, coverage1d: '1/1', rain3dMm: 112, coverage3d: '3/3', rain7dMm: 112, coverage7d: '7/7', rain15dMm: 112, coverage15d: '7/15', rain30dMm: 112, coverage30d: '7/30' });
  const insufficient = calculateOperationalSignal({ department: 'Capital', coverage1d: '0/1', coverage7d: '0/7', coverage15d: '0/15', coverage30d: '0/30' });
  const critical = calculateOperationalSignal({ department: 'Capital', rainLastDateMm: 101, coverage1d: '1/1', rain3dMm: 151, coverage3d: '3/3', rain7dMm: 201, coverage7d: '7/7', rain15dMm: 301, coverage15d: '15/15', rain30dMm: 451, coverage30d: '30/30' });
  return { warning, insufficient, critical };
})()`, context);
if (operationalSignalChecks.warning.level !== 'warning' || operationalSignalChecks.warning.rain.trigger.days !== 3 || operationalSignalChecks.warning.rain.trigger.threshold !== 100) throw Error(`Umbrales absolutos incorrectos: ${JSON.stringify(operationalSignalChecks.warning)}`);
if (operationalSignalChecks.insufficient.level !== 'none' || operationalSignalChecks.insufficient.rain.reasons.length) throw Error('La señal no queda sin datos cuando no hay observaciones recientes.');
if (operationalSignalChecks.critical.level !== 'critical') throw Error(`No se prioriza crítico operativo: ${JSON.stringify(operationalSignalChecks.critical)}`);
if (app.slice(app.indexOf('function operationalRainSignal'), app.indexOf('function operationalHydrometrySignal')).includes('dailyHistoricalWindowReference')) throw Error('La señal operativa usa promedios diarios históricos.');
const operationalDetailChecks = vm.runInContext(`(() => {
  const none = calculateOperationalSignal({ department: 'Capital', coverage1d: '0/1', coverage7d: '0/7', coverage15d: '0/15', coverage30d: '0/30' });
  renderOperationalSignalDetail({ department: 'Capital' }, none, {});
  const noSignal = document.getElementById('mapDetailOperationalSignal').innerHTML;
  const warning = calculateOperationalSignal({ department: 'Capital', rainLastDateMm: 0, coverage1d: '1/1', rain3dMm: 112, coverage3d: '3/3', rain7dMm: 112, coverage7d: '7/7', rain15dMm: 112, coverage15d: '7/15', rain30dMm: 112, coverage30d: '7/30' });
  renderOperationalSignalDetail({ department: 'Capital' }, warning, {});
  return { noSignal, warning: document.getElementById('mapDetailOperationalSignal').innerHTML };
})()`, context);
if (operationalDetailChecks.noSignal.includes('MOTIVOS ACTIVOS') || operationalDetailChecks.noSignal.includes('>—<')) throw Error('“Sin señal” todavía muestra la tarjeta de activación vacía.');
if (!operationalDetailChecks.noSignal.includes('los datos faltantes no indican ausencia de peligro') || !operationalDetailChecks.warning.includes('MOTIVOS ACTIVOS')) throw Error('El detalle operativo no distingue correctamente ausencia y presencia de señal.');
const fillOpacityChecks = vm.runInContext(`(() => {
  state.climateMap.geoLayer = null;
  applyClimateViewFromUrl(new URLSearchParams('mapFillOpacity=0'));
  const zero = { value: state.climateMap.departmentFillOpacity, label: document.getElementById('climateDepartmentOpacityValue').textContent };
  applyClimateViewFromUrl(new URLSearchParams('mapFillOpacity=15'));
  const fifteen = state.climateMap.departmentFillOpacity;
  applyClimateViewFromUrl(new URLSearchParams('mapFillOpacity=80'));
  return { zero, fifteen, eighty: state.climateMap.departmentFillOpacity };
})()`, context);
if (fillOpacityChecks.zero.value !== 0 || fillOpacityChecks.zero.label !== '0 %' || fillOpacityChecks.fifteen !== .15 || fillOpacityChecks.eighty !== .8) throw Error(`mapFillOpacity no respeta 0 %, 15 % y 80 %: ${JSON.stringify(fillOpacityChecks)}`);
if (app.includes('alerta por') || html.includes('alerta por')) throw Error('El contexto mensual se presenta como alerta.');
const timestampChecks = vm.runInContext(`(() => {
  state.climateMap.statuses = new Map();
  const historicalRows = [2023, 2024, 2025].flatMap((year, yearIndex) => Array.from({ length: 18 }, (_, index) => ({
    department: 'Capital',
    date: year + '-08-' + String(index + 1).padStart(2, '0'),
    rainfallMm: yearIndex + 2
  })));
  const observedRows = Array.from({ length: 18 }, (_, index) => ({ department: 'Capital', date: '2026-08-' + String(index + 1).padStart(2, '0'), rainfallMm: 1 }));
  state.dailyRecords = [...historicalRows, ...observedRows];
  state.dailyGeneratedAt = '2026-08-13T10:56:09';
  renderClimateDepartmentDetail({ department: 'Capital', referenceDateDaily: '2026-08-18', updatedAt: '2026-08-11T10:16:18' });
  const loaded = {
    updated: document.getElementById('mapDetailUpdated').textContent,
    period: document.getElementById('mapDetailComparablePeriod').textContent,
    observed: document.getElementById('mapDetailMonthlyObserved').textContent,
    average: document.getElementById('mapDetailMonthlyHistorical').textContent,
    minimum: document.getElementById('mapDetailMonthlyMinimum').textContent,
    maximum: document.getElementById('mapDetailMonthlyMaximum').textContent,
    difference: document.getElementById('mapDetailMonthlyDifference').textContent,
    differencePct: document.getElementById('mapDetailMonthlyDifferencePct').textContent
  };
  state.dailyGeneratedAt = null;
  renderClimateDepartmentDetail({ department: 'Capital', referenceDateDaily: '2026-08-18', updatedAt: '2026-08-11T10:16:18' });
  return {
    ...loaded,
    fallback: document.getElementById('mapDetailUpdated').textContent,
    rainColors: [-40, -20, 0, 20, 40, null].map(rainComparisonColor)
  };
})()`, context);
if (timestampChecks.updated !== '13/08/2026 · 07:56') throw Error(`Formato horario argentino incorrecto: ${timestampChecks.updated}`);
if (timestampChecks.fallback !== 'Actualización no disponible') throw Error(`Fallback incorrecto: ${timestampChecks.fallback}`);
if (timestampChecks.period !== '01/08/2026–18/08/2026') throw Error(`El período comparable es incorrecto: ${timestampChecks.period}`);
if (timestampChecks.observed !== '18 mm' || timestampChecks.average !== '54 mm' || timestampChecks.minimum !== '36 mm' || timestampChecks.maximum !== '72 mm') {
  throw Error(`Los extremos parciales no usan la misma ventana: ${JSON.stringify(timestampChecks)}`);
}
if (timestampChecks.difference !== '-36 mm' || timestampChecks.differencePct !== '-66,7 %') throw Error(`La comparación parcial es incorrecta: ${JSON.stringify(timestampChecks)}`);
if (JSON.stringify(timestampChecks.rainColors) !== JSON.stringify(['#dceefa','#a9d3ef','#5aa7d6','#197bb7','#084f83','#d7dedd'])) throw Error(`La escala azul relativa es incorrecta: ${timestampChecks.rainColors}`);
if (app.includes("element.hidden = true;\n  element.innerHTML = '';\n  return;\n  if (!layerConfig)")) throw Error('La leyenda satelital permanece bloqueada');
const externalLegendSource = app.slice(app.indexOf('function renderClimateExternalLegend'), app.indexOf('function climatePointBoundaryStyle'));
for (const requirement of ["layerConfig.id === 'nasaViirsFlood' || item.emphasis !== 'auxiliary'", 'climate-external-legend-head', 'GFM · inundación observada', 'satelliteLayerDateLabel(layerConfig)']) {
  if (!externalLegendSource.includes(requirement)) throw Error(`La leyenda satelital compacta perdió un dato clave: ${requirement}`);
}
for (const removed of ['layerConfig.sceneId','layerConfig.spatialResolution','legendUrls','Naturaleza: satelital','No se convierte en estaciones']) {
  if (externalLegendSource.includes(removed)) throw Error(`La leyenda satelital conserva detalle técnico: ${removed}`);
}
const externalLegendCss = css.slice(css.indexOf('.climate-external-legend {'), css.indexOf('.climate-map-legend strong'));
if (!externalLegendCss.includes('max-width: 210px') || !externalLegendCss.includes('overflow: hidden') || externalLegendCss.includes('overflow: auto')) throw Error('La leyenda satelital todavía ocupa demasiado espacio o permite scroll interno.');
const satelliteConfig = fs.readFileSync('data/external-api-config.json', 'utf8');
for (const category of ['Agua superficial','Inundación recurrente','Inundación detectada','Datos insuficientes']) {
  if (!satelliteConfig.includes(category)) throw Error(`Falta la clase oficial VIIRS ${category}`);
}
const viirsChecks = vm.runInContext(`(() => {
  const transparent = classifyViirsRasterCoverage({ tileCount: 1, transparent: 65536, surfaceWater: 0, recurringFlood: 0, flood: 0, insufficientData: 0, other: 0 });
  const insufficient = classifyViirsRasterCoverage({ tileCount: 1, transparent: 100, surfaceWater: 0, recurringFlood: 0, flood: 0, insufficientData: 900, other: 0 });
  const audited = classifyViirsRasterCoverage({ tileCount: 1, transparent: 100, surfaceWater: 8, recurringFlood: 1, flood: 1, insufficientData: 890, other: 0 });
  const noRelevant = classifyViirsRasterCoverage({ tileCount: 1, transparent: 100, surfaceWater: 50, recurringFlood: 0, flood: 0, insufficientData: 10, other: 0 });
  const layerConfig = { id: 'nasaViirsFlood', resolvedTime: '2026-08-18', acquiredAt: '2026-08-18T23:00:00.000Z' };
  return {
    transparent,
    insufficient,
    audited,
    noRelevant,
    displayDate: satelliteLayerDateLabel(layerConfig),
    time: layerConfig.resolvedTime
  };
})()`, context);
if (viirsChecks.transparent.state !== 'no-coverage' || !viirsChecks.transparent.message.includes('sin cobertura raster')) throw Error('VIIRS no identifica una imagen totalmente transparente.');
if (viirsChecks.insufficient.state !== 'insufficient' || !viirsChecks.insufficient.message.includes('interpretación limitada')) throw Error('VIIRS no identifica el predominio de Datos insuficientes.');
if (viirsChecks.audited.state !== 'insufficient-with-detections' || viirsChecks.audited.message !== 'Cobertura insuficiente predominante — se observan pequeñas áreas clasificadas como agua e inundación.') throw Error('VIIRS no describe correctamente el caso auditado del 18/08.');
if (viirsChecks.noRelevant.state !== 'no-relevant-areas' || !viirsChecks.noRelevant.message.includes('sin áreas relevantes detectadas')) throw Error('VIIRS no distingue cobertura sin Flood/Recurring Flood.');
if (viirsChecks.displayDate !== '18/8/2026' || viirsChecks.time !== '2026-08-18') throw Error(`La fecha visible y TIME de VIIRS no coinciden: ${JSON.stringify(viirsChecks)}`);
const satelliteTimelineChecks = vm.runInContext(`(() => {
  const dates = satelliteRecentDates(['2026-08-18','2026-08-17','2026-08-16','2026-08-11','2026-08-10'], '2026-08-18');
  const layerConfig = {
    id: 'nasaViirsFlood',
    layers: 'VIIRS_Combined_Flood_3-Day',
    serviceUrl: 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi',
    format: 'image/png',
    transparent: true,
    availableDates: dates,
    latestUsableDate: '2026-08-17',
    coverageByDate: new Map([
      ['2026-08-18', { state: 'no-coverage' }],
      ['2026-08-17', { state: 'insufficient' }],
      ['2026-08-16', { state: 'detections' }]
    ])
  };
  return {
    dates,
    latest: resolveSatelliteDateTarget(layerConfig, null, false),
    previous: resolveSatelliteDateTarget(layerConfig, '2026-08-16', true),
    outside: resolveSatelliteDateTarget(layerConfig, '2026-08-10', true),
    noCoverage: satelliteCoverageLabel(layerConfig, '2026-08-18'),
    insufficient: satelliteCoverageLabel(layerConfig, '2026-08-17'),
    available: satelliteCoverageLabel(layerConfig, '2026-08-16'),
    requestUrl: viirsCoverageRequestUrl(layerConfig, '2026-08-17')
  };
})()`, context);
if (JSON.stringify(satelliteTimelineChecks.dates) !== JSON.stringify(['2026-08-18','2026-08-17','2026-08-16','2026-08-11'])) throw Error(`La ventana satelital excede siete días: ${JSON.stringify(satelliteTimelineChecks.dates)}`);
if (satelliteTimelineChecks.latest.targetDate !== '2026-08-17' || satelliteTimelineChecks.latest.dateExplicit) throw Error('Última disponible no omite correctamente una fecha sin cobertura.');
if (satelliteTimelineChecks.previous.targetDate !== '2026-08-16' || !satelliteTimelineChecks.previous.dateExplicit) throw Error('No se puede seleccionar una escena anterior real.');
if (satelliteTimelineChecks.outside.targetDate !== '2026-08-17' || satelliteTimelineChecks.outside.dateExplicit) throw Error('Una fecha fuera de la ventana de siete días fue aceptada.');
if (satelliteTimelineChecks.noCoverage !== 'Sin cobertura para Corrientes' || satelliteTimelineChecks.insufficient !== 'Cobertura insuficiente' || satelliteTimelineChecks.available !== 'Datos disponibles') throw Error(`Los estados temporales VIIRS son incorrectos: ${JSON.stringify(satelliteTimelineChecks)}`);
if (!satelliteTimelineChecks.requestUrl.includes('time=2026-08-17') || !satelliteTimelineChecks.requestUrl.includes('layers=VIIRS_Combined_Flood_3-Day')) throw Error('La verificación de cobertura no usa la fecha y producto VIIRS seleccionados.');
const dateSelectionSource = app.slice(app.indexOf('function selectClimateSatelliteDate'), app.indexOf('function selectClimateHydrologyLayer'));
if (!dateSelectionSource.includes('entry.layer.setParams({ time: targetDate })') || dateSelectionSource.includes('fitClimateMapToCorrientes') || dateSelectionSource.includes('setView(')) throw Error('Cambiar la fecha reinicia el mapa o no actualiza TIME.');
if (!app.includes("params.set('mapSatelliteDate', selectedRaster.config.resolvedTime)") || !app.includes("params.get('mapSatelliteDate')")) throw Error('La fecha satelital no persiste en la URL.');
for (const category of ['Agua abierta','Vegetación inundada','Sin agua','Datos no disponibles / máscaras']) {
  if (!satelliteConfig.includes(category)) throw Error(`Falta la clase ejecutiva OPERA ${category}`);
}
for (const category of ['Extensión de inundación observada','Agua observada','Cobertura / footprint']) {
  if (!satelliteConfig.includes(category)) throw Error(`Falta la clase ejecutiva GFM ${category}`);
}
if (!app.includes('Qué muestra esta capa') || app.includes("[['Estado observado', detail.status]")) throw Error('El panel satelital conserva una etiqueta técnica.');
if (!html.includes('Escenas recientes verificadas, hasta 7 días hacia atrás.') || html.includes('Ráster remoto con fecha de escena')) throw Error('El selector temporal satelital no comunica su límite operativo.');
if (!html.includes('app.js?v=20260904-2') || html.includes('app.js?v=20260827-1') || html.includes('app.js?v=20260826-4') || html.includes('app.js?v=20260819-1')) throw Error('El HTML no invalida la versión anterior del JavaScript del visor.');
const satelliteControlChecks = vm.runInContext(`(() => {
  const elements = ['climateSatelliteDate','climateSatelliteDateStatus','climateSatelliteLatestButton']
    .reduce((result, id) => ({ ...result, [id]: document.getElementById(id) }), {});
  const makeConfig = (id, dates, extras = {}) => ({
    id,
    available: true,
    availableDates: dates,
    latestUsableDate: dates[0] || null,
    resolvedTime: dates[0] || null,
    dateExplicit: false,
    datesLoading: false,
    coverageByDate: new Map(),
    usesTimeParameter: true,
    ...extras
  });
  const viirs = makeConfig('nasaViirsFlood', ['2026-08-18','2026-08-17']);
  viirs.coverageByDate.set('2026-08-18', { state: 'detections' });
  viirs.coverageByDate.set('2026-08-17', { state: 'insufficient' });
  const opera = makeConfig('operaS1', ['2026-08-16','2026-08-14']);
  const gfm = makeConfig('gfmObservedFlood', ['2026-08-19','2026-08-16']);
  state.climateMap.wmsLayers = new Map([
    ['nasaViirsFlood', { config: viirs, layer: {} }],
    ['operaS1', { config: opera, layer: {} }],
    ['gfmObservedFlood', { config: gfm, layer: {} }]
  ]);

  state.climateMap.activeHydrologyLayer = 'nasaViirsFlood';
  renderSatelliteDateControl();
  const viirsSelected = {
    enabled: !elements.climateSatelliteDate.disabled,
    options: elements.climateSatelliteDate.innerHTML,
    status: elements.climateSatelliteDateStatus.textContent,
    activeId: activeSatelliteLayerEntry()?.config.id
  };

  state.climateMap.activeHydrologyLayer = 'none';
  renderSatelliteDateControl();
  const noneSelected = {
    disabled: elements.climateSatelliteDate.disabled,
    status: elements.climateSatelliteDateStatus.textContent
  };

  state.climateMap.activeHydrologyLayer = 'operaS1';
  opera.availableDates = [];
  opera.datesLoading = true;
  renderSatelliteDateControl();
  const loading = elements.climateSatelliteDateStatus.textContent;
  opera.datesLoading = false;
  renderSatelliteDateControl();
  const empty = elements.climateSatelliteDateStatus.textContent;

  opera.availableDates = ['2026-08-16','2026-08-14'];
  opera.latestUsableDate = '2026-08-16';
  opera.resolvedTime = '2026-08-16';
  renderSatelliteDateControl();
  const operaOptions = elements.climateSatelliteDate.innerHTML;
  state.climateMap.activeHydrologyLayer = 'gfmObservedFlood';
  renderSatelliteDateControl();
  const gfmOptions = elements.climateSatelliteDate.innerHTML;
  return { viirsSelected, noneSelected, loading, empty, operaOptions, gfmOptions };
})()`, context);
if (!satelliteControlChecks.viirsSelected.enabled || satelliteControlChecks.viirsSelected.activeId !== 'nasaViirsFlood') throw Error(`VIIRS seleccionado no habilita el control: ${JSON.stringify(satelliteControlChecks)}`);
if (!satelliteControlChecks.viirsSelected.options.includes('2026-08-18') || !satelliteControlChecks.viirsSelected.options.includes('2026-08-17')) throw Error('El selector VIIRS no carga sus fechas reales recientes.');
if (!satelliteControlChecks.noneSelected.disabled || satelliteControlChecks.noneSelected.status !== 'Seleccioná una capa satelital.') throw Error('El control no se deshabilita correctamente cuando no hay capa.');
if (satelliteControlChecks.loading !== 'Cargando fechas disponibles…' || satelliteControlChecks.empty !== 'No hay escenas recientes disponibles.') throw Error('Los estados de carga y ausencia de fechas son ambiguos.');
if (!satelliteControlChecks.operaOptions.includes('2026-08-16') || satelliteControlChecks.operaOptions.includes('2026-08-15')) throw Error('OPERA fabrica fechas no disponibles.');
if (!satelliteControlChecks.gfmOptions.includes('2026-08-19') || satelliteControlChecks.gfmOptions.includes('2026-08-18')) throw Error('GFM fabrica fechas no disponibles.');
for (const category of ['Precipitaciones','Altura de ríos','Observación satelital','Modelos / pronósticos']) {
  if (!html.includes(category)) throw Error(`Falta la categoría visual ${category}`);
}
for (const mapping of [
  "ina: { label: 'Altura del río · INA', category: 'hydrometry', color: CLIMATE_CATEGORY_COLORS.hydrometry",
  "snih: { label: 'Altura del río · SNIH', category: 'hydrometry', color: CLIMATE_CATEGORY_COLORS.hydrometry",
  "salto: { label: 'Altura del río · Salto Grande', category: 'hydrometry', color: CLIMATE_CATEGORY_COLORS.hydrometry",
  "nasa: { label: 'Precipitación modelada · NASA POWER', category: 'models', color: CLIMATE_CATEGORY_COLORS.models",
  "geoglows: { label: 'Caudal pronosticado · GEOGLOWS', category: 'models', color: CLIMATE_CATEGORY_COLORS.models"
]) if (!app.includes(mapping)) throw Error('Una fuente no comparte el color de su categoría');
const rainLayerSource = app.slice(app.indexOf('function rainPointComparison'), app.indexOf('function renderRainPointDetail'));
if (!app.includes('const RAIN_COMPARISON_SCALE')) throw Error('Falta la escala azul común de precipitación.');
for (const requirement of ['dailyHistoricalWindowReference(state.dailyRecords','historicalAverageMm','differenceMm','radius: 5.8','wireClimatePointSelection(marker, options)']) {
  if (!rainLayerSource.includes(requirement)) throw Error(`La lluvia no usa comparación visual homogénea: ${requirement}`);
}
if (rainLayerSource.includes('Math.sqrt') || rainLayerSource.includes('sourceInfo.color')) throw Error('La lluvia todavía varía tamaño o color por fuente/magnitud.');
const hydrometrySource = app.slice(app.indexOf('function renderInaPointLayer'), app.indexOf('function renderNasaPointLayer'));
for (const requirement of ['function hydrometryTrend', 'function hydrometryTrendSource', 'trendSource', 'HYDROMETRY_TREND_TOLERANCE_M = 0.03', 'function hydrometryVisualState', 'function hydrometryMarker', 'L.divIcon', 'hydrometry-marker-symbol', 'function hydrometryTooltipHtml']) {
  if (!app.includes(requirement)) throw Error(`Falta la simbología de tendencia hidrométrica: ${requirement}`);
}
if (!hydrometrySource.includes("hydrometryMarker(station, 'ina')") || !app.includes('hydrometryMarker(station, sourceId, { popup: true })')) {
  throw Error('Las capas hidrométricas no comparten el marcador compuesto.');
}
if (hydrometrySource.includes('L.circleMarker')) throw Error('La hidrometría conserva el marcador circular anterior.');
if (hydrometrySource.includes('permanent: true')) throw Error('Las etiquetas hidrométricas siguen visibles en todo nivel de zoom.');
if (!app.includes("const showHeightLabels = map.getZoom() >= 11") || !app.includes("state.climateMap.map.on('zoomend', updateHydrometryLabelsForZoom)")) throw Error('Las etiquetas hidrométricas no dependen del zoom.');
const modelSource = app.slice(app.indexOf('function renderNasaPointLayer'), app.indexOf('function refreshGeoglowsCoverage'));
for (const requirement of ["icon: climateModelIcon('rain')", "icon: climateModelIcon('flow')", 'Precipitación modelada · NASA POWER', 'Caudal pronosticado · GEOGLOWS']) {
  if (!modelSource.includes(requirement)) throw Error(`Los modelos no se distinguen por forma y variable: ${requirement}`);
}
if (!app.includes("className: `climate-model-div-icon model-${modelKind}-icon`") || modelSource.includes('Math.sqrt')) throw Error('Los modelos no usan símbolos huecos y estables.');
for (const requirement of ['function wireClimatePointSelection','selectedPointMarker','is-selected','Respecto de lo habitual','Muy por debajo','Muy por encima']) {
  if (!app.includes(requirement) && !css.includes(requirement)) throw Error(`Falta el requisito visual del mapa: ${requirement}`);
}
const modelLegendCss = css.slice(css.lastIndexOf('.climate-nature-legend .category-models'));
if (!modelLegendCss.includes('background: transparent') || !modelLegendCss.includes('border: 2px solid #7656a8')) throw Error('La leyenda no distingue los modelos con un círculo hueco.');
for (const requirement of ['Precipitación modelada','Caudal pronosticado','model-rain-symbol','model-flow-symbol']) {
  if (!app.includes(requirement)) throw Error(`Falta la leyenda secundaria de modelos: ${requirement}`);
}
for (const requirement of ['.model-rain-icon span','.model-flow-icon span','transform: rotate(45deg)','.climate-model-div-icon.is-selected']) {
  if (!css.includes(requirement)) throw Error(`Falta el estilo diferenciado o seleccionado de modelos: ${requirement}`);
}
for (const requirement of ['scrollWheelZoom: true','doubleClickZoom: true','touchZoom: true','wheelDebounceTime: 40','wheelPxPerZoomLevel: 80']) {
  if (!app.includes(requirement)) throw Error(`Falta la interacción práctica de zoom: ${requirement}`);
}
for (const requirement of ['id="climateHydrometrySummary"', 'Resumen hidrométrico', 'id="climateSelectedPointSummary"', 'climate-hydrometry-trend-help', '↑ sube · ↓ baja · • permanece/sin dato']) {
  if (!html.includes(requirement)) throw Error(`Falta la integración departamental de hidrometría: ${requirement}`);
}
if (!html.includes('class="climate-map-underlay"') || !app.includes('id="climateHydrometryEvolutionLink"') || !app.includes("scrollIntoView({ behavior: 'smooth', block: 'start' })")) throw Error('El resumen y el acceso al gráfico hidrométrico no comparten el espacio bajo el mapa.');
const hydrometrySummaryCss = css.slice(css.indexOf('.climate-map-underlay'), css.indexOf('.climate-operational-signal{display:grid', css.indexOf('.climate-map-underlay')));
if (!hydrometrySummaryCss.includes('grid-template-columns:minmax(0,1fr) minmax(0,1fr)') || hydrometrySummaryCss.includes('.climate-hydrometry-summary{height:100%')) throw Error('El resumen hidrométrico todavía reserva altura vacía.');
const hydrometryTrendChecks = vm.runInContext(`(() => {
  const make = (height = {}) => ({ name: 'Estación de prueba', latestHeight: { valueM: 1, date: '2026-08-28T12:00:00Z', ...height } });
  return {
    published: hydrometryTrend(make({ valueM: 1, previousValueM: 0, trend: 'crece' })),
    calculatedUp: hydrometryTrend(make({ valueM: 1.04, previousValueM: 1 })),
    calculatedDown: hydrometryTrend(make({ valueM: .96, previousValueM: 1 })),
    toleranceUp: hydrometryTrend(make({ valueM: 1.03, previousValueM: 1 })),
    toleranceSteady: hydrometryTrend(make({ valueM: 1.029, previousValueM: 1 })),
    series: hydrometryTrend(make({ valueM: 1.05, previousValueM: null, timeseries: [['2026-08-28T11:00:00Z', 1], ['2026-08-28T12:00:00Z', 1.02]] })),
    insufficient: hydrometryTrend(make({ previousValueM: null, timeseries: [] })),
    publishedSteady: hydrometryTrend(make({ valueM: 2, previousValueM: 1, trend: 'estable' })),
    saltoCalculated: hydrometryTrend({ sourceId: 'salto', latestHeight: { valueM: 2.04, previousValueM: 2, trend: 'sube', date: '2026-08-28T12:00:00Z' } }),
    normal: hydrometryVisualState(make({ valueM: 2, status: 'normal', alertLevelM: 5, evacuationLevelM: 8 })),
    alert: hydrometryVisualState(make({ valueM: 6, alertLevelM: 5, evacuationLevelM: 8 })),
    evacuation: hydrometryVisualState(make({ valueM: 9, alertLevelM: 5, evacuationLevelM: 8 })),
    low: hydrometryVisualState(make({ valueM: 1, status: 'aguas bajas', lowWaterLevelM: 2 })),
    noThreshold: hydrometryVisualState(make({ valueM: 2 })),
    tooltip: hydrometryTooltipHtml(make({ valueM: 1.5, trend: 'baja', status: 'normal', date: '2026-08-28T12:00:00Z' })),
    unavailableTooltip: hydrometryTooltipHtml(make({ valueM: 1.5, status: 'normal', date: '2026-08-28T12:00:00Z' }))
  };
})()`, context);
if (hydrometryTrendChecks.published.key !== 'up' || hydrometryTrendChecks.published.source !== 'published' || hydrometryTrendChecks.published.trendSource !== 'published') throw Error('No se prioriza la tendencia publicada por la fuente.');
if (hydrometryTrendChecks.calculatedUp.key !== 'up' || hydrometryTrendChecks.calculatedUp.trendSource !== 'calculated' || hydrometryTrendChecks.calculatedDown.key !== 'down' || hydrometryTrendChecks.series.key !== 'up') throw Error(`La tendencia calculada desde lecturas válidas es incorrecta: ${JSON.stringify(hydrometryTrendChecks)}`);
if (hydrometryTrendChecks.toleranceUp.key !== 'up' || hydrometryTrendChecks.toleranceSteady.key !== 'steady') throw Error('La tolerancia hidrométrica de 0,03 m no se aplica en los límites esperados.');
if (hydrometryTrendChecks.insufficient.key !== 'unknown' || hydrometryTrendChecks.insufficient.symbol !== '•' || hydrometryTrendChecks.insufficient.label !== 'Tendencia no disponible' || hydrometryTrendChecks.insufficient.trendSource !== 'insufficient' || hydrometryTrendChecks.publishedSteady.key !== 'steady' || hydrometryTrendChecks.saltoCalculated.trendSource !== 'calculated') throw Error('No se representan correctamente los casos sin dato, permanece o tendencia calculada.');
if (hydrometryTrendChecks.normal.key !== 'normal' || hydrometryTrendChecks.alert.key !== 'alert' || hydrometryTrendChecks.evacuation.key !== 'evacuation' || hydrometryTrendChecks.evacuation.color !== '#c4474f' || hydrometryTrendChecks.low.key !== 'low' || hydrometryTrendChecks.noThreshold.key !== 'no-threshold') throw Error(`Los estados visuales hidrométricos son incorrectos: ${JSON.stringify(hydrometryTrendChecks)}`);
for (const text of ['Estación de prueba', '1,5', 'Baja', 'Sin umbral', '28/08/2026']) if (!hydrometryTrendChecks.tooltip.includes(text)) throw Error(`El tooltip hidrométrico no contiene ${text}.`);
for (const text of ['Tendencia no disponible', 'Sin umbral', '28/08/2026']) if (!hydrometryTrendChecks.unavailableTooltip.includes(text)) throw Error(`El tooltip sin tendencia no contiene ${text}.`);
if (hydrometryTrendChecks.unavailableTooltip.includes('?')) throw Error('El tooltip sin tendencia todavía muestra el signo ?.');
if (!app.includes('hydrometryLegendMarkup()') || !app.includes('Evacuación') || !app.includes('Aguas bajas') || !app.includes('Sin umbral') || app.includes("symbol: '?'")) throw Error('La leyenda o los marcadores todavía muestran una tendencia hidrométrica ambigua.');
if (html.includes('· ? sin dato') || app.includes("symbol: '?'")) throw Error('Todavía se muestra el signo ? para tendencia insuficiente.');
for (const requirement of ['id="climateDepartmentOpacity"', 'climateDepartmentFillPane', 'climateRasterPane', 'climateDepartmentBoundaryPane', 'pane: \'climateDepartmentFillPane\'', 'pane: \'climateDepartmentBoundaryPane\'', 'mapFillOpacity']) {
  if (!app.includes(requirement) && !html.includes(requirement)) throw Error(`Falta la superposición visual independiente: ${requirement}`);
}
for (const requirement of ['function climatePointBoundaryStyle', "fillOpacity: state.climateMap.departmentFillOpacity", "state.climateMap.activeHydrologyLayer === 'none' ? 0.8 : 0.35"]) {
  if (!app.includes(requirement)) throw Error(`Falta el control de profundidad visual del mapa: ${requirement}`);
}
for (const requirement of ['Registro puntual de lluvia', 'className: \'climate-rain-point-tooltip\'', 'formatClimateMm(point.rainfallMm)', 'formatDate(point.date)']) {
  if (!app.includes(requirement)) throw Error(`Falta la jerarquía cuantitativa de lluvia puntual: ${requirement}`);
}
const rainTooltip = app.slice(app.indexOf("marker.bindTooltip(`<strong>Registro puntual de lluvia"), app.indexOf("marker.bindPopup(`<strong>Registro puntual de lluvia"));
for (const forbidden of ['differencePct', 'Variación relativa', 'Observación puntual/local', 'Referencia histórica comparable']) {
  if (rainTooltip.includes(forbidden)) throw Error(`El tooltip puntual todavía contiene información secundaria: ${forbidden}`);
}
const rainPopup = app.slice(app.indexOf("marker.bindPopup(`<strong>Registro puntual de lluvia"), app.indexOf('wireClimatePointSelection(marker, options)'));
for (const forbidden of ['differencePct', 'Variación relativa', 'Observación puntual/local', 'Referencia histórica comparable']) {
  if (rainPopup.includes(forbidden)) throw Error(`El popup puntual todavía contiene información secundaria: ${forbidden}`);
}
if (!app.includes("value: formatClimateSigned(differenceMm, 'mm')") || !html.includes('Mayor diferencia absoluta (mm)')) throw Error('La diferencia absoluta no es la lectura principal del dashboard.');
if (html.indexOf('<th>Diferencia (mm)</th>') > html.indexOf('<th>Diferencia (%)</th>')) throw Error('La tabla departamental prioriza la diferencia porcentual sobre milímetros.');
for (const forbidden of ['+568,7 %</strong>', 'Alerta oficial', 'Riesgo crítico']) {
  if (html.includes(forbidden) || app.includes(forbidden)) throw Error(`Persistió una lectura de alerta no permitida: ${forbidden}`);
}
if (html.includes('climateHydrometryToggle')) throw Error('La vista conserva un toggle hidrométrico redundante en lugar de las solapas originales.');
for (const requirement of ['function renderSelectedPointSummary', 'renderSelectedPointSummary(detail, action)', 'climatePointSummaryAction']) {
  if (!app.includes(requirement)) throw Error(`La selección de modelos no tiene un detalle visible: ${requirement}`);
}
if (!html.includes('class="climate-map-underlay"') || !app.includes('const reading = kind === \'rain\'') || !app.includes("kind === 'rain'")) throw Error('Falta la grilla o la separación de datos para lluvia bajo el mapa.');
if (html.indexOf('class="climate-map-underlay"') < html.indexOf('class="climate-map-layout"') || html.indexOf('id="inaHydrometryDetailCard"') < html.indexOf('class="climate-map-underlay"')) throw Error('El resumen/detalle hidrométrico no está debajo de la grilla completa del mapa.');
const summaryCss = css.slice(css.indexOf('.climate-map-underlay'));
if (!summaryCss.includes('grid-template-columns:minmax(0,1fr) minmax(0,1fr)') || !summaryCss.includes('height:auto') || summaryCss.includes('.climate-hydrometry-summary{height:100%')) throw Error('El área bajo el mapa conserva altura o columnas vacías innecesarias.');
if (!app.includes("fillOpacity >= 0 && fillOpacity <= 80") || !app.includes('Math.max(0, Math.min(0.8')) throw Error('mapFillOpacity=0 dejó de estar permitido.');
const selectedSummarySource = app.slice(app.indexOf('function renderSelectedPointSummary'), app.indexOf('function latestDateForSource'));
if (!selectedSummarySource.includes("kind === 'rain'") || !selectedSummarySource.includes("detail.presentationType === 'ina-height'")) throw Error('La ficha seleccionada no diferencia lluvia de hidrometría.');
for (const requirement of ['function relevantHydrometryPoints', 'climateGeometryContains(feature.geometry, point.lng, point.lat)', 'point.distance <= 1.6 ** 2', 'Sin estaciones hidrométricas cercanas para este departamento']) {
  if (!app.includes(requirement)) throw Error(`Falta la búsqueda espacial de hidrometría relevante: ${requirement}`);
}
if (!app.includes('renderClimateDepartmentDetail(state.climateMap.statuses.get(state.climateMap.selectedDepartment)')) throw Error('La selección de estación no actualiza el resumen hidrométrico territorial.');
const noThresholdPresentation = vm.runInContext(`(() => {
  relevantHydrometryPoints = () => [{ name: 'Ejemplo', latestHeight: { valueM: 0, date: '2026-12-08T03:00:00Z' } }];
  renderOperationalSignalDetail({department:'Capital',referenceDateDaily:'2026-12-02'}, {
    level:'attention', label:'Atención', rain:{trigger:{value:32,threshold:30,windowLabel:'24 h'}}, river:{trigger:null}
  }, {});
  return document.getElementById('mapDetailOperationalSignal').innerHTML;
})()`, context);
if (!noThresholdPresentation.includes('Umbral no disponible') || !noThresholdPresentation.includes('hora argentina') || !noThresholdPresentation.includes('0 m')) throw Error('El panel no distingue umbral ausente, fecha local o lectura válida de 0 m.');
if (noThresholdPresentation.includes('Sin superación de umbral')) throw Error('El panel afirma ausencia de superación sin un umbral comparable.');
if (!html.includes('id="climateActiveLayers"') || !html.includes('class="climate-legend-drawer"') || !app.includes('Señales operativas · bordes')) throw Error('Faltan capas activas o leyendas accesibles.');
if (!rainfallBefore.length) throw Error('rainfall.json está vacío');
console.log('Visor: controles, panel operativo y simbología por categoría validados.');
