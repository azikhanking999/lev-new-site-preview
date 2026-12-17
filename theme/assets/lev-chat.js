/* Lev Impressions chat assistant: the front end only.

   The assistant itself is an n8n workflow (answers about items, prices and ordering, hands over to the team
   when unsure). This file loads n8n's own chat widget, points it at that workflow and dresses it in the site's
   colours. It holds no prices, no product data and no keys.

   TO CHANGE THE CHAT ADDRESS: edit CHAT_URL just below. (A page can also set window.LEV_DATA.chatUrl, which
   wins if present; the Shopify theme can print it from a theme setting.) Empty address = nothing shows.

   TO USE IT IN THE SHOPIFY THEME: upload this one file as an asset (the theme build already does this for every
   script the pages list) and load it once from theme.liquid, before </body>:
       <script src="{{ 'lev-chat.js' | asset_url }}" defer></script>

   The chat only accepts requests from the addresses the workflow allows. Test it on the published preview or the
   live store, not from a local file. */
(function () {
  "use strict";

  var CHAT_URL = "https://automationtest047.app.n8n.cloud/webhook/4c812a4e-f8e3-448c-8036-063c6c446d1c/chat";
  var CDN = "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/";
  var HIDE_ON = "#studio";   // pages with an element matching this get no bubble: the design studio is a full-screen
                             // workspace (tools, item views and price bar fill the edges), so it would sit on top of them

  var url = (window.LEV_DATA && window.LEV_DATA.chatUrl) || CHAT_URL;
  if (!url || window.__levChat) return;
  window.__levChat = true;

  function start() {
    try { if (HIDE_ON && document.querySelector(HIDE_ON)) return; } catch (e) { return; }

    // The look: every colour, radius and font comes from the site's own variables (lev-base.css), with the same
    // values as fallback. The widget's own names use a double dash for the colour set (--chat--color--primary).
    var css =
      ":root{" +
      "--chat--font-family:var(--font-body,'Instrument Sans',system-ui,sans-serif);" +
      "--chat--color--primary:var(--accent,#ff5a1f);--chat--color--primary-shade-50:var(--accent-hover,#ff7038);--chat--color--primary--shade-100:#e64a10;" +
      "--chat--color--secondary:var(--violet,#5b3df5);--chat--color-secondary-shade-50:#4a2fd6;" +
      "--chat--color-white:#fff;--chat--color-light:var(--paper,#f6f3ee);--chat--color-light-shade-50:var(--paper-2,#efeae2);--chat--color-light-shade-100:var(--line,#e2dcd2);" +
      "--chat--color-medium:var(--line-strong,#cfc8bb);--chat--color-dark:var(--ink,#0e0e10);--chat--color-disabled:#cfc8bb;--chat--color-typing:var(--ink-2,#2a2926);" +
      "--chat--spacing:16px;--chat--border-radius:var(--r-md,16px);--chat--transition-duration:.18s;" +
      "--chat--window--width:min(392px,calc(100vw - 32px));--chat--window--height:min(640px,calc(100dvh - var(--header-h,72px) - 128px));" +
      "--chat--window--bottom:16px;--chat--window--right:16px;--chat--window--z-index:85;--chat--window--margin-bottom:12px;" +
      "--chat--window--border:2px solid var(--ink,#0e0e10);--chat--window--border-radius:var(--r-lg,24px);" +
      "--chat--header--padding:16px 18px;--chat--header--background:var(--ink,#0e0e10);--chat--header--color:#fff;" +
      "--chat--heading--font-size:20px;--chat--subtitle--font-size:13px;--chat--subtitle--line-height:1.4;" +
      "--chat--message--font-size:15px;--chat--message--padding:11px 14px;--chat--message--border-radius:var(--r-md,16px);--chat--message-line-height:1.45;" +
      "--chat--message--bot--background:#fff;--chat--message--bot--color:var(--ink,#0e0e10);--chat--message--bot--border:1px solid var(--line,#e2dcd2);" +
      "--chat--message--user--background:var(--accent,#ff5a1f);--chat--message--user--color:var(--ink,#0e0e10);--chat--message--user--border:none;" +
      "--chat--body--background:var(--paper,#f6f3ee);--chat--footer--background:var(--paper,#f6f3ee);" +
      "--chat--input--background:#fff;--chat--input--text-color:var(--ink,#0e0e10);--chat--input--font-size:15px;--chat--input--border-radius:var(--r-pill,999px);" +
      "--chat--input--send--button--background:var(--accent,#ff5a1f);--chat--input--send--button--color:var(--ink,#0e0e10);" +
      "--chat--input--send--button--background-hover:var(--accent-hover,#ff7038);--chat--input--send--button--color-hover:var(--ink,#0e0e10);" +
      "--chat--button--background--primary:var(--accent,#ff5a1f);--chat--button--color--primary:var(--ink,#0e0e10);--chat--button--border-radius:var(--r-pill,999px);" +
      "--chat--toggle--size:58px;--chat--toggle--background:var(--accent,#ff5a1f);--chat--toggle--hover--background:var(--accent-hover,#ff7038);" +
      "--chat--toggle--active--background:#e64a10;--chat--toggle--color:var(--ink,#0e0e10);" +
      "}" +
      // the toggle gets the site's black outline and hard shadow, like its buttons
      ".chat-window-toggle{border:2px solid var(--ink,#0e0e10)!important;box-shadow:0 3px 0 var(--ink,#0e0e10)!important}" +
      ".chat-window-wrapper,.chat-window-wrapper *{font-family:var(--chat--font-family)}" +
      ".chat-window-wrapper h1,.chat-window-wrapper .chat-heading h1{font-family:var(--font-display,'Bricolage Grotesque',sans-serif);font-weight:800;letter-spacing:-.02em;line-height:1.1}" +
      ".chat-window-wrapper .chat-heading p{opacity:.78}" +
      ".chat-window-wrapper .chat-footer{border-top:1px solid var(--line,#e2dcd2)}" +
      // no motion for people who asked for less
      "@media (prefers-reduced-motion:reduce){.chat-window-toggle,.chat-window-wrapper,.chat-window-wrapper *{transition:none!important;animation:none!important}.chat-window-toggle:hover,.chat-window-toggle:active{transform:none!important}}";
    var style = document.createElement("style");
    style.id = "lev-chat-style";
    style.textContent = css;

    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = CDN + "style.css";
    link.onerror = function () { link.remove(); style.remove(); };
    document.head.appendChild(link);
    document.head.appendChild(style);   // after the widget's stylesheet, so these values win

    import(CDN + "chat.bundle.es.js").then(function (m) {
      m.createChat({
        webhookUrl: url,
        mode: "window",
        showWelcomeScreen: false,
        enableStreaming: true,
        initialMessages: ["Hi! I am the Lev Impressions assistant. Ask me about items, prices or how to order."],
        i18n: { en: {
          title: "Lev Impressions assistant",
          subtitle: "AI assistant. A person on our team can follow up.",
          footer: "",
          getStarted: "New chat",
          inputPlaceholder: "Ask about items, prices or ordering..."
        } }
      });
      liftAboveBars();
    }).catch(function () { link.remove(); style.remove(); });   // script blocked or offline: nothing shows, nothing breaks
  }

  // On phones the product page has a fixed buy bar along the bottom edge; keep the bubble above it.
  function liftAboveBars() {
    var root = document.documentElement;
    function lift() {
      var bar = document.querySelector(".pbar"), h = 0;
      if (bar) { var cs = getComputedStyle(bar); if (cs.position === "fixed" && cs.display !== "none") h = bar.getBoundingClientRect().height; }
      root.style.setProperty("--chat--window--bottom", (h + 16) + "px");
      root.style.setProperty("--chat--window--height", "min(640px,calc(100dvh - var(--header-h,72px) - " + (h + 128) + "px))");
    }
    lift();
    window.addEventListener("resize", lift);
    window.addEventListener("load", lift);
    if ("ResizeObserver" in window) { var bar = document.querySelector(".pbar"); if (bar) new ResizeObserver(lift).observe(bar); }
  }

  // Load it after the page has finished, and when the browser has nothing better to do, so it never slows the page.
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 800); })(start, { timeout: 3000 }); }
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
})();
