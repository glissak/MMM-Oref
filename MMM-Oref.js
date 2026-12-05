/* Magic Mirror
 * Module: MMM-Oref
 *
 * By Gal Lissak
 * MIT Licensed.
 */

Module.register("MMM-Oref", {
	// Default module config.
	defaults: {
		url: "https://www.oref.org.il/warningMessages/alert/History/AlertsHistory.json",
		hours: 3, // how far back alerts are shown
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

		wrapper.style.fontSize = "16px";
		wrapper.style.lineHeight = "19px";
		wrapper.style.direction = "rtl";

		var self = this;
		var HTML = '<table class="oref">';
		var nowDate = new Date();
		var oldest = new Date(nowDate.getTime() - (this.config.hours * 60 * 60 * 1000));
		var last15Minutes = new Date(nowDate.getTime() - (15 * 60 * 1000));
		var highlight = function (place) {
			return self.config.highlight.includes(place) ? '<span style="color:bisque; font-weight:bold;">' + place + '</span>' : place;
		};
		var i = 0;

		this.rowsShown = 0;

		// The first maxAlerts alerts, when they are from the last config.hours hours
		for (; i < this.Alerts.length && i < this.config.maxAlerts; i++)
			if (new Date(this.Alerts[i].alertDate) >= oldest)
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
			+ '<td class="symbol align-right"><span class="fa fa-' + (this.isAircraft(this.Alerts[i]) ? "plane" : "rocket") + '"></span></td>'
			+ '<td>(' + (i + 1) + ')</td><td><div>'
			+ places.join("</div>, <div>")
			+ '</div></td><td><nowrap>'
			+ this.Alerts[i].alertDate.split(/[ T]/)[1]
			+ " <span>("
			+ this.dateDiff(new Date(this.Alerts[i].alertDate), nowDate)
			+ ")</span>"
			+ '</nowrap></td></tr>';
	},

	// Category 2 is a hostile aircraft; a source with no category is told apart by that title (18 letters)
	isAircraft: function (alert) {
		return alert.category === undefined ? alert.title.length == 18 : alert.category == 2;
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
		var body = JSON.stringify(payload.alerts);
		if (body === this.lastBody)
			return;

		this.Alerts = payload.alerts;
		this.lastBody = body;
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
