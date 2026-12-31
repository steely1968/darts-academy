(() => {
"use strict";

const ID = "G-TCP1WXJREZ";
const KEY = "da-analytics-consent-v1";
const DISABLE = "ga-disable-" + ID;

if (window.daAnalyticsReady) return;
window.daAnalyticsReady = true;

let choice = null;
let started = false;
try { choice = localStorage.getItem(KEY); } catch {}

window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function () {
window.dataLayer.push(arguments);
};

function consent(allow) {
return {
analytics_storage: allow ? "granted" : "denied",
ad_storage: "denied",
ad_user_data: "denied",
ad_personalization: "denied"
};
}

window[DISABLE] = true;
gtag("consent", "default", consent(false));

function enable() {
window[DISABLE] = false;
gtag("consent", "update", consent(true));
if (started) return;
started = true;
gtag("js", new Date());
gtag("config", ID, {
allow_google_signals: false,
allow_ad_personalization_signals: false,
page_location: location.origin + location.pathname
});

const script = document.createElement("script");
script.async = true;
script.src =
"https://www.googletagmanager.com/gtag/js?id=" + ID;
document.head.appendChild(script);
}

function disable() {
window[DISABLE] = true;
if (started) gtag("consent", "update", consent(false));

for (const item of document.cookie.split(";")) {
const name = item.split("=")[0].trim();

if (name !== "_ga" && !name.startsWith("_ga_")) continue;

const expired = name + "=; Max-Age=0; Path=/";

document.cookie = expired;
document.cookie = expired + "; Domain=" + location.hostname;
document.cookie = expired + "; Domain=.darts-academy.com";
}
}

if (choice === "yes") enable();

function setup() {
const host = document.createElement("div");
host.style.display = "contents";
document.body.appendChild(host);

const ui = host.attachShadow({ mode: "open" });

ui.innerHTML = `
<style>
* { box-sizing:border-box; }

#banner {
position:fixed;
z-index:2147483647;
left:12px;
right:12px;
bottom:calc(12px + env(safe-area-inset-bottom));
max-width:520px;
margin:auto;
padding:16px;
border:1px solid #343e49;
border-radius:12px;
background:#1a2027;
color:#f4f7fa;
box-shadow:0 4px 24px #0009;
font:14px/1.5 Arial,Helvetica,sans-serif;
}

[hidden] { display:none !important; }

h2 {
margin:0 0 6px;
font-size:17px;
}

p { margin:0 0 10px; }

a { color:#d9ff74; }

.buttons {
display:flex;
gap:8px;
}

button {
flex:1;
min-height:44px;
padding:8px;
border:1px solid #d9ff74;
border-radius:8px;
background:#12181e;
color:#d9ff74;
font:bold 14px Arial,sans-serif;
cursor:pointer;
}

button:focus-visible {
outline:2px solid white;
}

#settings {
position:fixed;
z-index:1000;
width:auto;
left:8px;
bottom:calc(8px + env(safe-area-inset-bottom));
min-height:32px;
padding:6px 10px;
font-size:11px;
border-color:#343e49;
color:#f4f7fa;
}
</style>

<section id="banner"
aria-label="Analytics preferences" hidden>

<h2>Website analytics</h2>

<p>With your permission, Darts Academy uses Google
Analytics cookies to measure visits, pages viewed and
website activity. You can decline without affecting
any games.</p>

<p>
<a href="https://policies.google.com/privacy"
target="_blank" rel="noopener noreferrer">
Google privacy information
</a>
</p>

<div class="buttons">
<button id="accept" type="button">
Accept analytics
</button>

<button id="decline" type="button">
Decline analytics
</button>
</div>

</section>

<button id="settings" type="button" hidden>
Privacy settings
</button>
`;

const banner = ui.getElementById("banner");
const settings = ui.getElementById("settings");

function display(open) {
banner.hidden = !open;
settings.hidden = open;
}

function choose(allow) {
choice = allow ? "yes" : "no";

try {
localStorage.setItem(KEY, choice);
} catch {}

if (allow) enable();
else disable();

display(false);
}

ui.getElementById("accept").onclick =
() => choose(true);

ui.getElementById("decline").onclick =
() => choose(false);

settings.onclick = () => display(true);

display(choice !== "yes" && choice !== "no");

window.addEventListener("storage", event => {
if (event.key !== KEY && event.key !== null) return;

choice = event.key === KEY ? event.newValue : null;

if (choice === "yes") enable();
else disable();

display(choice !== "yes" && choice !== "no");
});
}

if (document.readyState === "loading") {
document.addEventListener(
"DOMContentLoaded", setup, { once:true }
);
} else {
setup();
}

})();

