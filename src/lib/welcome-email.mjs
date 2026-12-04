const site = "https://www.satoshifinds.org";
const privacy = site + "/privacy";
const illustration = site + "/before-the-booster/social-card.png";
const subject = "You’re subscribed. Here are your two free Satoshi Finds books.";
const intro = "Thanks for subscribing to Satoshi Finds. I picked two illustrated books from the archive to welcome you. I’ve marked a favorite page in each so you can go straight to the cards.";
const books = [
  {
    title: "Before the Booster",
    detail: "1996 Pokémon Carddass · 237 pages",
    tip: "Start on page 7 with Pikachu. The number 025 on the front identifies Pikachu. Turn to the photo of the back and look for the two circular charts and the tiny BANDAI 1996 maker line.",
    page: 7,
    pageUrl: site + "/archive/carddass/pages/007.webp",
    action: "Full Pokémon book (PDF, 65.5 MB)",
    url: site + "/before-the-booster/Before_the_Booster_satoshi.pdf#page=7",
  },
  {
    title: "1999 One Piece: The First Bandai Cards",
    detail: "1999 One Piece Carddass · 63 pages",
    tip: "Start on page 12 with Bandai’s vending display. A ¥100 coin bought four cards. On page 23 C01 and C02 show Luffy side by side. Look for the prism finish on C01 and compare the printed powers, 500 and 250.",
    page: 12,
    pageUrl: site + "/_projects/1999-bandai-one-piece/assets/pages/012.webp",
    action: "Full One Piece book (PDF, 24 MB)",
    url: site + "/_projects/1999-bandai-one-piece/assets/SatoshiFinds_1999_OnePiece_Bandai_Report.pdf#page=12",
  },
];
const preheader = "Start on page 7 with Pikachu or page 12 with Bandai’s four-for-¥100 vending machine.";
const footerText = "You’re receiving this one-time welcome because you signed up for Satoshi Finds email updates.";
const previewText = "Your email will include a private unsubscribe link.";

function removalLink(unsubscribeUrl) {
  const url = new URL(unsubscribeUrl, site);
  if (url.origin !== site || url.username || url.password || url.pathname !== "/api/newsletter/unsubscribe" ||
      !/^[0-9a-f]{64}\.[0-9a-f]{64}$/.test(url.searchParams.get("code") ?? "")) {
    throw new TypeError("A Satoshi Finds subscriber removal URL is required.");
  }
  // Only the validated code is needed; avoid carrying arbitrary query parameters into mail.
  return site + "/api/newsletter/unsubscribe?code=" + url.searchParams.get("code");
}

function bookRow(book) {
  return `<tr><td class="inset" style="padding:19px 36px 25px">
  <h2 style="margin:0 0 7px;font-family:Georgia,'Times New Roman',serif;color:#17372e;font-size:27px;line-height:1.2;font-weight:normal">${book.title}</h2>
  <p style="margin:0 0 11px;color:#536256;font-size:13px;line-height:1.5">${book.detail}</p>
  <p style="margin:0 0 16px;font-size:16px;line-height:1.56;color:#33473e">${book.tip}</p>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#19513c" style="background-color:#19513c;border-radius:3px;mso-padding-alt:13px 17px"><a href="${book.pageUrl}" style="display:inline-block;border:1px solid #19513c;padding:12px 16px;border-radius:3px;font-family:Arial,Helvetica,sans-serif;color:#fff;font-size:15px;line-height:1.35;font-weight:bold;text-decoration:none">See page ${book.page}</a></td></tr></table>
  <p style="margin:12px 0 0;font-size:15px;line-height:1.5"><a href="${book.url}" style="color:#19513c;font-weight:bold;text-decoration:underline">${book.action}</a></p>
  </td></tr>`;
}

/**
 * Preview HTML contains no subscriber identifiers. Live mail always validates its private removal link.
 * @param {{ unsubscribeUrl?: string, preview?: boolean, now?: Date }} [options]
 */
export function buildWelcomeEmail({ unsubscribeUrl, preview = false } = {}) {
  const unsubscribe = preview ? "" : removalLink(unsubscribeUrl);
  const footerLinkStyle = "color:#d5e5d8;text-decoration:underline";
  const text = [
    "SATOSHI FINDS", "You’re on the list.", intro,
    ...books.map(book => [book.title, book.detail, book.tip, "See page " + book.page + "\n" + book.pageUrl, book.action + "\n" + book.url].join("\n\n")),
    "Happy reading,\nSatoshi", footerText, preview ? previewText : "Unsubscribe: " + unsubscribe, "Privacy: " + privacy,
  ].join("\n\n");
  const rule = `<tr><td class="inset" style="padding:0 36px"><div style="height:1px;line-height:1px;font-size:1px;background-color:#d7d8c8">&nbsp;</div></td></tr>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title>
  <style>@media only screen and (max-width:480px){.inset{padding-left:22px!important;padding-right:22px!important}.welcome-title{font-size:38px!important}.outer{padding:0!important}}</style></head>
  <body style="margin:0;padding:0;background-color:#eaece4;color:#19372d;font-family:Arial,Helvetica,sans-serif">
  <div aria-hidden="true" style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#eaece4"><tr><td align="center" class="outer" style="padding:20px 9px">
  <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;text-align:left;background-color:#f9f8f1">
  <tr><td class="inset" style="background-color:#17372e;border-top:5px solid #c1a769;padding:18px 36px 19px;color:#fff8e5;font-size:22px;font-family:Georgia,'Times New Roman',serif;font-weight:bold">Satoshi Finds</td></tr>
  <tr><td class="inset" style="padding:26px 36px 22px"><h1 class="welcome-title" style="margin:0 0 10px;color:#17372e;font-family:Georgia,'Times New Roman',serif;font-size:44px;line-height:1.06;font-weight:normal">You’re on the list.</h1><p style="margin:0;color:#33473e;font-size:17px;line-height:1.56">${intro}</p></td></tr>
  <tr><td class="inset" style="padding:0 36px"><img src="${illustration}" width="528" alt="The cover of Before the Booster, Satoshi’s illustrated history of the 1996 Pokémon Carddass cards." style="display:block;width:100%;max-width:528px;height:auto;border:0;background-color:#f6f3e9;color:#19372d;font-size:15px;line-height:1.5"></td></tr>
  ${bookRow(books[0])}${rule}${bookRow(books[1])}
  <tr><td class="inset" style="padding:0 36px 22px"><p style="margin:0;font-size:15px;color:#33473e;line-height:1.55">Happy reading,<br><strong style="font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#17372e">Satoshi</strong></p></td></tr>
  <tr><td class="inset" style="background-color:#17372e;padding:18px 36px 21px;color:#d5e5d8;font-size:13px;line-height:1.6">
  <p style="margin:0 0 8px">${footerText}</p><p style="margin:0">${preview ? previewText : `<a href="${unsubscribe}" style="${footerLinkStyle}">Unsubscribe</a>`} &nbsp;·&nbsp; <a href="${privacy}" style="${footerLinkStyle}">Privacy</a></p>
  </td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`;
  return { subject, html, text };
}
