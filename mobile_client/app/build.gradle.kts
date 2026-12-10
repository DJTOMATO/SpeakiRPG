plugins {
    alias(libs.plugins.android.application)
}

abstract class CopyPageHooks : DefaultTask() {
    @get:InputFile
    @get:PathSensitive(PathSensitivity.NONE)
    abstract val sourceFile: RegularFileProperty

    @get:OutputDirectory
    abstract val outputDirectory: DirectoryProperty

    @TaskAction
    fun copyHooks() {
        val destination = outputDirectory.file("js/injects.js").get().asFile
        destination.parentFile.mkdirs()
        sourceFile.get().asFile.copyTo(destination, overwrite = true)
    }
}

androidComponents.onVariants { variant ->
    val copyHooks = tasks.register<CopyPageHooks>("copy${variant.name.replaceFirstChar { it.uppercaseChar() }}PageHooks") {
        sourceFile.set(rootProject.layout.projectDirectory.file("../assets/injects.js"))
    }
    variant.sources.assets?.addGeneratedSourceDirectory(copyHooks, CopyPageHooks::outputDirectory)
}

android {
    namespace = "io.github.venoroa1358.speakirpgclient"
    compileSdk {
        version = release(37)
    }

    val runNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1

    defaultConfig {
        applicationId = "io.github.venoroa1358.speakirpgclient"
        minSdk = 26
        targetSdk = 37
        versionCode = runNumber
        versionName = "1.0.${runNumber}"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        getByName("debug") {
            storeFile = rootProject.file("debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    buildTypes {
        getByName("debug") {
            signingConfig = signingConfigs.getByName("debug")
        }
        release {
            signingConfig = signingConfigs.getByName("debug")
            optimization {
                enable = false
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.androidx.activity.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.constraintlayout)
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.webkit)
    implementation(libs.material)
    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(libs.androidx.junit)
}
