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
		maxAlerts: 32,
		updateInterval: 10 * 1000,
		highlight: ["תל אביב - מרכז העיר"]
	}
},
```

| Option | Default | Description |
| --- | --- | --- |
| `url` | the Home Front Command alert history address | Address that returns the alerts |
| `maxAlerts` | `20` | Maximum number of alerts to show |
| `highlight` | `[]` | Place names to emphasize, written exactly as they appear in the alerts |
| `updateInterval` | 1 minute | Refresh interval, in milliseconds |
| `initialLoadDelay` | `0` | Delay before the first load, in milliseconds |
| `retryDelay` | `2500` | Delay before retrying after an error, in milliseconds |

## Data

The JSON is a list of alerts, each with `alertDate`, `title` and `data`. The author points `url` at a Node-RED flow that collects the alerts and returns `data` as a list of place names; the module expects that form.

## License

MIT. See [LICENSE](LICENSE).
