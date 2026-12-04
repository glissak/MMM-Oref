/* Magic Mirror
 * Module: MMM-Oref
 *
 * By Gal Lissak
 * MIT Licensed.
 */

Module.register("MMM-Oref", {
	// Default module config.
	defaults: {
		url: "https://www.oref.org.il/WarningMessages/History/AlertsHistory.json",
		maxAlerts: 20,
		highlight: [],
		initialLoadDelay: 0,
		updateInterval: 60 * 1000, // 1 minute
		retryDelay: 2500
	},

	// Define start sequence.
	start: function () {
		Log.info("Starting module: " + this.name);

		var self = this;
		this.Alerts = [];
		this.loaded = false;
		this.lastBody = null;
		this.rowsShown = 0;
		this.scheduleUpdate(this.config.initialLoadDelay);

		// The "time since the alert" text moves once a minute; with no alert on screen there is nothing to redraw
		setInterval(function () {
			if (self.rowsShown > 0)
				self.updateDom(0);
		}, 60 * 1000);
	},

	getDom: function () {
		var wrapper = document.createElement("div");

		if (!this.loaded) {
			wrapper.innerHTML = this.translate("LOADING");
			wrapper.className = "dimmed light";
			wrapper.style = "padding:7px 25% 7px 25%; direction:rtl; text-align:center; background-color:black";
			return wrapper;
		}

		wrapper.style.fontSize = "11px";
		wrapper.style.lineHeight = "12px";
		wrapper.style.direction = "rtl";

		var self = this;
		var HTML = '<table class="oref">';
		var nowDate = new Date();
		var last5Hours = new Date(nowDate.getTime() - (5 * 60 * 60 * 1000));
		var last15Minutes = new Date(nowDate.getTime() - (15 * 60 * 1000));
		var highlight = function (place) {
			return self.config.highlight.includes(place) ? '<span style="color:bisque; font-weight:bold;">' + place + '</span>' : place;
		};
		var i = 0;

		this.rowsShown = 0;

		// The first maxAlerts alerts, when they are from the last 5 hours
		for (; i < this.Alerts.length && i < this.config.maxAlerts; i++)
			if (new Date(this.Alerts[i].alertDate) >= last5Hours)
				HTML += this.alertRow(i, this.Alerts[i].data.map(highlight), nowDate);

		// Up to 20 more, when they are from the last 15 minutes
		for (; i < this.Alerts.length && i < this.config.maxAlerts + 20; i++)
			if (new Date(this.Alerts[i].alertDate) >= last15Minutes)
				HTML += this.alertRow(i, this.Alerts[i].data, nowDate);

		wrapper.innerHTML = HTML + "</table>";
		return wrapper;
	},

	alertRow: function (i, places, nowDate) {
		this.rowsShown++;

		return '<tr>'
			+ '<td class="symbol align-right"><span class="fa fa-' + ((this.Alerts[i].title.length == 18) ? "plane" : "rocket") + '"></span></td>'
			+ '<td>(' + (i + 1) + ')</td><td><div>'
			+ places.join("</div>, <div>")
			+ '</div></td><td><nowrap>'
			+ this.Alerts[i].alertDate.split(" ")[1]
			+ " <span>("
			+ this.dateDiff(new Date(this.Alerts[i].alertDate), nowDate)
			+ ")</span>"
			+ '</nowrap></td></tr>';
	},

	updateData: function () {
		this.sendSocketNotification("OREF_GET", {
			config: this.config
		});
		this.scheduleUpdate(this.config.updateInterval);
	},

	// Only one request timer is ever pending: a new one replaces the previous one
	scheduleUpdate: function (delay) {
		var self = this;

		clearTimeout(this.updateTimer);
		this.updateTimer = setTimeout(function () {
			self.updateData();
		}, delay);
	},

	// Override socket notification handler.
	socketNotificationReceived: function (notification, payload) {
		if (notification !== "OREF_SET")
			return;

		if (payload.error !== null) {
			Log.error(this.name + ": error loading '" + this.config.url + "'; message: " + payload.error.message);
			this.scheduleUpdate(this.config.retryDelay);
			return;
		}

		// Same answer as last time: nothing to redraw
		if (payload.body === this.lastBody)
			return;

		try {
			this.Alerts = JSON.parse(payload.body);
		}
		catch (err) {
			Log.error(this.name + ": bad data from '" + this.config.url + "'; message: " + err.message);
			return;
		}

		this.lastBody = payload.body;
		this.loaded = true;
		this.updateDom(0);
	},

	// Time between two dates, as h:mm
	dateDiff: function (date_future, date_now) {
		var minutes = Math.floor(Math.abs(date_future - date_now) / 60000);
		var hours = Math.floor(minutes / 60) % 24;

		minutes = minutes % 60;

		return hours + ':' + ((minutes < 10) ? "0" : "") + minutes;
	}
})
