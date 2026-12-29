'use strict';
// RELEASE START
const RELEASE = '244e3a5724819a0d7fb3';
const REQUIRED = {
 "achievement-art.js": "sha256-MYRQra9hsIymLjMka3k/1QczqQcMc/tVWr951YyM3O0=",
 "achievements-notice.js": "sha256-lT0mt97HvPalUdIzEuRlaCzDt+x0PgH71kXQBp/DvBQ=",
 "achievements-view.js": "sha256-JIyFOhsDg4lZgvAB6SzKt+AoyypajZlsHwQsfzNFPgY=",
 "acquisition-scribe.js": "sha256-gOS/P0kGt8OmlDNWtU2U/zQi5MONzV6CfSk7cet5vOQ=",
 "annual-recap.js": "sha256-29nf468clEf1bmmJ8mpmPSxa9WE45/uE7jVAOYd4ufA=",
 "annual-view.js": "sha256-5pAFKaXwlSt5+SXh52Pz6CwAfYg1unxJ4FV34PjurLo=",
 "artifacts.js": "sha256-qOPGyoHANygAjvyoDKgJqQA+zcjwcSTAiUhYTmTsuXM=",
 "artisans-period.js": "sha256-XGbbkDOlwCKoLYPa0wlw4WfEiJzOb1BeavwIY1XSbEg=",
 "artisans-worlds.js": "sha256-/kOwI4wixRcBEu94XbLerIuu+SgRd1vDiTv9Tm3dkO0=",
 "ascension-adapter.js": "sha256-lU/XO/gyAw3F2DZ/pXpWs4b1ubxPYnqhfa8bxrkSUnM=",
 "ascension-engine.js": "sha256-TzZVy0LdId2SA1Q8ShniKvWL7dplm1KKii6pUW2ZkcU=",
 "ascension-models.js": "sha256-kAdiugTcb54Vr2ngzOMUOgPHotBVa8ZjVmOeYTfsD00=",
 "ascension-v3.12.0-release.json": "sha256-J7nGT/FQBBPT5jQ3bCqfA1XUgDaOMVqQWx6bNlWfMHs=",
 "binder-app.js": "sha256-NKPiYCj1ObNpv4Rfg5zfkCi2k0b6mAwkQ2dZkU34cFA=",
 "binder-folds.js": "sha256-daWH0IARdaQBnX//CNWi9VcwvdYGy5wI4aGKTLqW4z8=",
 "binder-integrity.js": "sha256-OJvx4nh0vJQbI0EkyNSYkLwjhHqgwYhr8/E+cL7txiM=",
 "binder-navigation.js": "sha256-gnbOA/qxPwyIu/lt9v3eDqMw8oexiaJ5kUeNBeg7Tt8=",
 "binder-storage.js": "sha256-mORSvif62WgrBf5UoNsnMBi2mmWsw/D2SZjBtWQZ1Uo=",
 "binder-styles.css": "sha256-3M4Q5iMZGiefS66J66YTxGv37k3TOp3zHNc1C2tF5ow=",
 "binder-viewport.js": "sha256-dhs84N3pdMNtqIfoWSQmMxQXNqoIkGt4p3r3+6L4V6w=",
 "card-list.js": "sha256-Y+lnDjY4eGueicBRhRy3IF3EidXM8hRTOWx51SGRRI0=",
 "cards.json": "sha256-T1PNoYwrqgwDVLtfmj7L5e0Sq02OEbqHPC8RFhICuUU=",
 "chronicles-activity.js": "sha256-3fiFlGO/J2VcLKTyKTF8Pz650CdbYjeqgu6+rWhHZk8=",
 "chronicles-period.js": "sha256-IkVcYzNsW9ywSg8yZmfvgsCRzbDWQA86Kb9xLKEF5aI=",
 "chronicles.js": "sha256-xMr5tRgxcHGN9rjxVP7ZL5SB6XtiHwFxkjnSKq9xiAg=",
 "class-progression.js": "sha256-fkmTyN8/uO5XhZjXG4Dy3BasewLtz6lmnCM2QmVyc14=",
 "companion-influence.js": "sha256-VAXW6oHWlTVIDyqTRubV0xAZ+RjR2OW5Y2G8F58No3k=",
 "companion-period.js": "sha256-mIWnQ148T8byCURlK0XEAWXsfHv+zjH9ZtvzLU0Yz6I=",
 "companion-route.js": "sha256-LzzPFkz8kl4aGw63SRFqiYk2vGYGSAaoZCSmEmnmI1g=",
 "constellations.js": "sha256-Oy/Ipub0jogVxurGiMFcat4hhs/IUS4KaQ8yfwQvXx8=",
 "exploration-mission.js": "sha256-5jF03mEh0LkZze07biYApYQkMw1cLiNJnVvByUKGXTw=",
 "icon.png": "sha256-jN8mEjlVTNJTsdZ+46CqFL+381yp8oGy3AVFY6XLgqE=",
 "index.html": "sha256-yunIJvJFg/0OgP87uB/HsGmlPAOjqh59Pwue44KoJ50=",
 "journal-capsules.js": "sha256-OnP1Puqnce4RP4YTfrzPdtzxBF07uLE7egBdWwJFxZs=",
 "journal-chronicles.js": "sha256-9X7jKH7dz4q4GJobPOTnOe42vhWAhJ3M9c1zekg8AGQ=",
 "journal-discoveries.js": "sha256-Ox43X/Wc9yg1js3fX1x5UJXGYfCxjkOn1FtWtVaM1Mw=",
 "journal-heritage.js": "sha256-8AgySgm/+U4fjDD2GriBB2rroLamYakoI72ADBkN54U=",
 "journal-time.js": "sha256-b8obUqZbg+7ZwMv6dGtlRm0UZlzzDkkKSDoqULedYjU=",
 "journal-travel.js": "sha256-ObMMVdvuZfedeWFDGTz2Zr4S1ee9w+/Mo0t4LmgZ5Lc=",
 "journal-view.js": "sha256-pfQPbdt0x59faaD1DE13+7XHJsMKrymtRhTyDH1ZWu0=",
 "knowledge-period.js": "sha256-f1sHKAwmIsnZH5FDevNh0xlK2MprVm57PAelOdIvVvU=",
 "knowledge-view.js": "sha256-ZZBJo2hDuowTnyKaQYJmPAJsL107KeGi+p0aNPK1rO0=",
 "manifest.json": "sha256-yemXayNwoKo25hpu+XfVRcyxmNLEN5pugoThuaDQe2o=",
 "mastery-adventure-engine.js": "sha256-Z+91n7+oZINCK9pmXbhtcK8nFHhWXLPnfx7+7rLvMC8=",
 "mastery-adventures.js": "sha256-PCSBOw3zEt06mFjCYruCEsIFTZhCqFYjnm/g7FRvaUk=",
 "mastery-art/alma-counter.webp": "sha256-u87CYlJaMfjT+VqLvxLDdnCVgasetWxFfV0R2TrKQJs=",
 "mastery-art/alma-dialogue.webp": "sha256-l/mZBqA7YOXPVMpgLcTnJivxRX3j0Bb8pexAonpgljY=",
 "mastery-art/alma-idle.webp": "sha256-+706fOcj4iopAqgOIfx0543PElhoGpH95Et0/bYptmo=",
 "mastery-art/alma.webp": "sha256-bxhdj0uwg7vfDzBfQsOBuT3h2kAiqF/7juFCg8VZkPs=",
 "mastery-art/bram.webp": "sha256-imirI32Zho7HLmnbJKxRXJyMo2SjjhVHPPJhT25+QQY=",
 "mastery-art/dossier-seal.webp": "sha256-kuMICNE2XsgYY3Fkwf0zDzNviYyfCW6LtDXqW2A9cyw=",
 "mastery-art/dossier-sealed.webp": "sha256-acn4/yjG0MlQWTe9zMnGw3k2TgoV5HbDXo2eYzt7hoI=",
 "mastery-art/eloi.webp": "sha256-BbiK7qqum26eA6xxckZp2ZaQrFOPnV8M3A/wJQJwRcE=",
 "mastery-art/guest-brune-negative.webp": "sha256-YFF+BTsGTlonG0ltWsd8CD3Mdsdo1IBgZI7fap99d5M=",
 "mastery-art/guest-brune-positive.webp": "sha256-F2kO2OsKdRLJDr1KGXrgf4TBno1ssoFi4D5apKAIPRU=",
 "mastery-art/guest-brune.webp": "sha256-/jZEk8s8UtaOEj8kjI2w6jXY1WT1CjZvBjo8dHI+knM=",
 "mastery-art/guest-garin-negative.webp": "sha256-e9S7ul4SOiDc2eNgbvlWsqk0R48FthVurPDqTBchoqk=",
 "mastery-art/guest-garin-positive.webp": "sha256-w2nzLsIQttXeww9XirA1wJLem2d4/G10asEbt73pX8Q=",
 "mastery-art/guest-garin.webp": "sha256-Q5A5HEgEc0I/OTyaMZfu9l7+1+kxHANWrU/Pz7eZrjQ=",
 "mastery-art/guest-ivo-negative.webp": "sha256-3KljXdDNzBxLQlcxbUUW2dK5bq9dxtdwfiqAFEF1pK0=",
 "mastery-art/guest-ivo-positive.webp": "sha256-PzhhTkIMHgRrMtSpnWBnbv0sCCAH9aCoouZlvY+61IA=",
 "mastery-art/guest-ivo.webp": "sha256-Rz/l/TTUX5Ar6tZws9PWTHUoIh7jHrXO4XBxQ4At5O4=",
 "mastery-art/guest-leonie-negative.webp": "sha256-K/CZD5YUM/ORwmEmdiVSGRSTh0tahP5iTccfFQAPDIs=",
 "mastery-art/guest-leonie-positive.webp": "sha256-7FoVnBpo6b3f87MuBGcVEUfYfMqrJJXW6WvvTADwFxE=",
 "mastery-art/guest-leonie.webp": "sha256-NxQdDGPQBgv84X9x/E3DgaMR+RXuBGMZjF8zxCfaxGI=",
 "mastery-art/guest-maelle-negative.webp": "sha256-85tIZ+YKYo9vR536KGdqqMvs56c9y1Sd2I1ayyiP9B8=",
 "mastery-art/guest-maelle-positive.webp": "sha256-wSR765vUms1I7hQ0Bpxgm2ngDx4DVX9G2VlaSL1v700=",
 "mastery-art/guest-maelle.webp": "sha256-+tbaYcqSWhw0drBMGTLdodpd56ZptO2h5kztAQ/bCg0=",
 "mastery-art/guest-mina-negative.webp": "sha256-hhBLZnkLOn/6S9OPA4kSwLlXz2MhYwBWVnJ1hoAQlLQ=",
 "mastery-art/guest-mina-positive.webp": "sha256-H1EctQ9yUiaNHjqaprMdu0Sj6M++VAkVTZNw1Xz2GnU=",
 "mastery-art/guest-mina.webp": "sha256-kTHUXXiWCgNeWogoecMK1EkiJ2hE6w4j/ghzCWjBZes=",
 "mastery-art/guest-nael-negative.webp": "sha256-Onnu2PPylEWEow7gQIFmP+kR2YjFbD+NzWfGRzVseks=",
 "mastery-art/guest-nael-positive.webp": "sha256-d81d+ZgVq+jvZEL+poMOrf13mbCWrAUGTYX0sJvlqmQ=",
 "mastery-art/guest-nael.webp": "sha256-YzBRmS8fuSM4Q3xjFI0tHXxlqGtu+mq3bHIOFP7A098=",
 "mastery-art/guest-oskar-negative.webp": "sha256-8++2goZvU+Ip+GPs4AOes+ODY1CsIvwWIzF6jAKI2Xg=",
 "mastery-art/guest-oskar-positive.webp": "sha256-y2grTSezFw8SxIa9fqV02hrUrdanRpdf8r7wJa2gsbQ=",
 "mastery-art/guest-oskar.webp": "sha256-xo1e2qKL3PMqsP5nS5wnbMkFgrRxPpasOm1ydQmn8Nk=",
 "mastery-art/guest-paco-negative.webp": "sha256-XCjKE8XhwpSoEcXFlBwrQSw11VWCfrNonoG0X+Y4vrw=",
 "mastery-art/guest-paco-positive.webp": "sha256-w+ti9rpPLoAQn+bx1pod9QXazgKJNNGPl7NSxHzueY0=",
 "mastery-art/guest-paco.webp": "sha256-8Z9naF4rFzfBJeFO+wi0il1NvWgJfVdZQ4736X2/pYM=",
 "mastery-art/guest-soren-negative.webp": "sha256-11p84TCIVB99C4mE2SE33wXZSgkmkMEs91cmpiAvllw=",
 "mastery-art/guest-soren-positive.webp": "sha256-Fk9ftjDgOH1YA0bPwKYiwnsKbVSkjcb5LeW0O0mA2/Q=",
 "mastery-art/guest-soren.webp": "sha256-YVKxJtp2pJvFHdQm9NL69M5dRu4+uLWesmXevMTLo/E=",
 "mastery-art/guest-tess-negative.webp": "sha256-MdAoXeAHubPbaRSyYnFo3Z1m5MCv1mSQAsoEs0/CnE8=",
 "mastery-art/guest-tess-positive.webp": "sha256-3YJvWTPPAxYQZmCRn+UTrb778rcgBXUGZvJNWr16Khk=",
 "mastery-art/guest-tess.webp": "sha256-Allz5qSWaC80/n+n8HyOWl86aciQnjEZr6TvpmVtmNI=",
 "mastery-art/guest-ysee-negative.webp": "sha256-26bRHReuqYZLGMFICC14wZy26EPYJMLqBI0NxUDzSCM=",
 "mastery-art/guest-ysee-positive.webp": "sha256-0ZSoeU0qSh244drD8vX4duKr1HB0KGt6xP5LspxZzOU=",
 "mastery-art/guest-ysee.webp": "sha256-9zYPNyDxd4uPdlWr8lnplY6Sgs4pUT0nanuYaMLzf/I=",
 "mastery-art/lys.webp": "sha256-Hkflkt7zcXg7b9fcDE8YrrVjKaN0m6uOXcLIWvMiXng=",
 "mastery-art/mira-dialogue.webp": "sha256-546sPhWrohJ5X4YTCKJO8OfgC4XbKfU4DeT1vdRwc0Q=",
 "mastery-art/mira-idle.webp": "sha256-EerLg6lTWSH+5fMQ1yLV49yPo4JY5Dag1x0UknP6Ikc=",
 "mastery-art/mira.webp": "sha256-WdDjxblgxqmWlT59RnZxdegI40tGdd+vfBQZROdnxOc=",
 "mastery-art/noro.webp": "sha256-c1simUlmbwPoJvWWR+BNPH7tEPhhaQHw5fXSkHO+dsk=",
 "mastery-art/nox-counter.webp": "sha256-EsOeoKHYVsKiXyHrXId9316CvRhdiT+btL6yVm/mJwA=",
 "mastery-art/nox-dialogue.webp": "sha256-gbcacS8mTzXlFqhrhjs6bKTo+zPt5ivESLhg2l7gvIw=",
 "mastery-art/nox-idle.webp": "sha256-+qGVr4XG6LSFzsThDkmJujHSB1kQivQAdqEIAy4/UzM=",
 "mastery-art/nox.webp": "sha256-UT2Ue+fwP3mOBXO7esG1A9+2fBs25UFb+bJ3ulK5jnw=",
 "mastery-art/orin-dialogue.webp": "sha256-1JHPC8Gael28C0PYcs/9b1qgIrjPIXR1JjaAujddovs=",
 "mastery-art/orin-idle.webp": "sha256-rV6ol+5R0+D6zQMjcY0SDoDIhkHUmU/ny5jDhnPU7fY=",
 "mastery-art/orin.webp": "sha256-7QWMfuDqkp7J/uJlNEG5JtPePcAWvt3RMCLP4rYHw8Q=",
 "mastery-art/quiz.webp": "sha256-AXMt8P/L8DLGaexWd5JbGGK/E+47ozd5ZP4jaTKhNUA=",
 "mastery-art/recruited-seal.webp": "sha256-vuFQ77AlV7cO68p3pKMifXNTL9a5FnqLyW6jxe9adws=",
 "mastery-art/silas-desk-empty.webp": "sha256-48OmyUAC51Vu+pVud6jvNrcrNPsYH1JaAsFOhQ46GRk=",
 "mastery-art/silas-desk.webp": "sha256-ji4Wi1PiFLwOT+TzOXOOGq+iegZkiaL+pwXfXUlcpEs=",
 "mastery-art/silas-dialogue.webp": "sha256-JxgIXdqdzivrpoWiyTdHkaiLMdinN1fgQAG6b2Lfabw=",
 "mastery-art/silas-idle.webp": "sha256-pO9tZ4Vgw39vh4Ey1EaWHgUjHkjyPu9CdBOeUnNk82k=",
 "mastery-art/silas.webp": "sha256-CDO3F9SEYTlcPHUG6/tJv4ns5hp5M0sLkic8suSoixA=",
 "mastery-art/table.webp": "sha256-Ahkyn/RTRHn0n8jlG2P3T6gGQFlKFcrgFiJz07m37PM=",
 "mastery-art/tavern-coin.webp": "sha256-MJsyALXeA2Rc95EoXSzNs5xkGeKovx5iC5gLRXcboWw=",
 "mastery-art/tavern-table.webp": "sha256-03Vd5hriCHkybFQL4gyXUh1IwC3mqMIbdhrBKDsW4vk=",
 "mastery-art/unknown-companion.webp": "sha256-8u/lECDvenRMKfhghjG9Cam8HRybCZifOF7gt4lbmTQ=",
 "mastery-art/vera-desk-empty.webp": "sha256-8SdX3V2nMH7+kbRC4HCL7GRidOi4mcBJnDZgcrWnTmA=",
 "mastery-art/vera-desk.webp": "sha256-joaYgcXEnn9OeTPrK9CfB6S+sc4UCk8VoAkHf2XRy6Q=",
 "mastery-art/vera-dialogue.webp": "sha256-uDhIpJH5rY7gXbGGZPOEvM1PBDG8AIiyPwK9y4y7wWg=",
 "mastery-art/vera-idle.webp": "sha256-likK0BcDFr6Zx/38Fr0Eo9eyiTrGV4Xe6pWzXwivwD0=",
 "mastery-art/vera.webp": "sha256-joaYgcXEnn9OeTPrK9CfB6S+sc4UCk8VoAkHf2XRy6Q=",
 "passage-dialogues.js": "sha256-Iuj5kmBrh+Lw8u+SgG03s+didhOxn302mvx3p9cDRr0=",
 "passage-dossier.js": "sha256-CA3QRr7qBcYg/B2DSRdg/N7IKM6pZ4ZDlDmmAGqnil0=",
 "passage-engine.js": "sha256-pYE5if1h5r8WhfvIvZYfaugQCdoNiKuEM+7HJq4dcCU=",
 "passage-games.js": "sha256-PIpP9OLt1+Tj/r5CewoQT7wgr4Bt999rKh09alkkhW0=",
 "podiums.js": "sha256-/Au1qPxQILM5xu4ak4ADKpRDwuC+w5U3D/VjVBLe2l4=",
 "portrait-view.js": "sha256-r0Cz+4d7b5LP/TEa0wydWjwpP5cYR6Re8T78KnIS+mI=",
 "prestige-history.js": "sha256-izuuEzJba3epCJrV+2suFbPJR17IU6jNQk6gFLpl6DE=",
 "prestige-references.js": "sha256-8vnq+cKExa2gHUp3m5RaKKOCze3bJXua7ft8HD8oEBw=",
 "prestige-settings.js": "sha256-QQ0gDF5Ho79133zQtDIKsjZhKy3/zledzk2XEDWeeEY=",
 "prestige-universal.js": "sha256-yn83Jbe2ifMa8ZuM4lbSzVedKwi/Zqf7lMINIBgwfT0=",
 "prestige.js": "sha256-82b6GjOxdmDws0fFRarCETOnHWTFSacKeUcl7CFsvIo=",
 "progression-notice.js": "sha256-BEjvmZwz9NJR5QU9JVRZUhd72GNGsL0EtdVOiUiXE+U=",
 "quest-campaigns.js": "sha256-Q3Cgeci48IiFA1V8PbN45sY+3dxtev9CQCTC+wgfFNc=",
 "sealed-event.js": "sha256-hu3K4Z5TJG/D5zwyEsW6SyWiKTylIm6yeB1kjpbjDu4=",
 "sealed-package.js": "sha256-jNBDRkj1U/aLaJq1kUgoFTt2MBpZAZmMFSlvhzj2TLc=",
 "sealed-release.js": "sha256-i7CFLBfGAtdPi2p/SRkwvv25PgqX+ldIFjQUb/5WNTg=",
 "seasons.js": "sha256-huAXGC/mDdGtpJZ7NehPB4oKlz29R35+hczdp74eTEI=",
 "set-reference.js": "sha256-zdbhlKcY2WhYvO9jhCgkH0mEdRDxqj8ojsFkU3zH2eM=",
 "shop-map-countries.json": "sha256-fFCEk8M97rlgyaMaTjznkfBLJZsp9keOqKEmrgbxiGM=",
 "shop-map-france.json": "sha256-yyt75ML7c1KPNIKPlyw8OSfCwiutQxv8sm//FlzggO0=",
 "shop-renown.js": "sha256-GEfmulBN8XAKcytH5tfUAiqsUeqX/9d4aB+VkWl4GUA=",
 "statistics.js": "sha256-Qh0B7APREe8yPDxjmgh9BRuMrQ7nOYoI9QpckytHL88=",
 "stats-curiosities.js": "sha256-p8rZ63fNBXYPWDdkpUfGkWlTlEUdYyNcWiEj87QSY/4=",
 "stats-home-period.js": "sha256-rYS1DA3VaYfzu+MDzI6D30McCkuToJZjyqYqt0x+TmQ=",
 "stats-home.js": "sha256-szWKTr7dT7cQB7tDg/GHYVac1Te+XGh4AY0QL9kO5kA=",
 "stats-measures.js": "sha256-lmrQ+weN7DovyUPG9ZutCQuPk22i2RHG5Id1eC91MLk=",
 "stats-period-selector.js": "sha256-GptqOKxIoRbYQuDfxNSrymtgyITI9YA8latFuK/qn2A=",
 "stats-period.js": "sha256-+MqHvUqkmjKMmhyb99JYH58RBvhmJ4/M6Wn9m4NyVFA=",
 "system-fragments.js": "sha256-kyxUYtO+HmEiUqXt6HIdGY1Jw7oMhMvKhuQupULleC4=",
 "table-cast.js": "sha256-/cX63lPElD6LrIhFpQMa+qhLDNEw6EdxOh/vdad+xO0=",
 "table-engine.js": "sha256-lh1w4qfE3brbIRCq9T11y27PrVEE2xIWsmvv7DZOXlk=",
 "table-games.js": "sha256-3L9z+VxqhmhECT1JKzUTvLW439Jq+Qlyfjtn1cAckJ0=",
 "tcg-list.json": "sha256-G1IELOVMxVEkz5KH75jbXhT7yohovxzRaOK9p2YKr38=",
 "time-echoes-period.js": "sha256-yP/VrIak05Iy6XNci6AuD1zF/sO9SVCv+p7u+l6eG/0=",
 "time-echoes.js": "sha256-Rc4ohN6TJ5lLeg7k7xSmtDpwZCuUub5OLGQHfZhNToI=",
 "treasure-period.js": "sha256-XL68Y1uG4jxZwrcNUFBIP8hzusiedqsfOPl/4rWBrOA=",
 "treasures-gallery.js": "sha256-LvbNK2NFMSHxUcIw92INjT29KYEQksulco0JnwyleGg=",
 "worlds-atlas.js": "sha256-8X048tAqwiONyKc6SaHYQaS2+w/6Zg3UtGhXyaTOwjU=",
 "worlds-period.js": "sha256-QJY4yMxbA9IY+GBTcp0yexww8mHsry5vHLIgme9ekcE="
};
const OPTIONAL = {
 "shop-map-communes/-1_14.json.gz": "sha256-wO1EFqpJc2O83bqsC3MbFXEpwq2GMvgkc97iYD/Wbcs=",
 "shop-map-communes/-1_15.json.gz": "sha256-JuctesTJ9ZVtL/GPx++bDqdsYYVMcKiKsk/pCktI61U=",
 "shop-map-communes/-1_16.json.gz": "sha256-EWkegHQLhyTmU+rUS7R+0KeCoxhtuuRHu+ssR2MjU7Q=",
 "shop-map-communes/-2_15.json.gz": "sha256-wH+jaAkE5+uwkKLvm3M/vyroF5u1wXdMnHh0tN91Av8=",
 "shop-map-communes/-2_16.json.gz": "sha256-7kKNlOVX9RBKnvHa/5y12tshn4Mp5RdodesccQcdFyE=",
 "shop-map-communes/0_14.json.gz": "sha256-ldDda6OyMlHLv7bU6rH9NBARZfgDuC5AikSJK67aLQg=",
 "shop-map-communes/0_15.json.gz": "sha256-RdyPZJ4j8qJYR/tQIM4bvpQaVMG8DRWcmdZdAXf+9VE=",
 "shop-map-communes/0_16.json.gz": "sha256-Jhxteli9Ru2fEM8Zpf7qUaTXv7CjujRNmk1wEm/2+hk=",
 "shop-map-communes/0_17.json.gz": "sha256-P+ZxLldMWVrtS4tPmuOlrEeyBEpUxbxjCfm5/jDbh8Y=",
 "shop-map-communes/1_14.json.gz": "sha256-LbYTQ+HLejOIkugogrYLyOGDmaBmV70s1gz/v7wIiKk=",
 "shop-map-communes/1_15.json.gz": "sha256-T3NEoOJi/j797s+FcQqDSYdh9HdJDwTS1WwX/PtZhbU=",
 "shop-map-communes/1_16.json.gz": "sha256-lD/dB12JvKWolFywfbdw61oGHkeEV1Vs01ZOLkxSjhI=",
 "shop-map-communes/2_13.json.gz": "sha256-O0Rfo2TUnuVKRvtOcxonXiJhdYxp1FLgp68pM5yz6RM=",
 "shop-map-communes/2_14.json.gz": "sha256-cNea5BKvrpErxPGXjPMLiJcpAafwqJfffmVIhAFFJLw=",
 "shop-map-communes/2_15.json.gz": "sha256-hs/G0lLzK8jnuec9Wz496ijYmCzSSazp1L/pRObdm7A=",
 "shop-map-communes/2_16.json.gz": "sha256-h61RQnG+sZysgg7JNNWVgDmkkvnE1OfIINuJBT/o7K0=",
 "shop-map-communes/3_13.json.gz": "sha256-dcxDweiGjynfmiFvhZb9PV817rebrjF93B6lnsfS0tA=",
 "shop-map-communes/3_14.json.gz": "sha256-Jl5JA9nL5ZxnDmPt5LKIZYtnm393FaYtDdYH9zSj+t4=",
 "shop-map-germany/1_16.json.gz": "sha256-srhxtNC4Jkh8ffrevH84S2w4ua5TJEi8CaijVQhyeJ8=",
 "shop-map-germany/1_17.json.gz": "sha256-3eP/94eYAKJwKJHTAhREw0ayjJAXyOmY5+q6ZuLU7Jg=",
 "shop-map-germany/2_15.json.gz": "sha256-YrXwXBqqfZNaR6V5gie0LLtuQgTWAtAuf4z/67mBP2c=",
 "shop-map-germany/2_16.json.gz": "sha256-eW0AUOqOECJFZ2szF+cDWZ1LIXrzKuixH+gTh4tjpsU=",
 "shop-map-germany/2_17.json.gz": "sha256-vx3ZB7TsKf9LbZYcmDHerv0kKQCm5L8+cPYDO9fClgQ=",
 "shop-map-germany/2_18.json.gz": "sha256-c9lgd3Y2PUozXU6sEarjGbb4ZY0aSeSm0QTcuoKV738=",
 "shop-map-germany/3_15.json.gz": "sha256-CEUWKKvnz08EptpUcVm2AYLxRUChT+JA+2bkYFhwSY8=",
 "shop-map-germany/3_16.json.gz": "sha256-GR3V7GxBSbW5np52zZTPabif6b3awFNZW4nrCuQXVQ8=",
 "shop-map-germany/3_17.json.gz": "sha256-WdMNRm1FsBll5RSLiCKy43qNZqMPU8Q1pS9tZ8T8HM8=",
 "shop-map-germany/3_18.json.gz": "sha256-u2dTTAKLLoec5bggFtzMPOEP00TdeTzl872Fx1frPic=",
 "shop-map-germany/4_15.json.gz": "sha256-P7ol51+ALNE77PZ9sPPmCzYjwVjgP2YNy7yZ+Rvocak=",
 "shop-map-germany/4_16.json.gz": "sha256-2Bat8rLbjJZwv/npzakwsVM4DS43ktSqnt5gj+b3Ols=",
 "shop-map-germany/4_17.json.gz": "sha256-+fzMU6Egbc8w3wy5hJOzLg4EN8pH1MQS9wYtDp8ay2U=",
 "shop-map-germany/4_18.json.gz": "sha256-RCRH9AzY4HlX6XsALouq/1H/C8cX6IBh+BPrjof8qd0=",
 "shop-map-germany/5_17.json.gz": "sha256-PaR2eS5c0ToAiItpUH3EF4JeK4CEu0xS/gONZyJJCbc=",
 "shop-map-germany/boundaries.json.gz": "sha256-U88ekvfYip8kj5+WbJpzYX4vQH3AmA6gkpm5Ax/EdMY=",
 "shop-map-spain/-1_11.json.gz": "sha256-8VDDCti6CBtl1W9ybw/yJry09NpWfcb8C53Et6/F+YY=",
 "shop-map-spain/-1_12.json.gz": "sha256-QOqF7mrzb8KNhAx2s3eQS3bZ/zSKbozbFkQTIhuWpuU=",
 "shop-map-spain/-1_13.json.gz": "sha256-cbW10MK2UdiYjH5UahmKAPAOJFIUsltsVwdgJuAU5QU=",
 "shop-map-spain/-1_14.json.gz": "sha256-CeYwwMTha2IoZLi/qAWnvBlXHTsfmCq+oZuWxUI7S1Q=",
 "shop-map-spain/-2_11.json.gz": "sha256-2r7SOhEKxCLDNBVjOWK8chp1s7OhC0o+MCeYOfslPTs=",
 "shop-map-spain/-2_12.json.gz": "sha256-Ks0UVLmX1mNgepa2Xfh/4R7iX0PfcQaNCoOR5omQ2Nc=",
 "shop-map-spain/-2_13.json.gz": "sha256-BXmH1d2slgBse21mS/yUvTqm6+Ef6FDwmeepnpKH43A=",
 "shop-map-spain/-2_14.json.gz": "sha256-LGSXaMbjE7smAwkIay0eEmMzSC0rDvL3qJfK1qh04sI=",
 "shop-map-spain/-3_12.json.gz": "sha256-DkTF1GurjMr4EgJlrfwTyGBQC0lOHo0IcXr12nZXzK4=",
 "shop-map-spain/-3_13.json.gz": "sha256-mh8vCzRuDIxOHurdPMX3nH+nL8ZvbbnYG5fst0qSgzI=",
 "shop-map-spain/-3_14.json.gz": "sha256-OmpJkfRhc7T32htrd6ty3Zf1Oky585KtkgCpmarzQmY=",
 "shop-map-spain/-4_14.json.gz": "sha256-XkMFSFPuowS5XXwrYSMEqlXScJj0UYT4zZfQedgckPk=",
 "shop-map-spain/-5_9.json.gz": "sha256-m/HgGpJt8iTI3qkQMuu4RFZ069L5yyAuYOJWQsoAUeE=",
 "shop-map-spain/-6_9.json.gz": "sha256-FHW818AR5t8Y+QsKToc2h9hEZYGcBmzFb1paPFNCLHQ=",
 "shop-map-spain/-7_9.json.gz": "sha256-N4pY/JKBXiQ5sR9ziREySzKF7swZK5zQFug5SbQFxAc=",
 "shop-map-spain/0_12.json.gz": "sha256-JT7u9RYMAbYFHzOlOgGTtWm2h3PA2ZRTYXKsfWeC3TM=",
 "shop-map-spain/0_13.json.gz": "sha256-ttpR0piGwiC7yPuJ7Mogy7J8UFgc5JCrBSJqZrJjTlI=",
 "shop-map-spain/0_14.json.gz": "sha256-N00ctWc4pi7xRf89Cnlr7FweXROAbfTyfnSK86cSVoo=",
 "shop-map-spain/1_13.json.gz": "sha256-wa06IyIwwJvdWzR5B1T4c3VDKh+akhk7IJa88CrG2mA=",
 "shop-map-spain/1_14.json.gz": "sha256-ie6cZMOO9EebJvBAkiBT1aRO5mUpZiZEFn7CCsM8rqM=",
 "shop-map-spain/boundaries.json.gz": "sha256-arhvGpPwinmM6sn8ma7SL0N/XLTI2ssPVyXB7SAvmEk="
};
// RELEASE END

const ROOT = new URL('./', self.location.href);
const CACHE_PREFIX = 'binder33-release-v1:' + encodeURIComponent(ROOT.pathname) + ':';
const SNAPSHOT = CACHE_PREFIX + RELEASE;
const MAP_CACHE = SNAPSHOT + ':maps';

function cacheKey(path, integrity) {
 const key = new URL(path, ROOT);
 key.searchParams.set('b33-integrity', integrity);
 return key.href;
}

async function matchesIntegrity(response, integrity) {
 const bytes = await response.clone().arrayBuffer();
 const digest = await crypto.subtle.digest('SHA-256', bytes);
 return 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest))) === integrity;
}

async function verifiedDownload(path, integrity, cache = 'default') {
 const response = await fetch(new URL(path, ROOT), {cache, mode:'same-origin', redirect:'error'});
 if(response.ok && await matchesIntegrity(response, integrity)) return response;
 // A shared HTTP cache may still hold the previous publication or a temporary 404.
 if(cache === 'default') return verifiedDownload(path, integrity, 'reload');
 if(!response.ok) throw new Error('Ressource Binder indisponible : ' + path);
 throw new Error('Ressource Binder incohérente : ' + path);
}

async function reusableAsset(path, integrity, key) {
 const versioned = await caches.match(key);
 if(versioned) return versioned;
 // The legacy worker cached the raw URLs. Adopt only byte-identical entries.
 const legacy = await caches.match(new URL(path, ROOT));
 if(legacy?.ok && await matchesIntegrity(legacy, integrity)) return legacy;
 return null;
}

async function installSnapshot() {
 const keys = await caches.keys();
 const existed = keys.includes(SNAPSHOT);
 // The digest is part of each cache key. Reuse unchanged resources across releases.
 const entries = await Promise.all(Object.entries(REQUIRED).map(async ([path, integrity]) => {
  const key = cacheKey(path, integrity);
  const local = await caches.match(key, {cacheName:SNAPSHOT});
  if(local) return null;
  const reusable = await reusableAsset(path, integrity, key);
  return [key, reusable || await verifiedDownload(path, integrity)];
 }));
 if(entries.every(entry=>entry===null)) return;
 const snapshot = await caches.open(SNAPSHOT);
 const writes = await Promise.allSettled(entries.filter(Boolean).map(([key,response])=>snapshot.put(key,response)));
 const failure = writes.find(write=>write.status==='rejected');
 if(failure){
  if(!existed) await caches.delete(SNAPSHOT);
  throw failure.reason;
 }
}

self.addEventListener('install', event => event.waitUntil(installSnapshot()));

// Normal activation waits for clients of the previous release to close.
// Keep that snapshot and any newer snapshots, including an installation in progress.
async function pruneSnapshots() {
 const versions = (await caches.keys()).filter(name=>name.startsWith(CACHE_PREFIX)&&!name.endsWith(':maps'));
 const current = versions.indexOf(SNAPSHOT);
 await Promise.all(versions.slice(0, Math.max(0, current-1)).flatMap(name=>[
  caches.delete(name), caches.delete(name+':maps')
 ]));
 const earlyMaps=CACHE_PREFIX+'first:maps';
 if(!(await caches.has(earlyMaps)))return;
 const cache=await caches.open(earlyMaps);
 await Promise.all((await cache.keys()).map(key=>{
  const path=new URL(key.url).pathname.slice(ROOT.pathname.length);
  if(!Object.hasOwn(OPTIONAL,path)||key.url!==cacheKey(path,OPTIONAL[path]))return cache.delete(key);
 }));
}

self.addEventListener('activate', event => event.waitUntil(pruneSnapshots().catch(console.warn)));

async function serveAsset(path, integrity, optional) {
 const cacheName = optional ? MAP_CACHE : SNAPSHOT;
 const key = cacheKey(path, integrity);
 const local = await caches.match(key, {cacheName});
 if(local) return local;
 try {
  const response = (await reusableAsset(path, integrity, key)) || await verifiedDownload(path, integrity);
  try {
   const cache = await caches.open(cacheName);
   await cache.put(key,response.clone());
  } catch(error) {
   console.warn('Cache Binder indisponible', error);
  }
  return response;
 } catch {
  return new Response('Ressource Binder indisponible.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
}

self.addEventListener('fetch', event => {
 const {request} = event;
 const url = new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 const relative = url.pathname.slice(ROOT.pathname.length);
 const path = request.mode==='navigate'&&(relative===''||relative==='index.html') ? 'index.html' : relative;
 if(Object.hasOwn(REQUIRED,path))event.respondWith(serveAsset(path,REQUIRED[path],false));
 else if(Object.hasOwn(OPTIONAL,path))event.respondWith(serveAsset(path,OPTIONAL[path],true));
});

// An uncontrolled document still sharing the legacy storage can remain open
// during activation. A cutover is admitted only after all peers answer with
// the storage protocol of this release.
self.addEventListener('message',event=>{
 if(event.data?.type!=='binder-storage-cutover'||event.data.protocol!=='binder33:storage-v2'||!event.source?.id||!event.ports[0])return;
 event.waitUntil((async()=>{
  const requester=event.source.id;
  const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
  const peers=windows.filter(client=>{
   const url=new URL(client.url);
   return client.id!==requester&&(url.pathname===ROOT.pathname||url.pathname===ROOT.pathname+'index.html');
  });
  const replies=await Promise.all(peers.map(client=>new Promise(resolve=>{
   const channel=new MessageChannel();
   const finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value)};
   const timer=setTimeout(()=>finish(false),650);
   channel.port1.onmessage=message=>finish(message.data==='binder33:storage-v2');
   client.postMessage({type:'binder-storage-probe',protocol:'binder33:storage-v2'},[channel.port2]);
  })));
  event.ports[0].postMessage(replies.every(Boolean));
 })().catch(()=>event.ports[0].postMessage(false)));
});
