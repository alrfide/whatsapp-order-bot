<!-- cover-section:start -->
<p align="center"><img src="docs/cover.png" alt="بوت طلبات واتساب — WhatsApp Order Bot" width="100%"></p>

## بوت طلبات واتساب — WhatsApp Order Bot

بوت طلبات عربي للمتاجر الصغيرة عبر واتساب.

**▶ نموذج حي يعمل:** https://alrfide.github.io/whatsapp-order-bot/ — تحدّث مع البوت بالأرقام، ابنِ سلة، وأكّد طلباً مرقّماً كما يفعل عميلك.

### المشكلة
طلبات يدوية فوضوية: أخطاء ونسيان ووقت ضائع في الرد على كل عميل.

### الحل
العميل يتصفح الأقسام والمنتجات بالأرقام، يبني سلة، ويصل الطلب كاملاً إلى واتساب المتجر.

### أمثلة ومميزات
- تصفح بالأرقام، سلة وإجمالي تلقائي، تأكيد طلب مرقّم، منطق محادثة مفصول عن وسيلة النقل (يصلح لواتساب Business API أو Twilio).

**التقنيات:** Node.js بلا تبعيات.

> Arabic WhatsApp order bot for small stores: customers browse by number, build a cart, and the complete order lands in the store's WhatsApp. Node.js, zero dependencies, transport-agnostic.

---
<!-- cover-section:end -->

# بوت طلبات واتساب — WhatsApp Order Bot

بوت طلبات عربي للمتاجر الصغيرة: العميل يتصفح الأقسام والمنتجات بالأرقام، يبني سلة،
ثم يرسل الطلب كاملاً إلى واتساب المتجر. Node.js بلا أي تبعيات، ومنطق المحادثة
مفصول عن وسيلة النقل فيصلح للربط مع WhatsApp Business API أو Twilio أو التجربة في المتصفح.

> بيانات المتجر والمنتجات في `data/menu.json` توضيحية — استبدلها بمنتجات متجرك ورقم واتسابك.

## المميزات
- تدفق عربي كامل: قسم ← منتج ← كمية ← سلة ← تأكيد ← الاسم ← العنوان
- يفهم الأرقام العربية (١٢٣) واللاتينية (123) معاً
- رسوم توصيل تلقائية وتوصيل مجاني فوق حد تحدده أنت
- دمج الكميات عند تكرار المنتج، وأوامر «سلة» و«تأكيد» و«إلغاء» و«القائمة»
- رابط wa.me جاهز يحمل ملخص الطلب مشفراً إلى رقم المتجر
- ٦ اختبارات آلية لمنطق التدفق (`npm test`)

## التشغيل
```bash
npm test          # الاختبارات
npm start         # خادم تجربة على http://localhost:3000 مع صفحة محادثة
```

## الربط مع واتساب الحقيقي
نقطة `POST /webhook` تستقبل `{from, text}` وتعيد `{reply}`.
اربطها بموفرك (WhatsApp Business API / Twilio) بتحويل رسالة العميل إلى هذا الشكل
وإرسال `reply` إليه — منطق البوت في `src/bot.js` لا يتغير.

## التخصيص
كل شيء في `data/menu.json`: اسم المتجر، العملة، رقم الواتساب، رسوم التوصيل،
الأقسام والمنتجات والأسعار.

---

# WhatsApp Order Bot (English)

An Arabic order bot for small stores: customers browse categories and products
by number, build a cart, and send the complete order to the store's WhatsApp.
Zero-dependency Node.js; conversation logic is transport-agnostic, so it wires
to the WhatsApp Business API, Twilio, or the built-in browser demo.

Features: full Arabic flow (category → item → quantity → cart → confirm →
name → address), Arabic-Indic and Latin digits, automatic delivery fee with a
free-delivery threshold, quantity merging, wa.me handoff link with the encoded
order summary, and 6 automated flow tests.

```bash
npm test    # tests
npm start   # demo server + chat page on http://localhost:3000
```

Customize everything in `data/menu.json` (store name, currency, WhatsApp
number, delivery fee, categories, products, prices). Sample data is illustrative.

## Hire me | وظّفني
- Ureed: https://app.ureed.com/profile/251260
- Upwork: https://www.upwork.com/freelancers/~01c649544d95f430ce
- GitHub: https://github.com/alrfide

MIT License © 2026 Abdulaleem Al-Rofaid

---

## اطلب نظاماً مشابهاً لنشاطك

أبني مواقع وأنظمة عربية RTL للمطاعم والمتاجر والعيادات والمعاهد: صفحة طلب واتساب، منيو QR، حجز مواعيد، لوحة تحكم، أو شات بوت دعم — بتصميم بهوية نشاطك وتسليم سريع.

- واتساب: https://wa.me/967771796368
- ملفي وخدماتي على Contra: https://contra.com/abdulaleem_alrfide_gvhbctkn
