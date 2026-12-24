plugins {
    base
}

val contract: Configuration = configurations.create("contract") {
    isCanBeConsumed = true
    isCanBeResolved = false
}

artifacts {
    add(contract.name, file("openapi.yaml"))
}
