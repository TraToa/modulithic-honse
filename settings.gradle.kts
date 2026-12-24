rootProject.name = "honse"

include(
    ":api-contract",
    ":client",
)

project(":api-contract").projectDir = file("api-contract")
project(":client").projectDir = file("client")
