import express from "express"
import expressWs from "express-ws"

const app = express()
expressWs(app)

app.use('/', express.static('src/static'))
app.ws('/', (ws, req) => {
	console.log("New WebSocket connection")
	ws.on('message', (msg) => {
		console.log(`WebSocket message: ${msg}`)
	})
})

app.listen(8000)
