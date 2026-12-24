import com.github.gradle.node.npm.task.NpmTask

plugins {
    base
    alias(libs.plugins.node)
}

node {
    download = true
    version = libs.versions.nodejs.get()
}

val buildClient = tasks.register<NpmTask>("buildClient") {
    group = "build"
    description = "Builds the Angular app (ng build)."
    dependsOn(tasks.npmInstall)
    args = listOf("run", "build")
    inputs.dir("src")
    inputs.dir("public")
    inputs.dir("scripts")
    inputs.files("angular.json", "package.json", "package-lock.json", "tsconfig.json", "tsconfig.app.json")
    outputs.dir("dist/client/browser")
}

val testClient = tasks.register<NpmTask>("testClient") {
    group = "verification"
    description = "Runs the Angular unit tests once."
    dependsOn(tasks.npmInstall)
    args = listOf("run", "test", "--", "--watch=false")
}

tasks.assemble { dependsOn(buildClient) }
tasks.check { dependsOn(testClient) }
