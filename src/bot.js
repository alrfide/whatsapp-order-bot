"use strict";
/* WhatsApp order bot — conversation state machine (transport-agnostic).
   Feed it incoming message text, it returns reply text. Wire it to the
   WhatsApp Business API / Twilio webhook, or use the built-in wa.me handoff
   that sends the final order summary to the store's WhatsApp number. */

const MENU = require("../data/menu.json");

const AR_DIGITS = { "٠":0,"١":1,"٢":2,"٣":3,"٤":4,"٥":5,"٦":6,"٧":7,"٨":8,"٩":9 };
function parseNumber(text) {
  const latin = String(text).replace(/[٠-٩]/g, d => AR_DIGITS[d]).trim();
  const n = parseInt(latin, 10);
  return Number.isNaN(n) ? null : n;
}
const money = n => n.toLocaleString("en-US") + " " + MENU.store.currency;

function newSession() { return { step: "menu", cart: [], name: null, address: null }; }

function categoryList() {
  return MENU.categories.map((c, i) => `${i + 1}. ${c.name}`).join("\n");
}
function itemList(cat) {
  return cat.items.map((it, i) => `${i + 1}. ${it.name} — ${money(it.price)}`).join("\n");
}
function cartTotal(cart) { return cart.reduce((s, l) => s + l.item.price * l.qty, 0); }
function deliveryFee(total) {
  return total >= MENU.store.freeDeliveryOver ? 0 : MENU.store.deliveryFee;
}
function cartSummary(cart) {
  const lines = cart.map((l, i) => `${i + 1}. ${l.item.name} × ${l.qty} = ${money(l.item.price * l.qty)}`);
  const total = cartTotal(cart), fee = deliveryFee(total);
  lines.push(`المجموع: ${money(total)}`);
  lines.push(fee === 0 ? "التوصيل: مجاني" : `التوصيل: ${money(fee)}`);
  lines.push(`الإجمالي: ${money(total + fee)}`);
  return lines.join("\n");
}
function waLink(session) {
  const text = [
    `طلب جديد من ${session.name}`,
    `العنوان: ${session.address}`,
    cartSummary(session.cart),
  ].join("\n");
  return `https://wa.me/${MENU.store.whatsapp}?text=${encodeURIComponent(text)}`;
}

const GREETING = () =>
  `أهلاً بك في ${MENU.store.name} 👋\nاختر القسم برقمه:\n${categoryList()}\n\nأرسل «سلة» لعرض طلبك، و«إلغاء» للبدء من جديد.`;

function handle(session, rawText) {
  const text = String(rawText || "").trim();
  if (/^(إلغاء|الغاء|بداية|القائمة|menu)$/i.test(text)) {
    Object.assign(session, newSession());
    return GREETING();
  }
  if (text === "سلة") {
    return session.cart.length
      ? `سلتك:\n${cartSummary(session.cart)}\n\nأرسل «تأكيد» لإتمام الطلب أو «القائمة» لإضافة المزيد.`
      : "سلتك فارغة. اختر قسماً أولاً:\n" + categoryList();
  }
  if (text === "تأكيد" && session.cart.length) {
    session.step = "name";
    return "ممتاز. ما اسمك الكريم؟";
  }

  switch (session.step) {
    case "menu": {
      const n = parseNumber(text);
      const cat = n && MENU.categories[n - 1];
      if (!cat) return GREETING();
      session.step = "items"; session.category = cat.id;
      return `${cat.name}:\n${itemList(cat)}\n\nأرسل رقم المنتج، أو «القائمة» للرجوع.`;
    }
    case "items": {
      const cat = MENU.categories.find(c => c.id === session.category);
      const n = parseNumber(text);
      const item = n && cat.items[n - 1];
      if (!item) return `اختر رقماً صحيحاً:\n${itemList(cat)}`;
      session.pendingItem = item.id; session.step = "qty";
      return `${item.name} — ${money(item.price)}\nكم الكمية؟`;
    }
    case "qty": {
      const qty = parseNumber(text);
      if (!qty || qty < 1 || qty > 99) return "أرسل كمية صحيحة (١–٩٩).";
      const cat = MENU.categories.find(c => c.id === session.category);
      const item = cat.items.find(i => i.id === session.pendingItem);
      const line = session.cart.find(l => l.item.id === item.id);
      if (line) line.qty += qty; else session.cart.push({ item, qty });
      session.step = "menu";
      return `أُضيف إلى السلة ✓\n${cartSummary(session.cart)}\n\nأرسل «تأكيد» لإتمام الطلب، أو اختر قسماً آخر:\n${categoryList()}`;
    }
    case "name": {
      if (text.length < 2) return "أرسل اسمك من فضلك.";
      session.name = text; session.step = "address";
      return `تشرفنا ${text}. ما عنوان التوصيل؟ (المدينة والحي)`;
    }
    case "address": {
      if (text.length < 4) return "أرسل العنوان بتفصيل أكثر من فضلك.";
      session.address = text; session.step = "done";
      return `تم استلام طلبك يا ${session.name} ✅\n${cartSummary(session.cart)}\nالعنوان: ${session.address}\n\nلإرسال الطلب مباشرة إلى واتساب المتجر:\n${waLink(session)}\n\nأرسل «القائمة» لطلب جديد.`;
    }
    default:
      Object.assign(session, newSession());
      return GREETING();
  }
}

module.exports = { handle, newSession, cartSummary, cartTotal, deliveryFee, waLink, parseNumber, MENU };
