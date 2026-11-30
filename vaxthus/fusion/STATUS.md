# Växthus Fusion – status (läs först)
Plan: PLAN.md (godkänd av vickesluring 2026-11-03, "börja där"). Körning: `./run.sh skript.py [--ro]` (_n.py + _v.py + skript), alltid via fusion_status.sh-kön.
Projekt `vaxthus`, master "Växthus - parametrar". Gammal DirectDesign-modell i gammal/ (bara facit).

## 2026-11-30 PLM kort #799 (val a på #273): v26-bågen omräknad – väntar på Vickes val
- berakning/svep_v26.py → svep_v26.json + diagram_v26.png, avsnitt sist i BERAKNING.md. V26 mellanbåge vind 20 m/s 2,21 (snö osymm 4,12) – håller inte. Tätare klossar/större djup räcker inte.
- a) 2×12-fläns, samma kloss (djup 93): vind 0,90 / snö 0,99, ≈ +3 500 kr. b) 3×12 (djup 117): 0,52 / 0,54, ≈ +7 000 kr. Efter val: ändra Lameller i Fusion, kör om listor_v26.py, rita om ritning_bage.pdf, anvisningen.

## BESLUT 2026-11-22 (Vicke, PLM kort #277): b) märk gamla som ersatta nu, nya listor efter A
- Ersatta (historik, handla inte efter): INKOPSLISTA.md, SKRUVLISTA.md, MONTERINGSANALYS.md och dubblettkopian av MONTERINGSANVISNING.pdf – banner i källfilerna + prefix "ERSATT – historik" i PLM (gjort under #271, kontrollerat 22/11).
- INKOPSLISTA_v26.md och SKRUVLISTA_v26.md är märkta PRELIMINÄR: gäller v26-bågen tills A-fyndet #273 (Räknaren räknar om 1×12) är avgjort.
- Efter A (#273): kör om `fusion/listor_v26.py` mot den nya modellen, rita om berakning/ritning_bage.pdf (blad 1–3), uppdatera anvisningens inköpstabell och rätta komponentbeskrivningarna i Fusion (→ PLM via `plm_cli dr_version vaxthus --samma`):
  - YM-10739 VH-HALVBAGE "15 mm plywood + klossar 70x70" → 12 mm, kloss 45×95
  - YM-10741 VH-NOCK-SIDO "Nockregel 45x120" → nockbalk 45×70
  - YM-10744 VH-GAVEL "nockstolpe 45x120" → kontrollera mot modellen
  - YM-10747 Dörrbeslag "T-gångjärn 300, D-handtag" → kontrollera mot köpdelarna
  - YM-10767 VH-NOCKLASK-HAN "Nocklask 15 mm", "hanbjälke 45x120" → 12 mm, kontrollera hanbjälken
  - YM-10737, YM-10738, YM-10748 heter bara ett datum → ge riktiga namn
- Artikeltexterna ändras inte nu: de kommer ur Fusion och skulle bli inaktuella igen om bågen ändras.

## BESLUT 2026-11-22 (Vicke, PLM kort #567): a) kör svänghjulsvagnen nativt, lyfthjul 2/8 kvar
- Nativt efter utkast v2 (#570). 10 detaljfiler 'Växthus - Svänghjulsvagn <del>' + delmontage 'Växthus - Svänghjulsvagn fäste' / 'Växthus - Svänghjulsvagn', 4+4 i 'Växthus - hjulsystem' (nere-läget). Skript ~/code/konstruktion/vaxthus_svanghjul/fusion/sv10–sv14. Detaljer i KONCEPT.md där. Växthus orört.

## BESLUT 2026-11-19 (Hugo, PLM kort #567): b) 4 löstagbara svänghjulsvagnar, bara mittaxeln (båge 5) fast
- Öppnar BESLUT 2026-11-13 "bara rakt" igen: huset ska kunna styras/vändas runt mitten. Lyfthjulen vid båge 2/8 hänger fritt när vagnarna används.
- UTKAST klart: "Växthus - svänghjulsvagn utkast" v1 (egen fil, Växthus/hjulsystem bara länkade, orörda). Allt i ~/code/konstruktion/vaxthus_svanghjul/ (KONCEPT.md, geo_b.py, fusion/sv1_utkast.py, sv3_bilder.py, b_fusion_utkast.png).
- ⚠️ Placering: långsyllens utsida 400 in från hörnen (y 400/9600), inte gavelsyllen – V-dragstången korsar vagnen där.
- Kvar efter OK: nativa detaljer + köpdel + delmontage ×4 i hjulsystemet + DR-export; motplåt mot syllen (tryck tvärs fibrerna).

## BESLUT 2026-11-16 (Vicke, PLM kort #269): a) markskruvar på varje plats, lösbara fästen
- 22 markskruvar Ø76×800 med topplatta 150×150, SAMMA lägen på varje plats: 18 vid bågfötterna (x = ±(HalvBredd − SyllB/2 − 15) = ±1925 plattcentrum; gavelbågarnas y 205 in från gavelsyllens mitt för att gå fritt från hörnvinkeln), 4 under gavelsyllen vid x ±1180 (fritt från tröskelns spikplåt x ≤ 1100). Lista: `../forankring/ankare.json`.
- Plattan: 60 under syllen, 90 innanför, 20–60 över mark. Fäste: vinkel 90×90×65 vfz på syllens INSIDA (8 ankarskruv 5×40, sitter kvar), M12×40 8.8 genom vinkel + platta, låsmutter UNDER plattan = det enda som lossas. Vid lyfthjulen (båge 2/5/8) ligger vinkeln mellan M12-huvudena (y0−95/y0+120): 50 mm luft.
- Hjulen går på syllens utsida → plattorna ligger aldrig i hjulspåret. Lyft 110 = 110 fritt över plattorna; ny plats max ca 80 över gamla nivån. Flytt: markskruvar ner på nya platsen först → lossa 22 muttrar → lyft → rulla → sänk → bulta (borra Ø13 i plattan om hålet inte träffar). Tolerans ca ±40 längs, ±25 tvärs.
- Dörrstolparna står på gavelsyllen (som modellen), inte på egen markskruv. Anvisningen (steg 3, 7, nytt steg 9 Flytt) och inköpslistan uppdaterade. Bärförmåga ej beräknad (beslut #268); lyft ca 3 kN/fot enligt äldre BERAKNING.md = överslag.
- Defaultval: markskruvarna skruvas upp och flyttas med (en sats) – en ny sats per plats går också (2 600 kr).
- Kvar: lägga in markskruv + vinkel + M12 i Fusion (Växthus-filen / hjulsystemet) – inte gjort, skiss `../forankring/forankring.png`.

## BESLUT 2026-11-16 (Vicke, PLM kort #268): c) ingen hållfasthetsberäkning – bygg bågen som ritad i v26
- Gäller bågen i modell v26: fläns 1×12×95, kloss 45, djup 69, 9 bågar c/c 1250. Ingen ändring av modell, bågmall eller anvisning.
- Räknaren körs inte. Ingen snölast och ingen vindkontroll för v26 (samma linje som 2026-11-04: "ingen snölast; vind bara på begäran").
- Känd risk, accepterad av Vicke: tidigare räknade, kraftigare varianter underkändes (1×15 c/c 1250: 1,4–3,2; snö ~7x i första versionen). Plats Blommeröd: sk 1,5 kN/m², vb 27 m/s.
- Anvisningens rad "Ingen ny hållfasthetsberäkning för den här bågen" står kvar och är nu ett medvetet beslut. Fable-fyndet A (kort #268) är stängt med det här beslutet.

## BESLUT 2026-11-13 (Vicke, portalen, msg 1570768758274789377): klaffanslag A1 = a) klack 14×8 på spakens överkant (laserskuren)
- Bekräftar defaultvalet i H16-blocket nedan; stoppinne (b) utgår. Ingen ändring av kedjan h16_kedja.sh (kö plats 3) – klacken är redan med.

## BESLUT 2026-11-13 (Vicke, portalen, msg 1570762723493675121, fråga 3eee918a): A1–A3 a – alla tre i nästa Fusion-runda efter frigången
- A2 (VAX-2): SpakT 8 → 12. Vridspänning ≈ 70–90 MPa (hjulets mitt 100 mm från spakmitt) mot ca 205.
- A3 (VAX-3): ny detalj "Växthus - Lyfthjul kindplåt" (VH-LH-KIND, 6 mm, KindB 50, runda ändar, hål Ø17 pivå + Ø13 klaffaxel) på KindX = SpakX + SpakT + 0,5 + Bricka → spak och klaff i gaffel. Pivå: ISO 4014 M16x60 (delgängad, löser även VAX-6) + lagerhylsa rör Ø25x4 L12,5 i spakhål Ø26 (SpakPivaD) + 3 brickor 16. Klaffaxel: ISO 4014 M12x55 + rör Ø16x1,5 L18,5 mellan plåtarna, klaffhål Ø17 (KlaffHalD), bricka 16 + distansring Ø30-17x9. HjulSpel 28 → 44 (hjulet fritt från bultändarna), distanshylsa Ø30-21x44, hjulaxel M20x190.
- A1 (VAX-1), Defaultval: anslaget blir en KLACK (tand 14×8 mm, KlackS/KlackSpel 1/KlackH 8/KlackL 14) på spakens överkant framför klaffänden, inte ett hack. Skäl: ett 6 mm hack kräver att klaffen (L≈160) svänger ned genom ett ~80 mm långt urtag in i pivån, eller att spaken trampas ~5 mm förbi låsläget vid klaffen = ~50 mm vid pedalen → pedalen i marken (skiss hjul/a1a3_losning.png). Klaffen fälls ned bakifrån och stannar mot klacken. Alternativ (b) stoppinne vid klaffaxeln ställd som fråga i portalen; byts före körningen om Vicke väljer b.
- Fästet oförändrat. Utförs i h05 (7 nya köpdelar) → h16a_detaljer.py → h16b_delmontage.py → h14 → DR-export. Kedja h16_kedja.sh, köad plats 5 efter H15 (kräver H15 klar). A4 (brickor i syllen) ingår inte.

## BESLUT 2026-11-13 (Vicke, via portalen, fråga 821ddbf7): hjulsystemet dras bara rakt på längden – ingen sväng
- Följd för modellen: ingen ändring. Fasta lyfthjul (inga svänghjul/styraxel), V-dragstången i framgaveln behålls.
- Dimensionerande last på spak/fäste blir bara axiell rullning + ojämn mark; sidokraft från sväng utgår (minskar VAX-2/VAX-10, löser dem inte – vridningen från 82 mm hjulexcentricitet finns kvar).
- VAX-7 (dragstången knäcks vid tryck) kvarstår för backning/inbromsning: driftregel = bara dra framåt, aldrig skjuta/backa med stången; stannar av rullmotståndet (0,7–1,5 kN) vid gångfart.
- Flytt = rak sträcka; ny plats ska ligga i linje med gamla (eller huset vänds med domkraft/rullar, inte med hjulsystemet).


## BESLUT 2026-11-13 (Vicke, portalen, msg 1570759202782060624): frigång 110 mm med a) samma spak 650
- HjulLyft 110, SpakA 120 → 170, PivaZ = HjulD/2 − HjulLyft + SpakA·sin 4,8° (≈104, låsvinkeln −4,8° exakt som nu), SpakL 650 oförändrad. KlaffL härledd (≈154).
- Följd: pedalkraft ×1,42 (≈34–54 kg), pedal start ≈456 mm, väg ≈404 mm. Fästets pivåhål flyttas ner (z 104, fritt över flänsen z 83).
- Utförs i h06 (ANDRA6) → h15a (fäste/spak/klaff) → h07 (delmontage) → h14 (hjulsystem; Växthus orört) → DR-export vaxthus-lyfthjul/-hjulsystem. Kedja h15_kedja.sh.
- A1–A3 (VAX-1..3: klaffanslag, 12 mm spak, kindplåt) ingår INTE – egen fråga till Vicke; görs i nästa runda om ja.

## BESLUT 2026-11-13 (Vicke, portalen): markfrigång b = 100–120 mm (Fable B1 / VAX-5)
- Mål: HjulLyft 60 → 110 mm (mitt i intervallet). Klaffspärrens övervipp −4,8° behålls.
- Följd (beräknad, hjul/frigang_skiss.py → hjul/frigang_110.png): lyft = SpakA·(sin start + 0,083) → SpakA 120 → 170, PivaZ 150 → 104, startvinkel 24,6° → 34,3°, KlaffL växer (härledd). Dubbel lyfthöjd = dubbelt arbete: a) samma spak 650 → pedalkraft ×1,42 (≈34–54 kg), start 456 mm, väg 404 mm (★ rek); b) spak ~910 → kraft som nu, start 603 mm, väg 573 mm. Väntar på a/b innan Fusion (fysiskt val). Görs i samma Fusion-runda som A1–A3 (VAX-1..3) om de godkänns – samma tre detaljer + delmontage.
- OBS ombygge: h06/h07 läser parametrar ur toppen "Växthus" (las_param), men h14 tog bort dem → ny parameterkälla krävs (detaljfilernas egna userParameters) innan h06/h07 kan köras om.

## Logg
- 2026-11-03 Steg 1 v01_master.py skrivet, KÖAD (Fusion upptagen av Josper-tråden).
- 2026-11-03 Steg 1 KLAR: master sparad, 53 parametrar, värden stämmer med handräkning (BagR 3856,1, BagLangd 4095, 6 bågar). Steg 2 v02_halvbage.py KÖAD.
- 2026-11-03 Steg 2 KLAR (försök 3): Växthus - halvbåge, 15 kroppar, 30 tidslinjesteg, 0 fel, alla 10 skisser låsta, 0 krockar, remsor 2073/2091 (ytter) 1632/2394 (inner). Steg 2b v02b_flextest.py KÖAD (Bredd 4800, Nockhöjd 4000, Spetsighet 300 -> återställ). Sedan steg 3 (Båge-delmontage + Syllram).
- 2026-11-03 Steg 2b: flextest UNDERKÄNT – Derive-länken följer inte mastern via API (se v02c/v02d/v02e-loggar). Väntar på beslut från vickesluring: A) ett dokument med parametrar + interna komponenter (rekommenderat) eller B) felsöka Derive vidare. Testfil 'Växthus - derivtest' ska raderas.
- 2026-11-03 vickesluring valde A (ett dokument). v03_topp.py: raderar flerfilsförsöket, bygger 'Växthus' med parametrar + Båge-delmontage mönstrat + flextest. KÖAD.
- 2026-11-03 Steg 3 KLAR (struktur A, försök 9): dokumentet 'Växthus' sparat i projekt vaxthus. 52 parametrar i dokumentet; Båge (Halvbåge + vriden kopia) mönstrad AntalBagar × BagCC. All halvbågsgeometri i EN skiss 'Bågform' (inga projektioner). Klossmönster = cirkulärt kring axel C0 -> konstruktionspunkt (fast +y). Flextest (4800/4000/300/12 m/1000): 13 bågar, 0 fel, 0 krockar, alla skisser låsta; återställt = identiskt med före.
  Känt: vid större hus blir remsorna > SkivaL (flex: 2724/3023) – skarvantalet är fast (1 per remsa). Gamla flerfilsfiler raderade.
- NÄSTA: steg 4 = Syllram + Nock och sidoreglar (komponenter i toppen, längder = Langd-uttryck).
- 2026-11-03 Beslut (vickesluring): täckning = växthusfilm + wiggle wire (låsprofil + fjädertråd). Research: Norhage 200 µm UV/antidropp (Patilux/Lirsa, 7,5/9,2/10/10,5/11,4 m bredd; 10,5 m = 374 kr/m inkl moms 2026-11-03), VEVOR 50×2 m alu-profil 32×13×1,5 + PE-belagd tråd 164,90 € (vevor.de). Norhage 'klämprofil enkel' (7036, 157 kr/m) är clips, INTE wiggle wire. Mått: ytterbåge hel 8,40 m, gavelyta 10,0 m²/st, profil ~55 lpm. Läggs in i steg 7 (komponent Låsprofil + film viks in i profilen).
- 2026-11-03 Victor: bågavstånd 1250, plywood = mest prisvärd (K20/70 15x2500x900 Byggmax 459 kr -> SkivaL 2500), börja med fästelement/spikplåtar. v04_syll_nock.py KÖAD.
- 2026-11-03 Victor OK på beslagsförslaget. v05_beslag.py (vinklar bågfot + nock mönstrade, syllbeslag) KÖAD efter v04; avbryter själv om v04 inte sparats. Öppet: gavelbågarnas yttre bågfot (långsyllen slutar 25 mm utanför bågen).
- 2026-11-03 Victor: kör a -> SyllUtstick 120 (långsyll förbi gavlarna), hörnvinkel utsida i st f spikplåt. kedja_45.sh (v04 + v05) KÖAD.
- 2026-11-03 Steg 4 + 6a KLARA (kedja_45): Växthus sparad. 9 bågar c/c 1250, Syllram (utstick 120), Nockregel, Sidoreglar, Vinklar bågfot 32, Vinklar nock 32, Syllbeslag 8 (4 hörn × insida/utsida). 350 kroppar, 0 fel, 0 krockar, alla skisser låsta. Flex (13 bågar): 0 fel/krock, beslag följer (48/48/8); återställt identiskt.
  Känt: speglade kroppar har fel namn (höger/vänster, fram/bak byter) – kosmetiskt, fixas. Nästa: steg 5 gavlar + dörrar (dörrstolpar på gavelsyllens ändar, överliggare, nockstolpe, gavelstag) + beslag där.
- 2026-11-03 Victor: kör steg 5. v06_gavlar.py (gavlar, dörrar, gavelbeslag, namnrättning) KÖAD. Gavelstag utelämnat: dörrstolparna går upp till bågen.
- 2026-11-03 Victor: kör (dörrbeslag). v06 ändrad: dörrblad i liv med stolparnas utsida. v07_dorrbeslag.py KÖAD efter v06. Stolptopp/nockstolpe: snedskruvad konstruktionsskruv (ej ritad).
- 2026-11-03 Steg 5 + 6c KLARA (398 kroppar, 0 fel/krock, flex OK). FEL hittat: bakre vänstra gavelsyllen saknades sedan steg 4 (spegling). v04 rättad för ombygge; v07b_syllfix.py KÖAD.
- 2026-11-03 Victor: ja, byt till Wiberger-köpdelar (GJ60 A2 100x100 nativt parametrisk, GN425 A2 200, EL2030-100, EL1035-200 + BPG-6 som STEP). v08a_sond.py (läsande import) KÖAD efter syllfix; placering v08b skrivs efter sonden.
- 2026-11-03 Syllfix KLAR: 4 gavelsyllar, 399 kroppar, 0 fel/krock, flex OK, sparad.
- 2026-11-03 Sond klar (GN425: fötter y=0, +y 43, långt längs z; EL2030: fäste y=0 +y, längs x; EL1035: fäste y=0, en del till y -0,8 -> +1 mm). v08b_kopdelar.py KÖAD.
- 2026-11-03 v08b försök 1 FEL: exec av v03 skrev över K (saknade ext). Rättat: kontroll tas från eget namnrum. Försök 2 KÖAD.
- 2026-11-03 v08b försök 2: allt byggt, 0 krock, men STEP-importens tidslinjegrupper Group1-3 har healthState!=0 (tomt meddelande) -> sparade ej. Försök 3: grupperna löses upp.
- 2026-11-03 Steg 6d KLAR (försök 3): Wiberger-köpdelar. 421 kroppar, 0 fel/krock, flex OK (köpdelar ej omplacerade), sparad. Importgrupper (healthState 5) upplösta.
- 2026-11-03 Victor: fortsätt + börja räkna skruv. v09_lasprofil.py (låsprofiler gavelbåge/långsida/gavelsyll/dörrkarm + antal-JSON för skruvlista) KÖAD. Film ej som kropp (räknas).
- 2026-11-03 v09 försök 1: geometri OK (alla skisser låsta), FEL i loggningen (enhetslösa parametrar via evaluateExpression mm). Rättat, försök 2 KÖAD.
- 2026-11-03 v09 försök 2: 4 krockar gavelbågsprofil mot ytterlask. Ändrat: gavelbågens profil på bågens gavelsida (y=-BagB/2), yttre kant, från SyllH+VinkelA. Försök 3 KÖAD.
- 2026-11-03 Steg 7a KLAR (försök 3): Låsprofiler 16 st, 53,0 m (gavelbåge 4x4086 på gavelsidan, långsida 2x10310, dörrstolpe 4x2095, överliggare 2x2126, gavelsyll 4x848). 437 kroppar, 0 fel/krock, flex OK, sparad. skruvlista.py -> SKRUVLISTA.md (ur v09_antal.json).
- 2026-11-03 Victor: belastningsberäkning. berakning/ (FEM stegbåge, EKS/EN1991, Båstad sk1,5 vb27): nuvarande båge underkänd (snö ~7x, vind instabil). Varianter i BERAKNING.md. Väntar beslut.
- 2026-11-03 Hugo: film 4,5 m bred -> en våd per sida (halvbåge ytter 4,20 m nu / 4,31 m vid 230 djup) + plåt i nocken. Låsprofil längs nocken per sida under plåten (ej ritat än).
- 2026-11-03 Victor: filmbredden bestämmer nockhöjd (4,5 m -> ≈3,5 m). Svep klossar: 230 djup 2x15, klossar c/c 200 + hanbjälke = 0,35/1,21/1,35 (Eurocode 50 år), ≈ OK med EN 13031-1. Väntar beslut.
- 2026-11-03 Plats: Blommeröd vid Ringsjön (Höör: sk 1,5, vb 27 – samma som antaget). Plywood: konstruktionsplywood K20/70 (Moelven, Byggmax, 12x2500x1200 429 kr) sågas till remsor; limklass ej verifierad. Victor frågade om kanalplast (svar givet, ej beslut). Victor: behöver inte räkna om.
- 2026-11-03 Victor: skiss alt 1 stålsidoplåtar 3 mm (zon 0,8–3,0 m, 2x220x2232, 11,4 kg/st, 36 st ≈ 410 kg, M10 c/c150 540 st) -> berakning/skiss_sidoplat.png. Ej beräknat.
- 2026-11-03 Victor: bara raka sågsnitt. svep_remsor: 2x12 lameller, bredd 95, djup 200, c/c 1250 -> 0,37/0,71/0,79 vid 30 m/s (Eurocode ≈1,4). v10_bagdim.py (bara parametrar) KÖAD.
- 2026-11-03 Hugo: klossar ~120 långa, ~10 st per halvbåge. Räknat (30 m/s, c/c 1250, raka klossar c/c ~410): 2x12/200 → 1,23 (UNDERKÄND), 2x12/250 → 1,19, 3x12/200 → 0,64 OK, 3x12/250 → 0,58. Förslag: 3x12 lameller, djup 200, 10 klossar. Fackverkssvep avbrutet (diagonaler: flänsknäckning, krångliga förband).
- 2026-11-03 Victor: vind 20 m/s, bågdjup ~100. Svep klart (svep_20ms).
- 2026-11-03 Victor: B. 3x12 lameller, bredd 95, KlossH 2xLamellT (djup 96), KlossCCmax 450 (11 klossar/halva), sidoregel 22x95. Beräknat 20 m/s: 0,75/0,66/0,67. v10b_bagB.py KÖAD.
- 2026-11-03 Steg 10b KLAR: 473 kroppar, 0 fel/krock, flex OK (667, 13 bågar), återställt identiskt. Fläns ritas som en kropp 36 mm (lameller ej separata).
- 2026-11-03 Victor: rita klart allt (sover). Hanbjälke ej (20 m/s utan: 0,87). v11_nock.py (nockprofil + nockplåt + antal + STEP) KÖAD.
- 2026-11-03 v11 försök 1 FEL: combine av speglad nockplåt (invalid argument). Rättat: båda halvorna i samma skiss, ett extrude. Försök 2 KÖAD.
- 2026-11-03 Steg 11 KLAR (försök 2): nockprofil + nockplåt 300×0,6. 475 kroppar, 0 fel/krock, flex OK (669), återställt identiskt, sparad. STEP: fusion/export/Vaxthus.step (2,3 MB). v11c_lista.py (läsande kroppsdump) KÖAD.
- 2026-11-03 Listor: skruvlista.py läser v11_antal.json (båge B: presskruv lameller, 5×90 genom klossar, sidoregel 4×50, takskruv nockplåt). inkopslista.py -> INKOPSLISTA.md (plywood 21 skivor 12 mm ≈ 9 000 kr, prissatt summa ≈ 15 200 kr). v11c_lista.py: kroppsdump (open() utan encoding kraschade i Fusion -> utf-8-wrapper).
- Ej ritat (medvetet): hanbjälke (behövs ej vid 20 m/s), nocklask (nocken räknad ledad = vinklar + nockregel), vindkryss (hålband i ändfacken, står i inköpslistan), film (räknas).
- 2026-11-04 Victor: ja (hanbjälke 2,4 m + monteringsförslag). v12_nocklask_han.py (nocklask, nockregel i bitar, vinklar nock bort, hanbjälke HanZ 2400, sidoregel 19) KÖAD.
- 2026-11-04 v12 försök 1: gamla hela nockregeln låg kvar (24 krockar). Rättat: tar bort extrude-feature med lång kropp i x=0. Försök 2.
- 2026-11-04 Steg 12 KLAR (försök 2): nocklask 16 (gavelbågar bara insida), nockregel 8 bitar, vinklar nock borta, hanbjälke 7 st HanZ 2400, sidoregel 19. 473 kroppar, 0 fel/krock, flex OK (667), återställt identiskt, sparad, STEP uppdaterad. Listor väntar på ny kroppsdump (Fusion upptagen av Horno).
- 2026-11-04 Skiss mall hel båge (skiss_mall_hel.py): båda halvorna + nockklots 45 + nocklaskar i ett limpass, hanbjälke bultas i mallen. OBS lameller kan ej gå över nocken (spetsbåge, 57,5° knäck). Skarvförskjutning max 400 med skiva 2500 och 3 lager.
- 2026-11-04 Victor: 1x15 + kloss 45 regel som Norhage. svep_1x15(b): c/c 1250 håller ej (1,4–3,2). Förslag: 15x95, djup 150, kloss 45x95 c/c<=200, 13 bågar c/c 833 -> 0,94. Skiss skiss_1x15.py. Ej i Fusion.
- 2026-11-04 Victor: klossar som Norhage, fläns 100 bred, 15 mm plywood, vår bredd/nock. Ingen snölast; vind bara på begäran. v13_norhage.py (1x15x100, kloss 45 c/c 250, fotkloss 300 ny param FotKlossL, djup 100) KÖAD.
- 2026-11-04 v13 försök 1: fotklossmåttet är vinkel '( KlossL ) / BagR * 1 rad' – matchade inte. Rättat. Försök 2.
- 2026-11-04 Steg 13 KLAR (försök 2): 1x15x100, kloss 45 c/c 232/239 (6 nedre + 8 övre + fot 300 + 2 fack + nock = 18/halvbåge), djup 100. 599 kroppar, 0 fel/krock, flex 875 OK, återställt identiskt, sparad, STEP. Listor/ritning ej uppdaterade.
- 2026-11-04 Victor: remsa 95, kloss 95x45 med Norhage-längd (foto: ca 130 längs bågen, 45 radiellt). v13b_kloss.py (BagB 95, KlossH 45, KlossL/FackKlossL 130, djup 75) KÖAD.
- 2026-11-04 Steg 13b KLAR: remsa 95, kloss 45x95x130, c/c 264/258, 15 klossar/halvbåge, djup 75. 563 kroppar, 0 fel/krock, flex 849 OK, identiskt, sparad, STEP.
- 2026-11-04 Victor: ja -> v14_hanbjalke.py (HanZ = mitt på övre kloss HanKloss=2, ändar snett längs ytterradien HanX/HanXu, NockLaskT = LamellT) KÖAD.
- 2026-11-04 v14 försök 1: pval kraschade på parameter med annan enhet. Rättat (värde direkt). Försök 2.
- 2026-11-04 Steg 14 KLAR (försök 2): HanZ 2433,6 (mitt kloss 10), ändar snett HanX 1230/HanXu 1319, NockLaskT 15. 563 kroppar, 0 fel/krock, flex OK, identiskt, sparad, STEP. Ny ritning_bage.pdf (1x15) + MONTERINGSANVISNING.pdf (1x15); gamla: ritning_bage_B.pdf, montering_B.py.
- 2026-11-04 Victor: ja -> nock som Norhage. v15_nockbalk.py (hel nockbalk 45x70 i glipan NockT=50, nocklask med urtag + NockLaskUnder 60, bitar bort, nockstolpe följer) KÖAD.
- v15 försök 1: nockstolpe (djup NockH 120) krockade med gavelns nocklask. Rättat: stolpens djup = BagB (45x95). Försök 2.
- 2026-11-04 Steg 15 KLAR (försök 2): hel nockbalk 45x70, glipa 50, laskar med urtag, nockstolpe 45x95. 556 kroppar, 0 fel/krock, flex OK, identiskt, sparad, STEP. 15b färg.
- 2026-11-04 Bilder nockbalk_1-3 (Norhage-nock), ritning blad 1/3 nocklask med urtag + punkttabell, anvisning steg 5 + listor (45x70 nockbalk, vinkel 30x30x25 9 st, spikplåt +4).
- 2026-11-04 Victor: plywood 12x2500x1200. v16_ply12.py (LamellT 12) KÖAD.
- 2026-11-04 Steg 16 KLAR: plywood 12 (LamellT 12), djup 69, ri 3822/ro 3891, NockOK 3525,6. 556 kroppar, 0 fel/krock, flex OK, identiskt, sparad, STEP. Ritning + anvisning: 7 skivor remsor + 1 nocklaskar.
- 2026-11-11 Hjul (tråd "börja rita" i #växthushjul): h01_vikt.py (--ro) → h01_kroppar.json; vikt med riktiga densiteter ≈ 600 kg stomme + 20 kg film, dimensionerande 750 kg. Konceptskiss hjul/koncept_v1.png (8 lyfthjul ChickLift-princip vid båge 2/4/6/8, hjul Ø260 på 120 mm spak, pedal 650, lyft 60, klaffspärr, lös dragstång framgavel). Väntar OK innan Fusion (eget dokument "Växthus - lyfthjul", infogas i toppen ×8).
- 2026-11-11 Steg H2 KLAR (h02_lyfthjul.py, Vicke "rita i fusion, ditt förslag"): komponent Lyfthjul, 12 kroppar/st × 8 (båge 2/4/6/8, HjulCC 2500), 43 nya parametrar (HjulLage 0 nere / 1 uppe, SpakVinkel/KlaffL härledda). 0 tidslinjefel, alla skisser låsta, 0 krock nere + uppe (M12 genom syll ×16 räknas som väntat), flex OK, Växthus sparad v19. Bilder bilder/h02_*.png. OBS: körningen i förgrunden dog på 420 s-timeout men Fusion körde klart – kör alltid i bakgrunden. Ej ritat: dragstång, tröskelregel vid dörr.
- 2026-11-11 Steg H3 KLAR (h03_bockad.py, Vicke "utan svets, bara bock, större hjul"): fäste = en bockad 6 mm U/J-profil (fläns mot syll z5–83 under låsprofilen, botten, sidoplåt till z310, glipa 30 för M12-muttrar), spak 8 mm laserskuren med bockad trampflik 90, klaff 8 mm, hjul Ø400×100 på M20, pivå z150 (SpakVinkel 24,6° → −4,8°, lyft 60). 9 kroppar/st × 8, 0 fel/krock nere+uppe, flex OK, sparad. Parametrar FasteDist/SidoYbak/SidoYfram borttagna. Bockradier ej ritade (skarpa hörn).
- 2026-11-11 Steg H4 KLAR (h04_drag.py, Vicke "rita vidare"): komponent "Dragstång och tröskel", allt utan svets: dragöra ×2 bockad 6 mm L (fläns på långsyllens utsida, 2 franska skruvar 10×80 – syllens insida är upptagen av gavelsyll/hörnvinklar så genomgående M12 krockade; flik inåt framför syllens ände med M20-sprint), lös V-dragstång 2× plattstål 80×10 + dragplåt 10 mm med dragöga Ø31 (spets 1,3 m framför gaveln), tröskelregel 120×120 L=DorrBredd + 2 spikplåtar på insidan, fram och bak. 19 kroppar, 0 fel/krock, flex OK, sparad. Kvar: bockradier, ev. dragöron även bak.
- 2026-11-11 Steg H5 KLAR (Vicke "rita klart allt efter vår cad-struktur"; omfattning = hjul + drag, resten av huset kvar i struktur A – frågan om hela huset obesvarad): 
  h05_bib.py: 13 nya köpdelar i yamay-bibliotek (ISO 4017 M16x45/M12x40/M20x45, ISO 4014 M20x170/M12x150, ISO 7040 M12/M16/M20, ISO 7089 12/20, distanshylsa Ø30-21x28, DIN 571 10x80, ny mapp Hjul och länkhjul/Luftgummihjul: Hjul 4.00-8 Ø400x100 nav Ø20).
  h06_detaljer.py: 8 detaljfiler (egna parametrar, husmått frysta): Lyfthjul fäste/spak/klaff, Dragöra höger/vänster, Dragstång, Dragplåt (plåt med bockradie t/2t, avlastning, utvikning OK), Tröskelregel. Ändrat: Bricka 3 (ISO 7089 16), HjulSpel 28 (hylsa), SidoYfram 85 (sidoplåten urtagen fram för hjulaxelns skalle), dragörats flik flyttad upp till z 77–83.
  h07_delmontage.py: delmontage lyfthjul spak (rörlig), delmontage lyfthjul (revolute-leder Pivå spak + Klaffaxel), delmontage dragstång.
  h08_topp.py: interna Lyfthjul/Dragstång och tröskel + 110 parametrar bort (kvar HjulPerSida/HjulY0/HjulCC för placeringen), 8 lyfthjul (vänster = 180° kring z), toppförband M12x150 ×16, DIN 571 ×4, sprint M20 ×2, tröskel ×2, spikplåt ×4. 0 tidslinjefel, 0 krock (20 skruv genom syll avsiktliga), Växthus v23, inga utdaterade referenser (h09_struktur.py).
  OBS: placeringen är statisk (skriptet läser parametrarna) – ändras husets längd/bredd: kör om h08.
- 2026-11-11 Hjul -> Biltema 14-2851 (Vicke): biblioteksfilen v2 (beskrivning/attribut, samma geometri), refs uppdaterade, Växthus v24, DR vaxthus + vaxthus-lyfthjul publicerade. Pris lyftanordning 1 197 kr ex/st.
- 2026-11-11 H12 (Vicke): plan spak (8 mm, runda ändar, fotpinne rör Ø30x5 L70 på M16x110), klaff 6 mm, dragstång 80x8, dragplåt 8 mm, radier fäste R20/R10, dragöra/dragplåt R15. Gamla detaljfiler i mappen arkiv. STEP i hjul/pris/step.
- 2026-11-11 H14 (Vicke): hjulsystemet utbrutet till egen topp "Växthus - hjulsystem" (h14_hjulsystem.py, HJUL_PER_SIDA=3 -> 6 hjul vid båge 2/5/8, c/c 3750, husets origo). Växthus v26 utan hjul/drag. DR: vaxthus-hjulsystem.
- 2026-11-13 H15 (Vicke a: frigång 110, samma spak 650): h06 ANDRA6 (HjulLyft 110, SpakA 170, PivaZ uttryck), h15a_frigang.py (fäste/spak/klaff), h07, h14 (Växthus orört om inget att ta bort), DR-export lyfthjul+hjulsystem. KÖAD plats 6 (h15_kedja.sh, bakgrund; slutar med engångsagent som verifierar och svarar i tråden). run.sh prependar nu _enc.py (utf-8). Fråga A1–A3 i portalen (3eee918a).
- 2026-11-13 H16 (Vicke a: A1–A3): h05 +7 köpdelar, h16a_detaljer.py (spak 12 + klack, klaff hål Ø17, ny kindplåt), h16b_delmontage.py (gaffel, M16x60 + lagerhylsa, M12x55 + rör Ø16, hylsa L44, M20x190), h14, DR-export. KÖAD plats 5 (h16_kedja.sh, kräver H15 klar; engångsagent verifierar och svarar). Fråga klack/stoppinne i portalen (b23276f0). Ej provkört.
- 2026-11-13 H15 KLAR (kedja RC=0, alla steg success): HjulLyft 110, SpakA 170, PivaZ 104,23, SpakVinkel 34,29° (uppe −4,8°), KlaffL 153,73, pedal 456→52 mm (väg 404). Detaljer 1 kropp/1 lump/plana, 0 fel; delmontage 21 occ + leder ok; hjulsystem 208 occ, 0 fel; Växthus orört. DR vaxthus-lyfthjul (exp 13:06) + vaxthus-hjulsystem (exp 13:08), spak/klaff bb ändrade, live __ready ok. VAX-5 åtgärdad. Bilder bilder/h15_lyfthjul.png, h15_iso.png.
- 2026-11-13 H16 försök 1 FÖLL i h16a: klackkontrollen räknade 2 mm överlapp (väntat 1680, verkligt tillskott 14×8×12 = 1344 = rätt geometri). Kontrollen rättad; nya spaken hann inte sparas, gamla spaken ligger i arkiv. Kedjan h16_kedja.sh KÖAD igen.
- 2026-11-13 H16 KLAR (kedja RC=0, alla steg success): SpakT 12, HjulSpel 44, KindX 2120,5 = SpakX + 15,5, klack dV 1344 mm³ (14×8×12), hjulmitt 100 mm från spakmitt. Detaljer spak/klaff/kindplåt 1 kropp/1 lump/plana, 0 fel; delmontage 26 occ + leder ok. Krockkontroll delmontage lyfthjul (nere-läget, --ro via kön): 25 kroppar, 0 krockar. DR vaxthus-lyfthjul (exp 13:39) + vaxthus-hjulsystem (exp 13:40), live __ready ok. VAX-1/2/3/6/10 åtgärdade (ver 1). A4 (brickor i syllen, VAX-4) ej gjord. Bilder bilder/h16_utsida.png, h16_insida.png.
- 2026-11-16 VAX-8 (kort #163): syllskarv analyserad, hjul/syllskarv/ (moment.py, skiss.py, vax8_syllskarv.png). 2×5,4 m tvingar skarven till y 4768–5232 = båge 5 + mitthjul. Förslag a) 3 längder skarv y 3125/6875 + plattstål 8×100×480 insida, 12×M12x150. Väntar val; Fusion ej ändrad.
- 2026-11-16 H17 (PLM kort #159 / VAX-12): beskrivningar rättade i detaljfilerna (spak 12 mm plan + klack, klaff 6, dragstång 80x8, dragplåt 8; h17_desc.py, kontroll h17_koll.py efter omöppning), ny STEP av 8 plåtdelar (h17_step.py → hjul/pris/step_h16/, axelriktade i step_h16_plan/ via rotera_step.py), DR vaxthus-lyfthjul + vaxthus-hjulsystem omexporterade 09:41/09:42 och publicerade. Nya listor hjul/pris/plat.md (Scandcut 4 884,10 kr, alla 8 delar prisade) + kopdelar.md (5 861,85 kr inkl, 6 hjul) ur bygg_listor_h16.py; gamla i hjul/pris/arkiv_2026-11-11/. StålDirect ej omprisad.
- 2026-11-16 H18 (PLM #158 / VAX-11): Växthus - Tröskelregel material Steel → Pine (Fusion Material Library, ~570 kg/m³): 226,08 → 16,42 kg/st, detalj v2. Växthus - hjulsystem v2 (ref uppdaterad, 2 st Pine), DR-export vaxthus-hjulsystem v2 publicerad, VAX-11 åtgärdad v2. Skript h18a/b/c + h18_fusion.sh. OBS: hjulsystemets totalmassa 691,8 kg – hjulens biblioteksdel bör kollas (kan också ha ståldensitet).
- 2026-11-16 H19 (PLM kort #183): texter i delmontage lyfthjul (M16x60+rör Ø25x4, M12x55+rör Ø16x1,5, kindplåt), lyfthjul spak (M20x190, fotpinne) och dragstång (80x8, dragplåt 8) + unika pn i yamay-bibliotek för Rör Ø25x4 L12,5, Rör Ø16x1,5 L18,5, Spikplåt 100x200x1,5 (var tidsstämplar) + "Kopdel:" på spikplåt och ISO 7089 16. h19_set/desc/koll (koll efter omöppning: 7/7 ok), bara hub-egenskaper. DR vaxthus-lyfthjul/-hjulsystem/-drag omexporterade 11:18–11:21 och publicerade. PLM: dr_version --samma (ny flagga) → 5 ändrade, spikplåt typ → köpdel. Bild bilder/h19_texter.png. OBS kor kör kommandot i annan cwd → absoluta sökvägar.
- 2026-11-22 PLM kort #276 (Fable C): bara anvisning/listor (ingen Fusion): ytterlasken under filmen fasas 4 mm + försänkt 4,5×25 + filmtejp UV (1 rulle), PU-lim 2 → 3 kg (≈10 m² × 250 g/m²), vindkryss förtydligat (2 band i kryss per ändfack/långsida, syll → sidoregel, 8 à ca 2,4 m), förankringsvarning i steg 9. montering.py + listor_v26.py omkörda, PLM synkad. Skiss granskning/k276_skiss.png. Kvar: vindkrysset är inte ritat i Fusion (val a/b i kortet).
- 2026-11-22 PLM kort #276 (Vicke a): vindkryss INRITAT. k276_vindkryss.py (kedja k276_kedja.sh): komponent "Vindkryss" (VH-VINDKRYSS), 8 hålband 40x2 i ändfacken (fram/bak × höger/vänster × stigande/fallande), från syllens insida (z SyllH/2) till sidoregelns insida (VkZtopp). Byggs som tunn skiva i bandets plan (snittskiss XZ, båge + sidoregelns läge som v04) ∩ bandet ritat i sidovy (YZ); speglat YZ + Langd/2. Nya param VkB 40, VkT 2, VkInd 200 (150 krockade med hörnvinkeln insida), VkSpel 1, VkZtopp (härledd). 3 skisser låsta (snitt 7 rel/10 mått, sidovyer 5/5). Band ca 2 064 mm. 0 krockar, 0 tidslinjefel; flex större (4800/4000/12 m/c/c 1000) och mindre (3600/3200/7,5 m) OK, återställt identiskt (564 kroppar). Växthus v27, DR vaxthus v27 publicerad. Bilder bilder/k276_*.png. Försök 1 (skiss i snett plan med projicerad linje) gav fel bandlägen efter parameterbyte – arkiverat som k276_vindkryss_v1.py, använd inte. PLM dr_version ej körd (skulle även döpa om YM-10737/38/48, se BESLUT #277).
