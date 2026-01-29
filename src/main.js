import { once } from "node:events"

import express from "express"
import expressWs from "express-ws"

const app = express()
expressWs(app)

async function clientHandler(ws) {
	ws.on('message', (msg) => {
		console.log(`WebSocket message: ${msg}`)
	})

	const loginMsg = JSON.parse(await once(ws, 'message'))
	console.log(loginMsg)
	if ('userLogin' in loginMsg) {
		console.log(`Player ${loginMsg.userLogin} has logged in`)
	}
}

app.use('/', express.static('src/static'))
app.ws('/', (ws, req) => {
	console.log("New WebSocket connection")
	clientHandler(ws)
})

app.listen(8000)
