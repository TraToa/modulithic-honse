plugins {
    alias(libs.plugins.asciidoctor.jvm.convert) apply false
    alias(libs.plugins.spring.boot) apply false
    alias(libs.plugins.spring.dependency.management) apply false
    alias(libs.plugins.node) apply false
}

allprojects {
    group = "org.tachyon"
    version = "0.0.1-SNAPSHOT"
}
