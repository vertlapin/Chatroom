/* Remembers the nickname for this browser tab only (cleared when the site is closed)
   and runs a simulated chat with computer-generated users. */
(function () {
  var KEY = "chat_nickname";
  var body = document.body;
  if (!body.classList.contains("chat-page")) return;

  var nick = sessionStorage.getItem(KEY);
  var box = document.getElementById("chat-box");
  var people = document.getElementById("people");
  var room = body.getAttribute("data-room");

  /* ---------- Fake users and messages ---------- */
  var NAMES = ["Aussie_M_34", "WindDanceR", "SunnyD", "Mike_NYC", "jess87", "TexasTom", "Lola_B",
               "nightowl", "CoffeeAddict", "dave_in_ohio", "Katie22", "Sam_the_Man", "BlueSky", "Marco_P",
               "LunaStar", "road_runner", "Priya_K", "OldSchool77"];

  var GENERIC = [
    "hey everyone", "anyone here from the east coast?", "lol that's so true", "what's everybody up to tonight?",
    "just got home from work, so tired", "anyone watching the game?", "brb grabbing a drink",
    "good evening all", "this room is always fun", "haha no way", "what music are you all into lately?",
    "has anyone tried that new pizza place?", "i can't believe it's almost the weekend", "same here honestly",
    "any good movie recommendations?", "morning! well, morning for me", "ok that made me laugh", "back, miss me?"
  ];
  function GENERIC_FOR(k) { return (k === "spanish" || k === "french") ? [] : GENERIC; }
  var BY_ROOM = {
    confession: ["ok i have to confess something...", "i ate the whole cake and blamed the dog", "i've never told anyone this but i hate pineapple on pizza", "forgive me, i skipped the gym again", "i pretended to be sick to get out of plans", "bless me, i have binge-watched an entire series in one day"],
    usa: ["Diet Coke all day, every day", "i moved out at 18 and never looked back", "anyone else sick of this weather?", "road trip season is the best", "who else is getting way too excited for the holidays?", "coffee first, then we can talk"],
    spanish: ["hola a todos, ¿cómo están?", "buenas noches desde México", "¿alguien más tiene hambre? yo quiero tacos", "¡qué calor hace hoy!", "estoy aprendiendo inglés, pero aquí hablo español", "saludos desde Argentina"],
    love: ["anyone have a good first date story?", "i think i'm falling for my best friend", "love is complicated, honestly", "what's the most romantic thing someone's done for you?", "still believe in soulmates, call me old-fashioned", "dating apps are exhausting lol"],
    french: ["bonjour tout le monde", "ça va ce soir ?", "j'adore le fromage, pas vous ?", "salut depuis Montréal !", "quelqu'un veut parler de cinéma ?", "je suis fatigué, mais content d'être ici"],
    japan: ["i miss ramen from Tokyo so much", "dreaming of seeing the cherry blossoms", "anyone watching a good anime right now?", "the train system in Japan is unreal", "konnichiwa everyone!", "has anyone been to Kyoto in autumn?"]
  };
  var REPLIES_BY_ROOM = {
    spanish: ["hola NICK, ¡bienvenido!", "¡hola NICK! ¿de dónde eres?", "jaja buena esa NICK", "bienvenido a la sala NICK", "¿cómo estás NICK?", "estoy de acuerdo NICK"],
    french: ["salut NICK, bienvenue !", "bonjour NICK ! ça va ?", "haha oui NICK", "bienvenue dans le salon NICK", "tu viens d'où NICK ?", "je suis d'accord NICK"]
  };
  var REPLIES_DEFAULT = [
    "hey NICK, welcome!", "hi NICK :)", "NICK! how's it going?", "welcome to the room NICK",
    "lol NICK i agree", "haha good one NICK", "@NICK where are you chatting from?", "ha, same NICK",
    "that's cool NICK", "NICK what do you do?", "nice to meet you NICK"
  ];
  var key = body.getAttribute("data-key");
  var POOL = GENERIC_FOR(key).concat(BY_ROOM[key] || []);
  var REPLIES = REPLIES_BY_ROOM[key] || REPLIES_DEFAULT;
  var timers = [];
  var online = [];

  var recent = [];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pickFresh(a) {
    var t, tries = 0;
    do { t = pick(a); tries++; } while (recent.indexOf(t) !== -1 && tries < 20);
    recent.push(t); if (recent.length > 8) recent.shift();
    return t;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  function say(html, cls) {
    var p = document.createElement("div");
    p.className = cls || "";
    p.innerHTML = html;
    box.appendChild(p);
    box.scrollTop = box.scrollHeight;
  }

  function renderPeople() {
    var list = [nick].concat(online.slice().sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }));
    people.innerHTML = list.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
  }

  function botSay(name, text) {
    say("<b>" + esc(name) + ":</b> " + esc(text), "other");
  }

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  /* Keeps a casual rhythm of chatter, joins and leaves */
  function chatterLoop() {
    var roll = Math.random();
    if (roll < 0.08 && online.length > 3) {
      var gone = online.splice(Math.floor(Math.random() * online.length), 1)[0];
      say(esc(gone) + " has left channel " + esc(room), "sys");
      renderPeople();
    } else if (roll < 0.16 && online.length < 9) {
      var fresh = pick(NAMES);
      if (online.indexOf(fresh) === -1 && fresh !== nick) {
        online.push(fresh);
        say(esc(fresh) + " has joined channel " + esc(room), "sys");
        renderPeople();
      }
    } else if (online.length) {
      botSay(pick(online), pickFresh(POOL));
    }
    later(chatterLoop, 3000 + Math.random() * 5000);
  }

  function enter(name) {
    nick = name;
    body.classList.add("joined");

    // 5 random fake users already in the room
    var pool = NAMES.filter(function (n) { return n.toLowerCase() !== nick.toLowerCase(); });
    pool.sort(function () { return Math.random() - 0.5; });
    online = pool.slice(0, 5);
    renderPeople();

    say("You are now talking on " + esc(room), "sys");
    say(esc(nick) + " has joined channel " + esc(room), "sys");

    // a little recent history, then a greeting
    later(function () { botSay(online[0], pickFresh(POOL)); }, 700);
    later(function () { botSay(online[1], pickFresh(POOL)); }, 1600);
    later(function () { botSay(online[2], pick(REPLIES).replace(/NICK/g, nick)); }, 2800);
    later(chatterLoop, 5000);
  }

  document.getElementById("nick-ok").addEventListener("click", function (e) {
    e.preventDefault();
    var v = document.getElementById("nick-input").value.trim();
    if (!v) return;
    sessionStorage.setItem(KEY, v);
    enter(v);
  });

  document.getElementById("send-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = document.getElementById("msg");
    if (!input.value.trim() || !nick) return;
    say("<b>" + esc(nick) + ":</b> " + esc(input.value), "me");
    input.value = "";

    // fake users often reply to you
    if (online.length && Math.random() < 0.75) {
      var who = pick(online);
      later(function () { botSay(who, pick(REPLIES).replace(/NICK/g, nick)); }, 1200 + Math.random() * 2500);
    }
  });

  if (nick) enter(nick);
})();
