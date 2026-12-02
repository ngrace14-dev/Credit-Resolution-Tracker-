# Rep Contacts Update & Git Commit History Findings Report

**Date:** December 1, 2026  
**Repository:** `ngrace14-dev/Credit-Resolution-Tracker-`  
**Target Files Updated:** `email-mapping.json`, `standalone_tool.html`

---

## 1. Executive Summary

By cross-referencing the GitHub commit history for `email-mapping.json` and `standalone_tool.html` against the newly provided Rep Contacts list:
- **3 commits were made today (December 1, 2026)** touching rep emails (`8e30b2d`, `a8168ba`, and `0b2a340`).
- **9 Brand Groups (17 JSON keys)** were modified in today's commits:
  - **5 Brand Groups** (`GLASS HOUSE FARM`, `Not Your Father's`, `Pabst Labs`, `PLUS`, `St. Ides`) had emails updated today to multi-recipient or updated addresses that **do not match** the newly pasted Rep Contacts sheet. Per your instruction, **these 5 brand groups were preserved as-is and NOT overwritten**.
  - **4 Brand Groups** (`Bloom`, `CBX`, `Lavinia`, `Whoa`) were updated today to addresses that **already match** the new Rep Contacts sheet (`Ashley.russian@nabis.com` and `rafe@cannabiotix.com`).
- **55 Existing Brands** (whose emails were *not* changed today) had different rep emails in `email-mapping.json` / `standalone_tool.html` compared to your new Rep Contacts list and have now been **updated to match your new list**.
- **11 Brand / Treez Keys** from your new Rep Contacts list were missing from `email-mapping.json` / `standalone_tool.html` (`All Seasons`, `Farm2Tank`, `Farmer and Felon`, `Flight Bites`, `Grasshoppers`, `Highrise`, `Paper Planes`, `QUICKIES/GRASSHOPPERS`, `Rootimentrees`, `Tribe 710`, `Wavvy`) and have been **added**.

---

## 2. Rep Emails Updated TODAY (Dec 1, 2026) in Git Commit History — Protected / Do Not Change

The following table details every rep email modified in today's GitHub commits (`8e30b2d`, `a8168ba`, `0b2a340`) and compares them to the Rep Contacts list you provided:

### A. Updated Today & DO NOT Match Provided List (Preserved / Not Changed)

| Brand / Key(s) | Commit & Timestamp (UTC) | Previous Email (Before Today) | Email Updated Today (Kept) | Email in Provided List (Ignored) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GLASS HOUSE FARM** / **Glass House Farms** | `a8168ba` (2026-12-01 19:43:29Z) | `ibarragan@glasshousegroup.com` / `ajacoby@glasshousegroup.com` | `ibarragan@glasshousegroup.com, lfernando@glasshousegroup.com` | `ibarragan@glasshousegroup.com` | **PROTECTED (Kept Today's Update)** |
| **Not Your Father's** / **NOT YOUR FATHER'S** | `8e30b2d` (19:29:56Z) & `0b2a340` (21:02:48Z) | `amesh@goldenstatemj.com` | `timo@pabstlabs.com, orders@pabstlabs.com` | `abraham@pabstlabs.com` | **PROTECTED (Kept Today's Update)** |
| **Pabst Labs** / **PABST** / **Pabst** | `8e30b2d` (19:29:56Z) & `0b2a340` (21:02:48Z) | `stephanie@goldenstatemj.com` | `timo@pabstlabs.com, orders@pabstlabs.com` | `abraham@pabstlabs.com` | **PROTECTED (Kept Today's Update)** |
| **PLUS** / **Plus** | `a8168ba` (2026-12-01 19:43:29Z) | `ibarragan@glasshousegroup.com` | `ibarragan@glasshousegroup.com, lfernando@glasshousegroup.com` | `ibarragan@glasshousegroup.com` | **PROTECTED (Kept Today's Update)** |
| **St. Ides** / **ST IDES** / **St Ides** | `8e30b2d` (19:29:56Z) & `0b2a340` (21:02:48Z) | `amesh@goldenstatemj.com` | `timo@pabstlabs.com, orders@pabstlabs.com` | `abraham@pabstlabs.com` | **PROTECTED (Kept Today's Update)** |

### B. Updated Today & Match Provided List

| Brand / Key(s) | Commit & Timestamp (UTC) | Previous Email (Before Today) | Email Updated Today | Email in Provided List | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bloom** / **BLOOM** | `8e30b2d` (2026-12-01 19:29:56Z) | `ashley@thebloombrand.com` | `Ashley.russian@nabis.com` | `ashley.russian@nabis.com` | **Kept (Matches List)** |
| **CBX** | `8e30b2d` (2026-12-01 19:29:56Z) | `michelletin@cannabiotix.com` | `rafe@cannabiotix.com` | `rafe@cannabiotix.com` | **Kept (Matches List)** |
| **Lavinia** (`Lavinia `, `LAVINIA`) | `8e30b2d` (2026-12-01 19:29:56Z) | `ashley@thebloombrand.com` | `Ashley.russian@nabis.com` | `ashley.russian@nabis.com` | **Kept (Matches List)** |
| **Whoa** / **WHOA** | `8e30b2d` (2026-12-01 19:29:56Z) | `ashley@thebloombrand.com` | `Ashley.russian@nabis.com` | `ashley.russian@nabis.com` | **Kept (Matches List)** |

---

## 3. All Changed Emails (Discrepancies Between Previous File & New Rep Contacts List)

The following **55 brands** were **not** modified in today's commits, differed between the previous `email-mapping.json` and your new Rep Contacts list, and have been **updated** to match your new list:

| # | Brand (and TREEZ Name) | New Rep Name | Previous Email in `email-mapping.json` | New Email Applied from Rep List |
| :- | :--- | :--- | :--- | :--- |
| 1 | **3 Bros** (`3 BROS`) | Dave Eckel | `kristina@hyroad.co` | `dave@hyroad.co` |
| 2 | **ABX** | Rosa | `abeardon@cannacraft.com` | `rosa.avitia@norcalcann.com` |
| 3 | **Arcata Fire** (`ARCATA FIRE`) | Ari | `arcata.rep@email.com` | `ari@arcatax.com` |
| 4 | **AXIOM HASH** (`Axiom Hash`) | Sam Noble | `mekhal.axiom710@gmail.com` | `axiomhash@gmail.com` |
| 5 | **Biscotti** (`BISCOTTI`) | Nona | `orders@natura.io` | `nona@natura.io` |
| 6 | **Blem** (`BLEM`) | Tyson | `sam@cali-lotus.com` | `tyson@cali-lotus.com` |
| 7 | **Camino** (`CAMINO`) | Katie Wheatley | `julia.bechtold@kivaconfections.com` | `katie.wheatley@kivaconfections.com` |
| 8 | **Care By Design** (`CARE BY DESIGN`) | Rosa | `abeardon@cannacraft.com` | `rosa.avitia@norcalcann.com` |
| 9 | **Casual** (`CASUAL`) | Jason | `Accounting@cleanlinemanagement.com` | `jp@clmca.com` |
| 10 | **Cizi** (`CIZI`) | Casey Nishikawa | `casey@wolfdistro.com` | `cizi@wolfdistro.com` |
| 11 | **Coastal Sun** (`COASTAL SUN`) | Darren Story | `lorenzo@legacysales.co` | `darren@strong.ag` |
| 12 | **Delighted** (`DELIGHTED`) | Mike Beile | `MIKEB@FLDISTRO.COM` | `mbeile@theheliosco.com` |
| 13 | **Dr. Norm's** (`DR NORM'S`) | Sam C | `riley@punchedibles.com` | `sam@punchedibles.com` |
| 14 | **Drops** (`DROPS`) | Matthew Dunton | `Tierzah.Overbay@dropscandies.com` | `mathew.dunton@dropscandies.com` |
| 15 | **DUNKZ** | Alyssa | `stephanie@goldenstatemj.com` | `alyssa@kalyaextracts.com` |
| 16 | **Dunzo** (`DUNZO`) | Sierra Turner | `stephanie@goldenstatemj.com` | `sturner@growbigtimeinc.com` |
| 17 | **Flavorade** (`FLAVORADE`) | Jason | `Accounting@cleanlinemanagement.com` | `jp@clmca.com` |
| 18 | **Globs** (`GLOBS`) | Brian Bresee | `Dylan@getglobs.com` | `brian@upnorthhumboldt.com` |
| 19 | **Gold Drop** (`GOLD DROP`) | Matt Stone | `virginia@petalfast.com` | `matt.s@smokiez.com` |
| 20 | **Gramlin** (`GRAMLIN`) | Mike Amato | `mamato@statelydistro.com` | `michael.amato@gramlin.com` |
| 21 | **Happy Fruit** (`HAPPY FRUIT`) | Taylor Saralli | `neil.bellavia@petalfast.com` | `taylor.saralli@happyfruit.com` |
| 22 | **Hashtag** (`#HASHTAG`, `#Hashtag`) | Dave Eckel | `kristina@hyroad.co` | `dave@hyroad.co` |
| 23 | **Heirbloom** (`HEIRBLOOM`) | Rafe Smith | `michelletin@cannabiotix.com` | `rafe@cannabiotix.com` |
| 24 | **HIGHATUS** | Rafe Smith | `michelletin@cannabiotix.com` | `rafe@cannabiotix.com` |
| 25 | **Humo** (`HUMO`) | Dave Podesta | `virginia@petalfast.com` | `dave@goheadwaters.com` |
| 26 | **ICED** | Nona | `orders@natura.io` | `nona@natura.io` |
| 27 | **Joost** (`JOOST`) | Sheila | `sheila@theholdingcrew.com` | `shelia@theholdingcrew.com` |
| 28 | **KEEF** (`Keef`) | AJ Hall | `katie.wheatley@kivaconfections.com` | `aj@keefbrands.com` |
| 29 | **Korova** (`KOROVA`) | Dave Eckel | `john@budtechnology.com` | `dave@hyroad.co` |
| 30 | **Lime** (`Lime `, `LIME `) | Jessica Dugan | `giovanti@lvlup.la` | `jessicad@sunderstorm.com` |
| 31 | **Lolo** (`LOLO`) | Rosa Avitia | `lorenzo.goodwin@norcalcann.com` | `rosa.avitia@norcalcann.com` |
| 32 | **LOUD AND CLEAR** | Rosa Avitia | `abeardon@cannacraft.com` | `rosa.avitia@norcalcann.com` |
| 33 | **Martians** (`MARTIANS`) | Justin Armstrong | `jenny.knippschild@traditional.com` | `justin.armstrong@traditional.com` |
| 34 | **Mary's Medicinals** (`MARY'S MEDICINALS`) | Heather ElBacha | `allie.greenstone@bellrockbrands.com` | `helbacha@statehouse.co` |
| 35 | **Micro Greenz** (`MICRO GREENZ`) | Ashley | `virginia@petalfast.com` | `ashley.russian@nabis.com` |
| 36 | **Moon Valley** (`MOON VALLEY`, `MMON VALLEY`) | Dave Eckel | `kristina@hyroad.co` | `dave@hyroad.co` |
| 37 | **NAMELESS GENETICS** (`NAMELESS`, `Nameless`) | Cory Kroeger | `coryk@originalsca.com` | `coryk@namelessgenetics.com` |
| 38 | **PUNCH EDIBLES** (`PUNCH`) | Sam C | `riley@punchedibles.com` | `sam@punchedibles.com` |
| 39 | **Revelry** (`REVELRY`) | Dave Eckel | `dave@revelrysupply.com` | `dave@hyroad.co` |
| 40 | **Rosin Tech** (`Rosin Tech `, `ROSIN TECH`) | Rob Merkelbach | `rob@rosintechlabs.com, michael@rosintelabs.com` | `rob@rosintechlabs.com` |
| 41 | **Sattva** (`Sattva `, `SATTVA`) | Katie Wheatley | `neil.bellavia@petalfast.com` | `katie.wheatley@kivaconfections.com` |
| 42 | **Sauce** (`SAUCE`) | Layla Dulay | `matthew.watt@sauceessentials.com` | `layla@sauceessentials.com` |
| 43 | **Seed Junky** (`SEED JUNKY`) | Katie Wheatley | `wayne@timelessrefinery.com` | `katie.wheatley@kivaconfections.com` |
| 44 | **SELFIES** | Dave Eckel | `kristina@hyroad.co` | `dave@hyroad.co` |
| 45 | **SLUGGERS** (`Sluggers`) | Nona | `orders@natura.io` | `nona@natura.io` |
| 46 | **Smokiez** (`SMOKIEZ`) | Heather ElBacha | `matt.s@smokiez.com` | `helbacha@statehouse.co` |
| 47 | **SUNSET CONNECT** | Matt Laidlaw | `katie.wheatley@kivaconfections.com` | `matt@sunsetconnect.co` |
| 48 | **Tempo** (`TEMPO`) | Sam C | `riley@punchedibles.com` | `sam@punchedibles.com` |
| 49 | **THC Design** (`THC DESIGN`) | Rosa | `kristina@hyroad.co` | `rosa.avitia@norcalcann.com` |
| 50 | **Traditional** (`TRADITIONAL`) | Justin Armstrong | `brendan.gerber@traditional.com` | `justin.armstrong@traditional.com` |
| 51 | **Turn** (`TURN`) | Aaron Andrade | `mwright@turn.me` | `aandrade@turn.me` |
| 52 | **TUTTI** | Nona | `orders@natura.io` | `nona@natura.io` |
| 53 | **VetCBD** (`VETCBD`) | Katie Wheatley | `virginia@petalfast.com` | `katie.wheatley@kivaconfections.com` |
| 54 | **Vuze** (`VUZE`) | Jason | `Accounting@cleanlinemanagement.com` | `jp@clmca.com` |
| 55 | **Wyld** (`WYLD`) | Christiano | `sarahc@nwconfections.com` | `cwatkins@nwconfections.com` |

---

## 4. Newly Added Brands from Rep Contacts List

The following brands from your Rep Contacts list were not previously present in `email-mapping.json` and have been added (including their TREEZ name variations):

| # | Brand | TREEZ Name | Rep Name | Email Added |
| :- | :--- | :--- | :--- | :--- |
| 1 | **All Seasons** | `ALL SEASONS` | Dave Eckel | `dave@hyroad.co` |
| 2 | **Farm2Tank** | `FARM2TANK` | Mike Beile | `mikeb@fldistro.com` |
| 3 | **Farmer and Felon** | `FARMER AND THE FELON` | Rosa | `rosa.avitia@norcalcann.com` |
| 4 | **Flight Bites** | `FLIGHT BITES` | Kelly Usborne Bruce | `kbruce@cannamommy.org` |
| 5 | **Grasshoppers** | `GRASSHOPPERS` | Zach Powers | `z.powers@grasshoppers-brand.com` |
| 6 | **Highrise** | `HIGHRISE` | Marco Mastronardo | `marco.m@himalayavapor.com` |
| 7 | **Paper Planes** | `PAPER PLANES` | Ashley Russian | `ashley.russian@nabis.com` |
| 8 | **QUICKIES/GRASSHOPPERS** | `QUICKIE'S` | Zach Powers | `z.powers@grasshoppers-brand.com` |
| 9 | **Rootimentrees** | `ROOTIMENTREES` | Craig | `craig@highgradedistribution.com` |
| 10 | **Tribe 710** | `TRIBE 710` | Rodney | `isletonindustries@gmail.com` |
| 11 | **Wavvy** | `WAVVY` | Mario | `pianomanmario@gmail.com` |
