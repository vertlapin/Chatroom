/* Chat room script: remembers the nickname for this tab, shows an optional picture/video
   in the chat box, plays optional room music after the nickname is entered, and runs a
   simulated retro-style chat with computer-generated users. */
(function () {
  var KEY = "chat_nickname";
  var body = document.body;
  if (!body.classList.contains("chat-page")) return;

  var nick = sessionStorage.getItem(KEY);
  var box = document.getElementById("chat-box");
  var people = document.getElementById("people");
  var room = body.getAttribute("data-room");
  var key = body.getAttribute("data-key");

  /* ---------- Optional media (picture or video) filling the chat box ---------- */
  var mediaSrc = body.getAttribute("data-media");
  var mediaType = body.getAttribute("data-media-type") || "image";
  var videoEl = null;
  var log = document.createElement("div");
  log.className = "chat-log";
  if (mediaSrc) {
    var m = document.createElement("div");
    m.className = "chat-media";
    m.innerHTML = mediaType === "video"
      ? '<video src="' + mediaSrc + '" muted loop playsinline preload="auto"></video>'
      : '<img src="' + mediaSrc + '" alt="">';
    videoEl = m.querySelector("video");
    box.appendChild(m);
    box.classList.add("has-media");
    if (videoEl) box.classList.add("has-video");
  }
  box.appendChild(log);

  /* ---------- Optional room music + sound button ---------- */
  var musicSrc = body.getAttribute("data-music");
  var audio = null, muteBtn = null, soundOn = true;
  if (musicSrc) { audio = new Audio(musicSrc); audio.loop = body.getAttribute("data-music-loop") !== "false"; }
  if (audio || videoEl) {
    muteBtn = document.createElement("button");
    muteBtn.type = "button";
    muteBtn.className = "btn mute-btn";
    muteBtn.textContent = "Sound: on";
    muteBtn.style.display = "none";
    document.getElementById("send-form").appendChild(muteBtn);
    muteBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      if (audio) { if (soundOn) audio.play(); else audio.pause(); }
      if (videoEl) { videoEl.muted = !soundOn; if (soundOn) videoEl.play(); }
      muteBtn.textContent = soundOn ? "Sound: on" : "Sound: off";
    });
  }
  /* Starts after the nickname is entered (the OK click counts as the visitor's permission for sound) */
  function startMedia() {
    if (!audio && !videoEl) return;
    muteBtn.style.display = "";
    if (audio) {
      var p = audio.play();
      if (p && p.catch) {
        p.catch(function () {
          ["click", "touchstart", "keydown"].forEach(function (ev) {
            document.addEventListener(ev, function once() {
              audio.play();
              document.removeEventListener(ev, once);
            });
          });
        });
      }
    }
    if (videoEl) {
      videoEl.muted = false;
      var v = videoEl.play();
      if (v && v.catch) {
        v.catch(function () {
          // Browser refused sound: play silently and let the visitor press the Sound button
          videoEl.muted = true;
          videoEl.play();
          soundOn = false;
          muteBtn.textContent = "Sound: off";
        });
      }
    }
  }

  /* ---------- Fake users ---------- */
  var NAMES_DEFAULT = ["Aussie_M_34", "WindDanceR", "SunnyD", "Mike_NYC", "jess87", "TexasTom", "Lola_B",
    "nightowl", "CoffeeAddict", "dave_in_ohio", "Katie22", "Sam_the_Man", "BlueSky", "Marco_P",
    "LunaStar", "road_runner", "OldSchool77", "Chevy_Dave", "SweetTea_Sarah", "Bubba_TX",
    "jerseygirl84", "Chicago_Pete", "CaliDreamin", "midwest_mom", "Brooklyn_B", "tx_cowgirl"];
  var NAMES_BY_ROOM = {
    spanish: ["Sofia_MX", "Carlos_BA", "LaMorena", "Diego_Madrid", "chica_loca", "Javi_Chile", "Luis_Bogota", "Camila_PR", "El_Gato", "Marisol_LA"],
    french: ["Pierre_Paris", "Amelie_Mtl", "Jean_Luc_77", "Chloe_Lyon", "Le_Petit_Prince", "Margaux_B", "Antoine_Q", "Mathilde_75", "Francois_BE", "Camille_Nice"],
    japan: ["SakuraGirl", "Kenji_Tokyo", "otaku_mike", "Naruto_Fan_88", "Yuki_in_Osaka", "ramen_lover", "Hiro_NYC", "Totoro_Dreams", "Akira_Kid", "sushi_steve"]
  };
  NAMES_BY_ROOM.usa = NAMES_DEFAULT.concat(["Packers_Fan_WI", "Cornfed_Kevin", "UffDa_Carol", "Ope_Sorry_Steve",
    "Hotdish_Hannah", "Culvers_Craig", "Buckeye_Brad", "Cheesehead_Jen", "Casey_in_Iowa", "Detroit_Dan", "LakeEffect_Lisa", "Minnesota_Nice"]);
  var NAMES = NAMES_BY_ROOM[key] || NAMES_DEFAULT;

  /* Messages. {yt:search+words} makes a real YouTube search link, {rick} is the classic prank link,
     {dl} makes a fake (not clickable) file-sharing link, {asl} fills in a random a/s/l. */
  var GENERIC = [
    "hey everyone", "asl?", "any1 here from the east coast?", "lol that's so true", "what's everybody up to tonight",
    "just got home from work so tired", "brb getting a drink", "g2g in 5, mom needs the phone line", "omg lol",
    "this room is always fun", "haha no way", "k im back, miss me?", "wb {NAME}", "ty ty",
    "anyone have good mp3s? i only have like 40 songs", "who's got the new linkin park album, pm me",
    "just ripped the whole album at 192kbps {dl}", "dude check this out {yt:funny+cat+compilation}",
    "omg this song is so good {yt:hikaru+utada+automatic}", "listen to this {yt:best+songs+of+the+2000s}",
    "anyone have limewire? mine got a virus lol", "sending you the file now, accept the transfer",
    "is there anyone in here who likes tall guys w/ dark curly hair? asking for a friend",
    "looking for someone who's into old movies and bad coffee",
    "any girls in here who like rock music and have a good sense of humor",
    "anyone else up this late or is it just me", "who's got a webcam? kidding lol", "ok that made me laugh",
    "this one is a classic {rick}", "my computer is so slow i swear it's from 1998",
    "can someone explain why my aol keeps disconnecting", "anyone watch the game last night?"
  ];
  var BY_ROOM = {
    confession: [
      "ok i have to confess something...", "i ate the whole cake and blamed the dog", "i've never told anyone this but i hate pineapple on pizza",
      "forgive me, i skipped the gym again", "i pretended to be sick to get out of plans", "bless me, i have binge-watched an entire series in one day",
      "confession: i still have my ex's hoodie", "i lied on my resume about speaking french", "i read my roommate's diary once. once.",
      "i sing in the car at red lights and wave at people who stare", "i cried at a commercial yesterday, don't judge", "i told my boss my wifi was down so i could nap"
    ],
    usa: [
      "anyone from texas??", "diet coke > coca cola, fight me", "just got back from walmart lol only in america",
      "anyone else get taco bell at 2am or just me", "tailgate this saturday!! go team", "chick-fil-a is closed on sunday and i'm still not over it",
      "ranch on pizza is the best thing ever, sorry not sorry", "my truck gets 11 mpg and i don't even care", "any tall guys with dark curly hair in here? asking for a friend",
      "looking for a girl who likes country music and knows how to fish lol", "anyone here into guys with beards and flannel", "is there anyone in here who actually likes hockey",
      "4th of july plans? we're grilling", "i tipped 20% and still got a dirty look", "just found out you can get a drive thru for literally anything",
      "who's got the new eminem album? pm me", "{yt:national+anthem+funny+version} america!!", "my cousin just bought a boat he can't afford, classic",
      "anyone been to a costco on a saturday? it's a war zone", "free refills is the greatest invention ever", "moved out at 18 and i'm still paying for it lol",
      "just learned the metric system exists and i'm not ready", "dunkin or starbucks? choose wisely", "my dad grills in the snow, no joke",
      "looking for someone who's good at karaoke and loves pickup trucks", "any girls in here from ohio? just wondering", "this is the sweetest tea i've ever had {dl}",
      "midwest represent!! anyone else from the midwest?", "it's POP not soda, i will die on this hill", "ope, sorry, just gonna squeeze right past ya",
      "culver's cheese curds and a concrete mixer, best meal ever", "uff da, it's already snowing", "anybody else from wisconsin? cheese curds are life",
      "hotdish at the church potluck every sunday, no exceptions", "fish fry friday is not optional here", "kwik trip at 6am is a spiritual experience",
      "lake effect snow got me stuck again lol", "chicago dog, no ketchup, don't even think about it", "who else drives 45 min just to go to menards",
      "corn fields as far as the eye can see out here", "tornado siren test today and everyone ignores it lol", "go pack go!! sundays are for the packers",
      "ohio state vs michigan is basically a holiday here", "state fair food on a stick, anything on a stick", "minnesota nice is real but so is the passive aggression",
      "casey's breakfast pizza hits different {yt:caseys+breakfast+pizza}", "anyone want to play euchre tonight?", "detroit style pizza > everything",
      "just spent 3 hours at the lake and got a sunburn in october", "love how everybody waves at you on the country roads here"
    ],
    spanish: [
      "hola a todos, ¿cómo están?", "buenas noches desde México", "¿alguien más tiene hambre? yo quiero tacos", "¡qué calor hace hoy!",
      "estoy aprendiendo inglés, pero aquí hablo español", "saludos desde Argentina", "¿alguien tiene el nuevo cd de Shakira? pásenlo",
      "mira esta canción {yt:shakira+hips+dont+lie}", "¿de dónde son todos? yo soy de Chile", "asl? jaja", "busco a alguien que le guste el fútbol y la salsa",
      "uf, me muero de sueño", "alguien tiene buena música? mándame el link {dl}", "{yt:reggaeton+clasico+2000s} que recuerdos",
      "yo soy kani kani kani", "hola soy tu morenito19", "jajaja kani kani kani", "este video me tiene muerto jaja", "pon el video otra vez jaja"
    ],
    love: [
      "anyone have a good first date story?", "i think i'm falling for my best friend", "love is complicated, honestly",
      "what's the most romantic thing someone's done for you?", "still believe in soulmates, call me old-fashioned", "dating sites are exhausting lol",
      "looking for someone tall with a good sense of humor", "is there anyone in here who likes long walks and bad movies",
      "any guys in here who actually text back?", "met my ex in a chat room just like this, don't ask", "any girls here who like guys with glasses?",
      "this song reminds me of someone {yt:love+songs+2000s}", "a/s/l? and be honest lol", "someone make me a mixtape {dl}"
    ],
    french: [
      "bonjour tout le monde", "ça va ce soir ?", "j'adore le fromage, pas vous ?", "salut depuis Montréal !", "quelqu'un veut parler de cinéma ?",
      "je suis fatigué, mais content d'être ici", "quelqu'un a le dernier album de Daft Punk ? mp3 svp {dl}", "écoutez ça {yt:edith+piaf+la+vie+en+rose}",
      "asl ? lol", "je cherche quelqu'un qui aime le vin et les vieux films", "il fait si froid ici", "{yt:daft+punk+around+the+world} vous connaissez ?"
    ],
    japan: [
      "i miss ramen from Tokyo so much", "dreaming of seeing the cherry blossoms", "anyone watching a good anime right now?",
      "the train system in Japan is unreal", "konnichiwa everyone!", "has anyone been to Kyoto in autumn?",
      "anyone have the new Utada Hikaru album? pm me", "listen to this {yt:hikaru+utada+first+love}", "looking for someone who loves anime and karaoke",
      "who here can actually speak japanese? i know like 10 words", "any 7-eleven onigiri fans?", "just ripped all of Ghibli's soundtracks {dl}"
    ]
  };
  var REPLIES_BY_ROOM = {
    spanish: ["hola NICK, ¡bienvenido!", "¡hola NICK! ¿de dónde eres?", "jaja buena esa NICK", "bienvenido a la sala NICK", "¿cómo estás NICK?", "estoy de acuerdo NICK", "NICK asl?"],
    french: ["salut NICK, bienvenue !", "bonjour NICK ! ça va ?", "haha oui NICK", "bienvenue dans le salon NICK", "tu viens d'où NICK ?", "je suis d'accord NICK", "NICK asl ?"]
  };
  var REPLIES_DEFAULT = [
    "hey NICK, welcome!", "hi NICK :)", "NICK! asl?", "welcome to the room NICK", "lol NICK i agree", "haha good one NICK",
    "@NICK where are you chatting from?", "ha, same NICK", "that's cool NICK", "NICK what do you do?", "nice to meet you NICK", "hey NICK wb"
  ];
  var ACTIONS = [
    "slaps OTHER around a bit with a large trout", "is away: brb", "is back", "waves at everyone", "hands OTHER a virtual coffee",
    "is listening to music", "dances around the room"
  ];

  var POOL = ((key === "spanish" || key === "french") ? [] : GENERIC).concat(BY_ROOM[key] || []);
  var REPLIES = REPLIES_BY_ROOM[key] || REPLIES_DEFAULT;
  var STATES = ["tx", "oh", "ny", "ca", "fl", "il", "pa", "ga", "mi", "az", "nj", "wa"];
  var timers = [], online = [], recent = [];

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pickFresh(a) {
    var t, tries = 0;
    do { t = pick(a); tries++; } while (recent.indexOf(t) !== -1 && tries < 20);
    recent.push(t); if (recent.length > 10) recent.shift();
    return t;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function randId() { return Math.random().toString(36).slice(2, 11); }
  function asl() { return (21 + Math.floor(Math.random() * 28)) + "/" + (Math.random() < 0.5 ? "m" : "f") + "/" + pick(STATES); }

  /* Turns placeholders into links. Only YouTube links are clickable (search pages + one prank link). */
  function format(text) {
    var html = esc(text);
    html = html.replace(/\{yt:([^}]+)\}/g, function (_, q) {
      var url = "https://www.youtube.com/results?search_query=" + q;
      return '<a href="' + url + '" target="_blank" rel="noopener">youtube.com/results?search_query=' + q + '</a>';
    });
    html = html.replace(/\{rick\}/g, '<a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" target="_blank" rel="noopener">youtube.com/watch?v=dQw4w9WgXcQ</a>');
    html = html.replace(/\{dl\}/g, function () { return '<span class="fakelink">mediafire.com/?' + randId() + '</span>'; });
    html = html.replace(/\{asl\}/g, asl);
    return html;
  }

  function say(html, cls) {
    var p = document.createElement("div");
    p.className = cls || "";
    p.innerHTML = html;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function botSay(name, text) {
    say("<b>" + esc(name) + ":</b> " + format(text.replace(/\{NAME\}/g, pick(online.concat([nick])))), "other");
  }
  function renderPeople() {
    var list = [nick].concat(online.slice().sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }));
    people.innerHTML = list.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function chatterLoop() {
    var roll = Math.random();
    if (roll < 0.07 && online.length > 3) {
      var gone = online.splice(Math.floor(Math.random() * online.length), 1)[0];
      say(esc(gone) + " has left channel " + esc(room), "sys");
      renderPeople();
    } else if (roll < 0.14 && online.length < 9) {
      var fresh = pick(NAMES);
      if (online.indexOf(fresh) === -1 && fresh.toLowerCase() !== nick.toLowerCase()) {
        online.push(fresh);
        say(esc(fresh) + " has joined channel " + esc(room), "sys");
        renderPeople();
        if (Math.random() < 0.5) later(function () { botSay(pick(online), "wb " + fresh); }, 1500);
      }
    } else if (roll < 0.22 && online.length > 1) {
      var who = pick(online);
      var other = pick(online.filter(function (n) { return n !== who; }).concat([nick]));
      say("* " + esc(who) + " " + esc(pick(ACTIONS).replace("OTHER", other)), "action");
    } else if (roll < 0.30 && online.length) {
      botSay(pick(online), "asl? anyone?");
      later(function () { botSay(pick(online), asl() + " here"); }, 1500 + Math.random() * 1500);
    } else if (online.length) {
      botSay(pick(online), pickFresh(POOL));
    }
    later(chatterLoop, 3000 + Math.random() * 5000);
  }

  function enter(name) {
    nick = name;
    body.classList.add("joined");
    startMedia();

    var pool = NAMES.filter(function (n) { return n.toLowerCase() !== nick.toLowerCase(); });
    pool.sort(function () { return Math.random() - 0.5; });
    online = pool.slice(0, 5);
    renderPeople();

    say("You are now talking on " + esc(room), "sys");
    say(esc(nick) + " has joined channel " + esc(room), "sys");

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
    var text = input.value.trim();
    if (!text || !nick) return;
    say("<b>" + esc(nick) + ":</b> " + esc(text).replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'), "me");
    input.value = "";
    if (!online.length) return;

    var who = pick(online), delay = 1200 + Math.random() * 2500, reply;
    if (/\ba\/?s\/?l\b/i.test(text)) {
      reply = asl() + " u?";
    } else if (/midwest|ohio|wisconsin|michigan|iowa|minnesota|chicago|indiana/i.test(text)) {
      reply = pick(["midwest represent!!", "ope, a fellow midwesterner!", "midwest is the best, fight me", "ayyy midwest in the house", "pop or soda tho? be honest"]);
    } else if (/https?:|youtube|\.mp3|link/i.test(text)) {
      reply = pick(["ty, ill check it out", "lol nice", "omg i love this", "is this a virus? jk", "haha rickroll?", "downloading now"]);
    } else if (Math.random() < 0.75) {
      reply = pick(REPLIES).replace(/NICK/g, nick);
    } else { return; }
    later(function () { botSay(who, reply); }, delay);
  });

  if (nick) enter(nick);
})();
