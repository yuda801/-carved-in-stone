# Carved in Stone · חקוק באבן — press kit

**One-liner:** 3,200 years of Jewish history in the Land of Israel, told through 22 objects and documents you can see today, with a full free course.

**Description:** Free app: 3,200 years of Jewish history in the Land of Israel in 22 stops, 1208 BCE to today, with sources, debates and perspectives, and a course of 49 short lessons with quizzes and a final exam.

**Address:** https://history.loafr.app/ (not listed yet) · **Shelf:** Learn (Loafr Learn app) · **Languages:** 15 languages: English, Arabic, Russian, Spanish, Portuguese, German, French, Turkish, Indonesian, Japanese, Korean, Simplified Chinese, Italian, Dutch, Hebrew (source titles stay in their original language)

## What it teaches
- Jewish history in the Land of Israel from the Merneptah Stele (c. 1208 BCE) to today, in 22 stops on a timeline
- How historians use evidence: each stop has an object, its inscription in the script of its period, and a short list of sources
- Where scholars disagree (for example the extent of David's kingdom, who wrote the Dead Sea Scrolls, why the 1948 refugees left), the disagreement is shown instead of one version
- The modern period (Zionism, the Mandate, 1948, and the state from 1948 to 2025): facts and dates first, then the main Israeli/Jewish and Arab/Palestinian perspectives, without advocacy
- The course: 10 units, 49 lessons of a few minutes each, a quiz per unit, a free final exam (20 questions, pass mark 16), a glossary and search
- "Questions and evidence": eight common questions, each with what the evidence shows and what it does not
- The Holocaust is mentioned with a content note and links to Yad Vashem and USHMM; no distressing images or testimony

## Free
- All the learning: the tour, every lesson, every quiz and the final exam. No locked lessons, no ads, and no sign-in needed for any of it
- Progress (stops visited, last stop, course lessons and scores) and language are kept in the browser (localStorage); nothing is sent anywhere unless the learner chooses "Save your progress" and signs in with the Loafr Account, which keeps only that progress with the account (deleted with the account)
- On the server: only the saved progress above, under the Loafr Account id (no name or email), deleted with the account or after 12 months without use
- Visit counts by Cloudflare Web Analytics (no cookies); no comments; fonts are self-hosted
- No sound or music

## Plus / Paid
- One extra: a certificate of completion with the learner's name, to print or save as a PDF after passing the free final exam. It comes with Loafr Plus and needs a Loafr Account

## Files
- `tile-1920x1080.png` artifacts collage, no interface
- `screenshot-1.png` … `screenshot-5.png` 1920×1080 (the tour's opening, a stop in Hebrew, the course units, a lesson, a unit quiz), all free content. Remake them about every two weeks with `node .github/site-checks/press.mjs`. Last refresh: 25 December 2026
- `icon-1024.png`, `link-1200x630.png` (also served as the site's `og.jpg`)
- No trailer (the owner asked for images and icons only)

## Image credits
All photos in the app, the tile and the link image are from Wikimedia Commons, used under the licence shown. They were resized and converted to WebP, and some were cropped. The same credits appear on each photo in the app and in its "Image credits" list. The table lists the tour's photos; the course's 26 further photos are credited under each lesson's photo and listed in `.github/site-checks/lesson-photos.mjs`.

| Stop | File on Commons | Author | Licence |
|---|---|---|---|
| 1. Merneptah Stele | [Merneptah Steli (cropped).jpg](https://commons.wikimedia.org/wiki/File%3AMerneptah_Steli_%28cropped%29.jpg) | 𐰇𐱅𐰚𐰤 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 2. Tel Dan Stele | [JRSLM 300116 Tel Dan Stele 01.jpg](https://commons.wikimedia.org/wiki/File%3AJRSLM_300116_Tel_Dan_Stele_01.jpg) | Oren Rozen | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 3. Royal seal impression | [טביעת חותם המלך חזקיהו.jpg](https://commons.wikimedia.org/wiki/File%3A%D7%98%D7%91%D7%99%D7%A2%D7%AA_%D7%97%D7%95%D7%AA%D7%9D_%D7%94%D7%9E%D7%9C%D7%9A_%D7%97%D7%96%D7%A7%D7%99%D7%94%D7%95.jpg) | Tamir Zegman | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 4. Ketef Hinnom amulet | [Ketef Hinnom KH2 Scroll (cropped).jpg](https://commons.wikimedia.org/wiki/File%3AKetef_Hinnom_KH2_Scroll_%28cropped%29.jpg) | Ketef Hinnom Silver Scrolls (scan) | Public domain |
| 5. Yehud silver coin | [YHD coins.jpg](https://commons.wikimedia.org/wiki/File%3AYHD_coins.jpg) | Sepher Yerushalayim, vol. I (1956) | Public domain |
| 6. Coin of Alexander Jannaeus | [Alexander Jannaeus coin.JPG](https://commons.wikimedia.org/wiki/File%3AAlexander_Jannaeus_coin.JPG) | Atzmonit | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 7. Trumpeting Place inscription | [To the Trumpeting Place closeup.jpg](https://commons.wikimedia.org/wiki/File%3ATo_the_Trumpeting_Place_closeup.jpg) | Lunarcalandar | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 8. Judaea Capta coin | [Vespasian. Judaea Capta commemorative (CNG 303440).jpg](https://commons.wikimedia.org/wiki/File%3AVespasian._Judaea_Capta_commemorative_(CNG_303440).jpg) | Classical Numismatic Group (CNG) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 9. Revolt coin | [Barkokhba-silver-tetradrachm.jpg](https://commons.wikimedia.org/wiki/File%3ABarkokhba-silver-tetradrachm.jpg) | Classical Numismatic Group (CNG) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 10. Beit She'arim inscription | [Catacomb no. 14 - Beit Shearim.jpg](https://commons.wikimedia.org/wiki/File%3ACatacomb_no._14_-_Beit_Shearim.jpg) | Davidbena | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 11. Jericho synagogue mosaic | [Jericho-2-050-shalom-al-israel-synagogue.jpg](https://commons.wikimedia.org/wiki/File%3AJericho-2-050-shalom-al-israel-synagogue.jpg) | Bukvoed | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 12. Aleppo Codex | [Aleppo Codex (Deut).jpg](https://commons.wikimedia.org/wiki/File%3AAleppo_Codex_(Deut).jpg) | Shlomo ben Buya'a and Aaron ben Asher | Public domain |
| 13. Nahmanides' letter | [Visit Ramban Synagogue 2011 03.JPG](https://commons.wikimedia.org/wiki/File%3AVisit_Ramban_Synagogue_2011_03.JPG) | Daniel Ventura | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 14. Abuhav Synagogue, Safed | [Safed-Abuhav-Synagoge-02-aussen-2010-gje.jpg](https://commons.wikimedia.org/wiki/File%3ASafed-Abuhav-Synagoge-02-aussen-2010-gje.jpg) | Gerd Eichmann | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 15. Hurva Synagogue | [Old Jerusalem Hurva Synagogue 2009.jpg](https://commons.wikimedia.org/wiki/File%3AOld_Jerusalem_Hurva_Synagogue_2009.jpg) | Djampa | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 16. Herzl in Basel | [Herzl on a balcony 1901.jpg](https://commons.wikimedia.org/wiki/File%3AHerzl_on_a_balcony_1901.jpg) | Ephraim Moses Lilien | Public domain |
| 17. Balfour Declaration | [Balfour declaration unmarked.jpg](https://commons.wikimedia.org/wiki/File%3ABalfour_declaration_unmarked.jpg) | Arthur James Balfour, UK Foreign Office | Public domain |
| 18. Declaration of Independence | [Declaration of State of Israel 1948.jpg](https://commons.wikimedia.org/wiki/File%3ADeclaration_of_State_of_Israel_1948.jpg) | Rudi Weissenstein | Public domain |
| 19. Beit Lid transit camp, 1950 | [Beit Lid Maabara 1950.jpg](https://commons.wikimedia.org/wiki/File%3ABeit_Lid_Maabara_1950.jpg) | Seymour Katcoff | Public domain |
| 20. Paratroopers at the Western Wall, 1967 | [צנחנים בכותל המערבי.jpg](https://commons.wikimedia.org/wiki/File%3Aצנחנים_בכותל_המערבי.jpg) | David Rubinger | Public domain |
| 21. Egypt–Israel peace treaty signing, 1979 | [Sadat Carter Begin handshake - USNWR.jpg](https://commons.wikimedia.org/wiki/File%3ASadat_Carter_Begin_handshake_-_USNWR.jpg) | Warren K. Leffler | Public domain |
| 22. Rabin and Arafat at the White House, 1993 | [Bill Clinton, Yitzhak Rabin, Yasser Arafat at the White House 1993-09-13.jpg](https://commons.wikimedia.org/wiki/File%3ABill_Clinton%2C_Yitzhak_Rabin%2C_Yasser_Arafat_at_the_White_House_1993-09-13.jpg) | Vince Musi / The White House | Public domain |

Fonts: Frank Ruhl Libre, Heebo, Noto Sans Phoenician, IBM Plex Mono (SIL Open Font License), self-hosted in `fonts/`. The icon is original (Hebrew letter alef on a stele shape).
