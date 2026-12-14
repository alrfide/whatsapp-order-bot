"use strict";
const assert = require("assert");
const { handle, newSession, cartTotal, deliveryFee, waLink, parseNumber } = require("../src/bot");

let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log("✓", name); };

ok("Arabic-Indic digits parse", () => {
  assert.strictEqual(parseNumber("٣"), 3);
  assert.strictEqual(parseNumber("12"), 12);
  assert.strictEqual(parseNumber("مرحبا"), null);
});

ok("full order flow: category -> item -> qty -> confirm -> name -> address", () => {
  const s = newSession();
  assert.match(handle(s, "مرحبا"), /اختر القسم/);
  assert.match(handle(s, "١"), /مواد غذائية/);          // Arabic digit
  assert.match(handle(s, "1"), /أرز بسمتي/);            // rice 6500
  const afterQty = handle(s, "2");                       // 2 x 6500 = 13000
  assert.match(afterQty, /أُضيف إلى السلة/);
  assert.match(afterQty, /التوصيل: مجاني/);             // over 10000
  assert.strictEqual(cartTotal(s.cart), 13000);
  assert.match(handle(s, "تأكيد"), /ما اسمك/);
  assert.match(handle(s, "أحمد"), /عنوان التوصيل/);
  const done = handle(s, "ذمار، حي الجامعة");
  assert.match(done, /تم استلام طلبك/);
  assert.match(done, /wa\.me\/967700000000/);
});

ok("delivery fee applies under free threshold", () => {
  assert.strictEqual(deliveryFee(5000), 500);
  assert.strictEqual(deliveryFee(10000), 0);
});

ok("same item merges quantity; cart command shows summary", () => {
  const s = newSession();
  handle(s, "2"); handle(s, "3"); handle(s, "1"); // juice x1 = 900
  handle(s, "2"); handle(s, "3"); handle(s, "2"); // juice x2 more
  assert.strictEqual(s.cart.length, 1);
  assert.strictEqual(s.cart[0].qty, 3);
  assert.match(handle(s, "سلة"), /عصير مانجو.*× 3/);
});

ok("invalid input does not crash and cancel resets", () => {
  const s = newSession();
  assert.match(handle(s, "99"), /اختر القسم/);
  handle(s, "1"); handle(s, "1");
  assert.match(handle(s, "0"), /كمية صحيحة/);
  assert.match(handle(s, "إلغاء"), /أهلاً بك/);
  assert.strictEqual(s.cart.length, 0);
});

ok("wa.me link encodes Arabic order summary", () => {
  const s = newSession();
  handle(s, "1"); handle(s, "2"); handle(s, "1");
  handle(s, "تأكيد"); handle(s, "سارة"); handle(s, "صنعاء، حدة");
  const link = waLink(s);
  assert.ok(link.startsWith("https://wa.me/967700000000?text="));
  assert.match(decodeURIComponent(link), /طلب جديد من سارة/);
});

console.log(`\n${passed}/6 tests passed`);
