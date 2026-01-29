// Absolutely brute force
class World {
    constructor() {
        console.log("Creating new ECS World")
        this.entities = {}
        this.systems = {}
        this.componentTypes = {}
    }
    newEntity() {
        let eid = crypto.randomUUID()
        console.log(`New entity ${eid}`)
        this.entities[eid] = {}
        return eid
    }
    runSystems() {
        // console.log("Running systems...")
        for (const sysName in this.systems) {
            // console.log(`System ${sysName}`)
            const sys = this.systems[sysName]
            for (const eid in this.entities) {
                // console.log(`Entity ${eid}`)
                const ent = this.entities[eid]
                let gotAllComps = true
                for (const compName of sys.components) {
                    if (!(compName in ent)) {
                        gotAllComps = false
                        // console.log(`Component ${compName} is missing in ${eid} for system ${sysName}`)
                        break
                    }
                }
                if (gotAllComps) {
                    sys.fn(eid, ent)
                }
            }
        }
    }
}

export { World }
