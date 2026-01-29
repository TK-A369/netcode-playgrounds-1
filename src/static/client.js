import * as ecs from "./shared/ecs.js"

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
    // ws.send("some_data")

    const dialogDiv = document.getElementById('dialog')
    async function dialogAsk(msg) {
        const questionElem = document.createElement('p')
        questionElem.innerText = msg
        const textBoxElem = document.createElement('input')
        textBoxElem.setAttribute('type', 'text')
        const submitElem = document.createElement('input')
        submitElem.setAttribute('type', 'submit')
        const formElem = document.createElement('form')
        // formElem.setAttribute('action'
        formElem.append(textBoxElem, submitElem)
        dialogDiv.replaceChildren(questionElem, formElem)

        // (await on(formElem, "submit")).preventDefault()
        await new Promise(resolve => {
            formElem.addEventListener('submit', e => {
                e.preventDefault()
                resolve()
            })
        })
        dialogDiv.replaceChildren()
        return textBoxElem.value
    }

    const username = await dialogAsk("Enter your username")
    ws.send(JSON.stringify({ userLogin: username }))

    const world = new ecs.World()
    setInterval(() => {
        world.runSystems()
    }, 500)
}
main()
