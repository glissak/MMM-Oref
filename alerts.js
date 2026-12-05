/* MMM-Oref
 * Turns the Home Front Command history file into the list the module shows.
 *
 * The file is a list with one record per place: { alertDate, title, data: "place", category }.
 * The result has one alert per time and category, newest first: { alertDate, title, category, data: ["place", ...] }.
 * Field names follow github.com/eladnava/pikud-haoref-api, which reads the same file.
 */

// Categories 13-14 are news flashes ("the event has ended"), 15 and up are drills
const FIRST_NON_ALERT_CATEGORY = 13;

module.exports = function parseAlerts(text) {
	// With no alerts the site answers with an empty body, sometimes with a byte-order mark
	const clean = text.replace(/^﻿/, "").trim();
	if (!clean)
		return [];

	const records = JSON.parse(clean);
	if (!Array.isArray(records))
		throw new Error("the alerts are not a list");

	const groups = new Map();

	for (const record of records) {
		if (!record.alertDate || !record.data || record.category >= FIRST_NON_ALERT_CATEGORY)
			continue;

		// ponytail: records are joined only when their time is identical, the way the site writes one alert;
		// join times that are a few seconds apart if one alert turns out to be split
		const key = record.alertDate + "|" + record.category;
		if (!groups.has(key))
			groups.set(key, { alertDate: record.alertDate, title: record.title || "", category: record.category, data: [] });

		// "data" is one place in the history file, and already a list in the older Node-RED form
		for (const place of [].concat(record.data)) {
			const name = String(place).trim();

			// The site's own test records have "בדיקה" (test) in the place name
			if (name && !name.includes("בדיקה") && !groups.get(key).data.includes(name))
				groups.get(key).data.push(name);
		}
	}

	return [...groups.values()]
		.filter((alert) => alert.data.length > 0)
		.sort((a, b) => new Date(b.alertDate) - new Date(a.alertDate));
};
