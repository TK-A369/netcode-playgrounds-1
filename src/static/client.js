import * as ecs from "./shared/ecs.js"
import { registerSharedSystems } from "./shared/systemsShared.js"

console.log("Hello world!")

function on(target, event, options) {
    return new Promise(resolve => {
        target.addEventListener(event, resolve, options)
    })
}

function registerClientSystems(world, ws, canvasCtx) {
    world.systems.draw = {
        components: ['Pos'],
        fn: (eid, ent) => {
            const x = (ent.Pos.x / 10.0 + 0.5) * 400
            const y = (ent.Pos.y / 10.0 + 0.5) * 400
            // canvasCtx.ellipse(x, y, 20, 20, 0, 0, 2 * Math.PI)
            canvasCtx.fillRect(x - 10, y - 10, 20, 20)
        }
    }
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

    const canvas = document.getElementById('game-canvas')
    const canvasCtx = canvas.getContext('2d')

    const world = new ecs.World()
    registerSharedSystems(world)
    registerClientSystems(world, ws, canvasCtx)
    setInterval(() => {
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height)
        world.runSystems()
    }, 500)

    // Currently this is copy-pasted from the server
    const playerEid = world.newEntity()
    const playerEnt = world.entities[playerEid]
    playerEnt.Pos = { x: -2, y: 3 }
    playerEnt.Vel = { x: 0.1, y: -0.2 }
}
main()
