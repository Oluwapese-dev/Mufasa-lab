# Prepare for Release APK (Local Manual Signing)

This plan outlines the steps to configure your Android project for a signed release APK.

## User Review Required

> [!IMPORTANT]
> You will need to run a `keytool` command manually to generate your release keystore. I cannot do this for you as it requires you to set and remember passwords that should remain private.

## Proposed Changes

### Android Configuration

#### [MODIFY] [gradle.properties](file:///C:/Users/mummy/Downloads/WEB APP/Mufasa-lab/apps/mobile/android/gradle.properties)
Add signing configuration placeholders to keep sensitive information out of the main build script.

#### [MODIFY] [build.gradle](file:///C:/Users/mummy/Downloads/WEB APP/Mufasa-lab/apps/mobile/android/app/build.gradle)
Configure `signingConfigs` to use the variables from `gradle.properties` and update the `release` build type to use these credentials.

## Execution Steps

1. **Generate Keystore**: Run the following command in your terminal:
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore android/app/my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```
2. **Apply Code Changes**: I will update the Gradle files to use this keystore.
3. **Build the APK**: Run the build command to generate the release APK.

## Verification Plan

### Manual Verification
- Run `./gradlew assembleRelease` in the `android` directory.
- Verify that the signed APK is generated at `android/app/build/outputs/apk/release/app-release.apk`.
