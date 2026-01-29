function registerSharedSystems(world) {
    world.systems.physicalBody = {
        components: ['Pos', 'Vel'],
        fn: (eid, ent) => {
            ent.Pos.x += ent.Vel.x
            ent.Pos.y += ent.Vel.y
        }
    }
    world.systems.printPos = {
        components: ['Pos'],
        fn: (eid, ent) => {
            console.log(`${eid}: ${ent.Pos.x}, ${ent.Pos.y}`)
        }
    }
}

export { registerSharedSystems }
