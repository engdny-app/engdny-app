// Free push sender: runs on a GitHub Actions schedule. Reads unsent announcements and sends FCM to all saved device tokens.
const admin = require("firebase-admin");
const sa = JSON.parse(Buffer.from(process.env.PUSH_SA_B64, "base64").toString());
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();
async function claims() {
  const q = await db.collection("engdny_help").where("status", "==", "claimed").limit(50).get();
  const todo = q.docs.filter((d) => d.data().claimPushed !== d.data().claimerUid && (d.data().t || 0) > Date.now() - 36e5 * 24);
  console.log("pending claim notices:", todo.length);
  for (const d of todo) {
    const h = d.data();
    if (!h.uid) continue;
    const tk = await db.collection("engdny_users").doc(h.uid).collection("tokens").get();
    const tokens = [...new Set(tk.docs.map((x) => x.data().token).filter(Boolean))];
    let ok = 0;
    if (tokens.length) {
      const r = await admin.messaging().sendEachForMulticast({
        tokens,
        notification: { title: "تم استلام طلب المساعدة", body: (h.claimerName ? h.claimerName + " سيساعدك. " : "") + "افتح التطبيق لمتابعة الطلب." },
        android: { priority: "high", notification: { channelId: "engdny_alerts", sound: "default", icon: "ic_stat_engdny", color: "#E01B27" } },
        webpush: { notification: { icon: "/icon-192.png" } },
      });
      ok = r.successCount;
    }
    await d.ref.update({ claimPushed: h.claimerUid || true });
    console.log("claim notice", d.id, "tokens", tokens.length, "ok", ok);
  }
}
(async () => {
  await claims();
  const snap = await db.collection("engdny_announcements").where("t", ">", Date.now() - 36e5 * 24).get();
  const todo = snap.docs.filter((d) => d.data().active !== false && !d.data().pushed);
  console.log("pending announcements:", todo.length);
  if (!todo.length) return;
  const tk = await db.collectionGroup("tokens").get();
  const tokens = [...new Set(tk.docs.map((d) => d.data().token).filter(Boolean))];
  console.log("tokens:", tokens.length);
  for (const d of todo) {
    const a = d.data();
    let ok = 0, bad = 0;
    for (let i = 0; i < tokens.length; i += 500) {
      const chunk = tokens.slice(i, i + 500);
      const r = await admin.messaging().sendEachForMulticast({
        tokens: chunk,
        notification: { title: a.title || "انجدني", body: a.body || "" },
        android: { priority: "high", notification: { channelId: "engdny_alerts", sound: "default", icon: "ic_stat_engdny", color: "#E01B27" } },
        webpush: { notification: { icon: "/icon-192.png" } },
      });
      ok += r.successCount; bad += r.failureCount;
    }
    await d.ref.update({ pushed: true, pushedAt: Date.now(), pushedOk: ok });
    console.log("sent", d.id, ok, "ok", bad, "failed");
  }
})().catch((e) => { console.error("push error", e.message); process.exit(1); });
