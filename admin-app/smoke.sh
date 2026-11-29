#!/bin/bash
adb install -r engdny-admin.apk || exit 1
adb logcat -c
adb shell monkey -p com.engdny.admin -c android.intent.category.LAUNCHER 1
sleep 30
adb shell ps > ps.txt
grep com.engdny.admin ps.txt > pid.txt || true
adb logcat -d > logcat.txt
adb exec-out screencap -p > shot.png
exit 0
