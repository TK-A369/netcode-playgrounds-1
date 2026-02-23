import * as ecs from "./shared/ecs.js";
import { registerSharedSystems } from "./shared/systemsShared.js";

// console.log("Hello world!")

function on(target, event, options) {
  return new Promise((resolve) => {
    target.addEventListener(event, resolve, options);
  });
}

function registerClientSystems(world, { ws, canvasCtx, netSet }) {
  world.systems.draw = {
    components: ["Pos"],
    fn: (eid, ent) => {
      const x = (ent.Pos.x / 10.0 + 0.5) * 400;
      const y = (ent.Pos.y / 10.0 + 0.5) * 400;
      // canvasCtx.ellipse(x, y, 20, 20, 0, 0, 2 * Math.PI)
      canvasCtx.fillRect(x - 10, y - 10, 20, 20);
    },
  };

  world.systems.netSetReport = {
    components: [],
    fn: (eid, ent) => {
      netSet.back.add(eid);
    },
  };
}

const wsEndpointUrl = new URL(document.URL);
wsEndpointUrl.protocol = "ws";
const wsEndpointUrlStr = wsEndpointUrl.href;

async function main() {
  console.log(`Connecting to ${wsEndpointUrlStr}`);
  let ws = new WebSocket(wsEndpointUrlStr);
  await on(ws, "open");
  // ws.send("some_data")

  const dialogDiv = document.getElementById("dialog");
  async function dialogAsk(msg) {
    const questionElem = document.createElement("p");
    questionElem.innerText = msg;
    const textBoxElem = document.createElement("input");
    textBoxElem.setAttribute("type", "text");
    const submitElem = document.createElement("input");
    submitElem.setAttribute("type", "submit");
    const formElem = document.createElement("form");
    // formElem.setAttribute('action'
    formElem.append(textBoxElem, submitElem);
    dialogDiv.replaceChildren(questionElem, formElem);

    // (await on(formElem, "submit")).preventDefault()
    await new Promise((resolve) => {
      formElem.addEventListener("submit", (e) => {
        e.preventDefault();
        resolve();
      });
    });
    dialogDiv.replaceChildren();
    return textBoxElem.value;
  }

  const username = await dialogAsk("Enter your username");
  ws.send(JSON.stringify({ userLogin: username }));

  const canvas = document.getElementById("game-canvas");
  const canvasCtx = canvas.getContext("2d");

  const world = new ecs.World();
  // Double-buffering - network system writes local entities to back
  const netSet = {
    front: new Set(),
    back: new Set(),
  };
  registerSharedSystems(world);
  registerClientSystems(world, { ws, canvasCtx, netSet });
  setInterval(() => {
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
    world.runSystems();
  }, 500);

  setInterval(async () => {
    // Swap the buffers
    const tmpBuf = netSet.front;
    netSet.front = netSet.back;
    netSet.back = tmpBuf;

    ws.send(JSON.stringify({ getPvs: null }));
    const pvs = await new Promise((resolve) => {
      let messageHandler = [undefined];
      messageHandler[0] = (msg) => {
        // console.log(`Got message: ${msg.data}`)
        const msgParsed = JSON.parse(msg.data);
        if ("pvs" in msgParsed) {
          console.log(`Got PVS: ${msgParsed.pvs}`);
          ws.removeEventListener("message", messageHandler[0]);
          resolve(msgParsed.pvs);
        }
      };
      ws.addEventListener("message", messageHandler[0]);
    });
    const serverNetSet = new Set(pvs);
    const newEntitiesSet = serverNetSet.difference(netSet.front);
    if (newEntitiesSet.size > 0) {
      console.log(`New entities: ${Array.from(newEntitiesSet)}`);
    }
    const deletedEntitiesSet = netSet.front.difference(serverNetSet);

    ws.send(JSON.stringify({ getEnts: Array.from(newEntitiesSet) }));
    const newEntities = await new Promise((resolve) => {
      let messageHandler = [undefined];
      messageHandler[0] = (msg) => {
        const msgParsed = JSON.parse(msg.data);
        if ("ents" in msgParsed) {
          console.log(`Got entities from the server: ${msgParsed.ents}`);
          ws.removeEventListener("message", messageHandler[0]);
          resolve(msgParsed.ents);
        }
      };
      ws.addEventListener("message", messageHandler[0]);
    });
    for (const eid of deletedEntitiesSet) {
      world.entities[eid] = undefined;
    }
    for (const eid of newEntitiesSet) {
      console.log(`New entity ${eid}: ${world.entities[eid]}`);
      world.entities[eid] = newEntities[eid];
    }
  }, 1000);

  // // Currently this is copy-pasted from the server
  // const playerEid = world.newEntity()
  // const playerEnt = world.entities[playerEid]
  // playerEnt.Pos = { x: -2, y: 3 }
  // playerEnt.Vel = { x: 0.1, y: -0.2 }
}
main();
