/* MMM-Oref
 * Node Helper: MMM-Oref
 *
 * By Gal Lissak
 * MIT Licensed.
 */

var NodeHelper = require("node_helper");
var parseAlerts = require("./alerts.js");

module.exports = NodeHelper.create({
	// Subclass start method.
	start: function () {
		console.log("Starting module: " + this.name);
	},

	// Subclass socketNotificationReceived received.
	socketNotificationReceived: function (notification, payload) {
		if (notification === "OREF_GET") {
			var self = this;
			var url = payload.config.url;

			// The time in the address keeps a cached copy from being served
			url += (url.includes("?") ? "&" : "?") + Math.round(Date.now() / 1000);

			// The site refuses requests that do not look like they come from its own pages
			fetch(url, {
				headers: {
					"Referer": "https://www.oref.org.il/",
					"X-Requested-With": "XMLHttpRequest",
					"User-Agent": "Mozilla/5.0 (compatible; MMM-Oref)",
					"Accept": "application/json, text/plain, */*"
				},
				signal: AbortSignal.timeout(15 * 1000)
			})
				.then(function (res) {
					if (!res.ok)
						throw new Error("HTTP " + res.status);
					return res.text();
				})
				.then(function (body) { self.sendSocketNotification("OREF_SET", { error: null, alerts: parseAlerts(body) }); })
				.catch(function (err) { self.sendSocketNotification("OREF_SET", { error: { message: String(err) } }); });
		}
	},
});
