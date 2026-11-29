#!/bin/bash
adb install -r engdny-doctor.apk || exit 1
adb logcat -c
adb shell monkey -p com.engdny.doctor -c android.intent.category.LAUNCHER 1
sleep 30
adb shell ps > ps.txt
grep com.engdny.doctor ps.txt > pid.txt || true
adb logcat -d > logcat.txt
adb exec-out screencap -p > shot.png
exit 0
