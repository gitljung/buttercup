# Buttercup

Live: https://www.buttercup.nu (även buttercup-omega.vercel.app). Startsidan är Hugos "Plan B(lommeröd)"-sida från Claude desktop, med avsnittet **Pågående projekt** (`#projekt`) inlagt. Varje projekt har en `thumb.jpg` (800×600, chili på cream) och en röd tillbaka-list (`.bc-bar`).

Samlingsrepo för allt vi bygger. Statiska sidor, ingen build. Varje projekt ligger i en egen mapp med en `index.html`.

| Projekt | Mapp | Beskrivning |
|---|---|---|
| BAGL Box i 3D | [`bagl/`](bagl/) | Cateringlåda 6/12/24 bagels. **Olänkad** – nås bara via buttercup.nu/bagl (/baglbox redirectar) |
| Garibaldi-stallet i 3D | [`garibaldi/`](garibaldi/) | Stallet på Blommeröd: plan ur Wolfe-ritningen 1:100, exteriör + interiör, kvällsljus, GLB. **Olänkad**, noindex. Spec i `garibaldi/SPEC.md` |
| The Fire Pit (eldstaden) | [`garibaldi/eldstad/`](garibaldi/eldstad/) | Spisväggen som scenfond: vägg/golv/luckor/rökplåt/skorsten, spett + vildsvin, ved eller verktygsvägg, versioner, .md-export för Fusion. Kort på startsidan + knapp från stallet, noindex. Källa `~/code/garibaldi/eldstad/eldstad_3d.html` → `make_buttercup.py` |
| Shtickercat profil | [`stickercat/`](stickercat/) | StickerApp-maskotens grafiska profil, alla katter (PNG/SVG) och ChatGPT-promptar. **Olänkad**, noindex |
| Bågväxthus 4 × 10 m | [`vaxthus/`](vaxthus/) | Bågväxthus med byggsteg, gavelsektion och inköpslista |
| Stentvättställ | [`tvattstall/`](tvattstall/) | Parametrisk three.js-modell av marmor-/travertinvaskar med kitkat-kakel |
| Hönshus i 3D | [`honshus/`](honshus/) | Parametrisk three.js-modell av ett hönshus med kompostgrop |
| Yamay utekök | [`utekok/`](utekok/) | Parametrisk köksö: bockad cortenstomme, ek TP1 i liv med 6 mm rostfri topp, rostfria luckor, wok i mitten, kapplista. Källa: ~/code/yamay_utekok (`make_buttercup.py`) |
| Foderautomat | [`foderautomat/`](foderautomat/) | Blommeröd foderautomat 200 L med skruvmatning (Hugos Claude-export), dosering + inköpslista. Källa: ~/code/foderautomat (`make_buttercup.py`) |
| Bahn fakkin mi | [`banhmi/`](banhmi/) | Lechon & jeow bánh mì efter @raymondveracruz (reel okt 2026). Temperaturer från bildtexten, alla mängder uppskattade. Illustrationer: `src/gen_batch.py` (OpenAI Images API) → `src/to_webp.py`; sidan byggs med `src/build.py` |
| Thai red curry chicken noodles | [`redcurrynoodles/`](redcurrynoodles/) | Hugos eget recept: friterad lök + vitlökschips, Mae Ploy stekt fram i oljan, karamellkyckling med Golden Mountain, äggnudlar. Röda mängder = Hugos, gula streckade = egna uppskattningar (olja, nudlar, örter, temp/tider, portioner). Illustrationer: `src/gen_gemini.py` (OpenAI-krediten slut) → `src/to_webp.py`; återanvänder lök/olja/socker/salt/fisksås/Golden Mountain/vårlök/koriander/sweet chili från andra sidor; sidan byggs med `src/build.py` |
| Moo fakkin tai nam | [`mootainam/`](mootainam/) | ซี่โครงหมูใต้น้ำ, revben under en isbunke, inspirerad av Derek Luccis (@makebistro) reel. Inga mängder i källan: allt är egna uppskattningar, avstämda mot Andy Ricker och thailändska recept. Illustrationer: `src/gen_batch.py` (+ `src/gen_gemini.py` för herbs/serve när OpenAI-krediten tog slut) → `src/to_webp.py`; sidan byggs med `src/build.py` |
| Shrimp fakkin cocktail | [`raksocktail/`](raksocktail/) | Räkcocktail efter America's Test Kitchen / Cook's Illustrated (Steve Dunn): kallstart-poschering + fyra såser. Mängder från ATK, omräknade till metriskt; egna tillägg märkta Tips. Illustrationer: `src/gen_batch.py` → `src/to_webp.py`; sidan byggs med `src/build.py` |
| Gai fakkin krajok | [`gaikrajok/`](gaikrajok/) | Gai krajok (glaskyckling) efter @chefping_surakit (reel dec 2026). Mängder från texten i videon; kyckling, friteringsolja/temp och söt chilisås uppskattade. Illustrationer: `src/gen_batch.py` → `src/to_webp.py`; sidan byggs med `src/build.py` |
| Saep fakkin nuea | [`saephaeng/`](saephaeng/) | Saep haeng nuea efter @kinkaokan (mängder från bildtexten; chili/örter uppskattade). Illustrationer: `src/gen_batch.py` (OpenAI Images API) → `src/to_webp.py` |
| Pla fakkin nuea | [`planuea/`](planuea/) | Pla nuea yang efter @siya_kebsap (reel jul 2026, bara musik – alla mängder uppskattade). Illustrationer: `src/gen_batch.py` → `src/to_webp.py` |
| Svinjakten på Blommeröd | [`svinjakt/`](svinjakt/) | Olistat mobilspel: Carl, Hugo, Peter, Jocke och Borka mot vildsvin/megagris. noindex. Riktiga foton används inte i repo, bara stylade sprites. |
| Pad fakkin prik | [`padnamprikpao/`](padnamprikpao/) | Pad nam prik pao efter @mathias_ingenohl (reel okt 2026). Gula streckade lappar = uppskattade mängder. Illustrationer: `src/gen_batch.py` → `src/to_webp.py` |
| Yamay Tizón, vedspis | [`tizon/`](tizon/) | Kort på startsidan. Sprängskiss ur Fusion (mesh.json från ~/code/yamay_tizon), varmvalsad gunmetal |

## Lägga till ett projekt
1. Skapa en ny mapp, t.ex. `mitt-projekt/`, med en `index.html`.
2. Lägg till ett `<li><a class="proj">`-kort under `#projekt` i rotens `index.html`, en `thumb.jpg` och en rad i tabellen ovan.

## Publicering
Repot är tänkt att kopplas till Vercel. Roten blir startsidan och varje mapp blir en egen sökväg, t.ex. `/honshus/`.
