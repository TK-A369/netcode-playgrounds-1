console.log("Hello world!")

function on(target, event, options) {
    return new Promise(resolve => {
        target.addEventListener(event, resolve, options)
    })
}

const wsEndpointUrl = new URL(document.URL)
wsEndpointUrl.protocol = "ws"
const wsEndpointUrlStr = wsEndpointUrl.href

async function main() {
    console.log(`Connecting to ${wsEndpointUrlStr}`)
    let ws = new WebSocket(wsEndpointUrlStr)
    await on(ws, "open")
    ws.send("some_data")
}
main()
