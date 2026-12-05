// node test.js : checks how the Home Front Command history file is turned into the module's alert list
const assert = require('assert');
const parseAlerts = require('./alerts.js');

// Nothing in the history: an empty body, a lone BOM or an empty list all mean "no alerts"
assert.deepStrictEqual(parseAlerts(''), []);
assert.deepStrictEqual(parseAlerts('\r\n'), []);
assert.deepStrictEqual(parseAlerts('﻿'), []);
assert.deepStrictEqual(parseAlerts('[]'), []);

// An error page is not data
assert.throws(() => parseAlerts('<!DOCTYPE html><html>403</html>'));
assert.throws(() => parseAlerts('{"data":[]}'));

// The history file: one record per place. Records of the same time and category become one alert, newest first.
const history = '﻿' + JSON.stringify([
	{ alertDate: '2026-12-05 18:02:10', title: 'ירי רקטות וטילים', data: 'רמלה', category: 1 },
	{ alertDate: '2026-12-05 20:15:00', title: 'חדירת כלי טיס עוין', data: 'קריית שמונה', category: 2 },
	{ alertDate: '2026-12-05 18:02:10', title: 'ירי רקטות וטילים', data: ' לוד ', category: 1 },
	{ alertDate: '2026-12-05 18:02:10', title: 'ירי רקטות וטילים', data: 'רמלה', category: 1 },          // repeated place
	{ alertDate: '2026-12-05 18:02:10', title: 'חדירת כלי טיס עוין', data: 'ניר צבי', category: 2 },     // same time, other category
	{ alertDate: '2026-12-05 18:12:00', title: 'האירוע הסתיים', data: 'רמלה', category: 13 },            // news flash
	{ alertDate: '2026-12-05 19:00:00', title: 'תרגיל', data: 'לוד', category: 15 },                     // drill
	{ alertDate: '2026-12-05 19:30:00', title: 'ירי רקטות וטילים', data: 'בדיקה מחזורית', category: 1 }, // test record
	{ alertDate: '2026-12-05 19:40:00', title: 'ירי רקטות וטילים', category: 1 }                         // no place
]);

assert.deepStrictEqual(parseAlerts(history), [
	{ alertDate: '2026-12-05 20:15:00', title: 'חדירת כלי טיס עוין', category: 2, data: ['קריית שמונה'] },
	{ alertDate: '2026-12-05 18:02:10', title: 'ירי רקטות וטילים', category: 1, data: ['רמלה', 'לוד'] },
	{ alertDate: '2026-12-05 18:02:10', title: 'חדירת כלי טיס עוין', category: 2, data: ['ניר צבי'] }
]);

// The older form (a Node-RED flow that already groups the places, with no category) still works
assert.deepStrictEqual(
	parseAlerts(JSON.stringify([{ id: 7, alertDate: '2026-12-05 18:02:10', title: 'ירי רקטות וטילים', data: ['רמלה', 'לוד'] }])),
	[{ alertDate: '2026-12-05 18:02:10', title: 'ירי רקטות וטילים', category: undefined, data: ['רמלה', 'לוד'] }]
);

console.log('ok');
