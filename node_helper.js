/* MMM-Oref
 * Node Helper: MMM-Oref
 *
 * By Gal Lissak
 * MIT Licensed.
 */

var NodeHelper = require("node_helper");

module.exports = NodeHelper.create({
	// Subclass start method.
	start: function () {
		console.log("Starting module: " + this.name);
	},

	// Subclass socketNotificationReceived received.
	socketNotificationReceived: function (notification, payload) {
		if (notification === "OREF_GET") {

			// fetch is built into Node; "request" and "valid-url" are no longer shipped with MagicMirror
			var self = this;
			fetch(payload.config.url)
				.then(function (res) { return res.text(); })
				.then(function (body) { self.sendSocketNotification("OREF_SET", { error: null, body: body }); })
				.catch(function (err) { self.sendSocketNotification("OREF_SET", { error: { message: String(err) } }); });
		}
	},
});