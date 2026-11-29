# ENGDNY Android app

Capacitor shell around the ENGDNY web app (`www/`). Files are bundled inside the APK, so the app opens offline.
Push "Actions" > "Build APK" to build. The signed APK is attached to the newest Release as `engdny.apk`.
Secrets used by the workflow: `KS_B64` (release keystore, base64) and `KS_PASS`.
