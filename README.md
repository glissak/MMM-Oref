# MMM-Oref

Shows the most recent Israeli Home Front Command (Pikud HaOref) alerts: the places, the time, and how long ago. Places you list in `highlight` are emphasized.

A module for [MagicMirror²](https://magicmirror.builders).

## Installation

```sh
cd ~/MagicMirror/modules
git clone https://github.com/glissak/MMM-Oref.git
```

No `npm install` is needed.

## Configuration

```js
{
	module: "MMM-Oref",
	header: "התראות פיקוד העורף",
	position: "bottom_center",
	config: {
		hours: 3,
		maxAlerts: 32,
		updateInterval: 10 * 1000,
		highlight: ["תל אביב - מרכז העיר"]
	}
},
```

| Option | Default | Description |
| --- | --- | --- |
| `url` | the Home Front Command alert history address | Address that returns the alerts |
| `hours` | `3` | How many hours back alerts are shown |
| `maxAlerts` | `20` | Maximum number of alerts to show |
| `highlight` | `[]` | Place names to emphasize, written exactly as they appear in the alerts |
| `updateInterval` | 1 minute | Refresh interval, in milliseconds |
| `initialLoadDelay` | `0` | Delay before the first load, in milliseconds |
| `retryDelay` | `2500` | Delay before retrying after an error, in milliseconds |

## Data

The module reads the alert history file of the Home Front Command site, `https://www.oref.org.il/warningMessages/alert/History/AlertsHistory.json`. The site answers only inside Israel, and only requests that carry its own `Referer` and `X-Requested-With` headers, which the module sends.

The file has one record per place, with `alertDate`, `title`, `data` (the place) and `category`. The module joins records of the same time and category into one alert, and leaves out news flashes (categories 13 and 14), drills (15 and up) and the site's test records. Category 2, a hostile aircraft, gets a plane icon; every other alert gets a rocket.

`url` can also point at your own source that returns the same list. `data` may then be a list of places.

## Test

```sh
node test.js
```

## License

MIT. See [LICENSE](LICENSE).
