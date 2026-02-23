import { once } from "node:events";

import express from "express";
import expressWs from "express-ws";

import * as ecs from "./static/shared/ecs.js";
import { registerSharedSystems } from "./static/shared/systemsShared.js";

const app = express();
expressWs(app);

const world = new ecs.World();
registerSharedSystems(world);

async function clientHandler(ws) {
  ws.on("message", (msg) => {
    console.log(`WebSocket message: ${msg}`);
  });

  const loginMsg = JSON.parse(await once(ws, "message"));
  console.log(loginMsg);
  if ("userLogin" in loginMsg) {
    const playerEid = world.newEntity();
    const playerEnt = world.entities[playerEid];
    playerEnt.Pos = { x: -2, y: 3 };
    playerEnt.Vel = { x: 0.1, y: -0.2 };

    console.log(`Player ${loginMsg.userLogin} has logged in`);
  }

  ws.on("message", (msg) => {
    const msgParsed = JSON.parse(msg);
    if ("getPvs" in msgParsed) {
      ws.send(JSON.stringify({ pvs: Object.keys(world.entities) }));
    } else if ("getEnts" in msgParsed) {
      let resp = {};
      for (const eid of msgParsed.getEnts) {
        resp[eid] = {};
        for (const comp in world.entities[eid]) {
          const passComp = true; // TODO: Only pass shared components
          if (passComp) {
            resp[eid][comp] = world.entities[eid][comp];
          }
        }
      }
      ws.send(JSON.stringify({ ents: resp }));
    } else {
      console.log(`Unrecognized message: ${msg}`);
    }
  });
}

app.use("/", express.static("src/static"));
app.ws("/", (ws, req) => {
  console.log("New WebSocket connection");
  clientHandler(ws);
});

setInterval(() => {
  world.runSystems();
}, 500);

app.listen(8000);
