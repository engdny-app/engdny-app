#!/bin/bash
for pair in "engdny.apk com.engdny.app app" "engdny-admin.apk com.engdny.admin admin" "engdny-doctor.apk com.engdny.doctor doctor"; do
  set -- $pair
  [ -f $1 ] || continue
  adb install -r $1 > install-$3.txt 2>&1; cat install-$3.txt
  adb logcat -c
  adb shell monkey -p $2 -c android.intent.category.LAUNCHER 1
  sleep 25
  adb shell ps | grep $2 > pid-$3.txt || true
  adb logcat -d > logcat-$3.txt
  adb exec-out screencap -p > shot-$3.png
  adb shell pm grant $2 android.permission.POST_NOTIFICATIONS >> install-$3.txt 2>&1 || true
done
adb shell getprop ro.build.version.sdk > sdk.txt
exit 0
