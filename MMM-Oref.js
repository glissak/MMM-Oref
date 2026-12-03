/* Magic Mirror
 * Module: MMM-CandleLights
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

    // Define required scripts.
    getScrips: function() {
        return ["moment.js"];
    },

    // Define start sequence.
    start: function() {
        Log.info("Starting module: " + this.name);

        this.Alerts = []
        this.loaded = false;
        this.scheduleUpdate(this.config.initialLoadDelay);
        this.interval = 0;
    },

    getDom: function () {
    	var self = this;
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

    	var HTML = '<table class="oref">';
        var nowDate = new Date();
        var i = 0;

        for (; i<this.Alerts.length && i<this.config.maxAlerts; i++) {
            var eventDate = new Date(this.Alerts[i].alertDate);
            var rangeDate = new Date();
            rangeDate.setTime(rangeDate.getTime() - (5 * 60 * 60 * 1000)); // 5 houers
            
            if (eventDate < rangeDate)
                continue;


            for (var p = 0; p < this.Alerts[i].data.length; p++)
                if (this.config.highlight.includes(this.Alerts[i].data[p]))
                    this.Alerts[i].data[p] = '<span style="color:bisque; font-weight:bold;">' + this.Alerts[i].data[p] + '</span>';



            HTML += '<tr>'
                + '<td class="symbol align-right"><span class="fa fa-' + ((this.Alerts[i].title.length == 18) ? "plane" : "rocket") + '"></span></td>'
                + '<td>(' + (i+1) + ')</td><td><div>'
                + this.Alerts[i].data.join("</div>, <div>")
//              + '</td><td>'
//              + this.Alerts[i].title
                + '</div></td><td><nowrap>'
                + this.Alerts[i].alertDate.split(" ")[1]
                + " <span>("
                + this.dateDiff(eventDate, nowDate)
                + ")</span>"
                + '</nowrap></td></tr>';
        }

        for (; i < this.Alerts.length && i < this.config.maxAlerts+20; i++) {
            var eventDate = new Date(this.Alerts[i].alertDate);
            var rangeDate = new Date();
            rangeDate.setTime(rangeDate.getTime() - (15 * 60 * 1000)); // 15 minutes

            if (eventDate < rangeDate)
                continue;

            var color = (this.config.highlight.includes(this.Alerts[i].data)) ? 'style="color: bisque;"' : '';

            HTML += '<tr>'
                + '<td class="symbol align-right"><span class="fa fa-' + ((this.Alerts[i].title.length == 18) ? "plane" : "rocket") + '"></span></td>'
                + '<td>(' + (i + 1) + ')</td><td><div>'
                + this.Alerts[i].data.join("</div>, <div>")
//              + '</td><td>'
//              + this.Alerts[i].title
                + '</div></td><td><nowrap>'
                + this.Alerts[i].alertDate.split(" ")[1]
                + " <span>("
                + this.dateDiff(eventDate, nowDate)
                + ")</span>"
                + '</nowrap></td></tr>';
        }

    	wrapper.innerHTML = HTML + "</table>";
    	return wrapper;
    },
    

    updateData: function () {
    	this.sendSocketNotification("OREF_GET", {
    		config: this.config
    	});
    	this.scheduleUpdate(this.config.updateInterval);
    },

    scheduleUpdate: function(delay) {
    	var nextLoad = this.config.updateInterval;

        if (typeof delay !== "undefined" && delay >= 0) {
            nextLoad = delay;
        }

        var self = this
        setTimeout(function() {
        	self.updateData();
        }, nextLoad);
    },

	// Override socket notification handler.
    socketNotificationReceived: function (notification, payload) {
    	if (notification === "OREF_SET") {
    		if (payload.error === null) {
                this.parseData(payload.body);
    			this.updateDom(0);
    		}
    		else {
    			var self = this
    			Log.error("Error Loading Url '" + this.config.url + "; message: " + payload.error.message);
    			setTimeout(function () {
    				self.updateData();
    			}, this.config.retryDelay);
    		}
    	}
    },

    parseData: function (body) {
        this.Alerts = JSON.parse(body);
        this.interval++;
    	this.loaded = true;
    },

    dateDiff: function (date_future, date_now) {
        // get total seconds between the times
        var delta = Math.abs(date_future - date_now) / 1000;

        // calculate (and subtract) whole days
        var days = Math.floor(delta / 86400);
        delta -= days * 86400;

        // calculate (and subtract) whole hours
        var hours = Math.floor(delta / 3600) % 24;
        delta -= hours * 3600;

        // calculate (and subtract) whole minutes
        var minutes = Math.floor(delta / 60) % 60;
        delta -= minutes * 60;

        // what's left is seconds
        var seconds = Math.floor(delta % 60);  // in theory the modulus is not required

        if (minutes < 10)
            minutes = "0" + minutes;

        return hours + ':' + minutes;
    },    
})