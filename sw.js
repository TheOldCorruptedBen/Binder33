'use strict';
// RELEASE START
const RELEASE = 'b495a7dd8226ecabd2c7';
const REQUIRED = {
 "achievement-art.js": "sha256-MYRQra9hsIymLjMka3k/1QczqQcMc/tVWr951YyM3O0=",
 "achievements-notice.js": "sha256-lT0mt97HvPalUdIzEuRlaCzDt+x0PgH71kXQBp/DvBQ=",
 "achievements-view.js": "sha256-JIyFOhsDg4lZgvAB6SzKt+AoyypajZlsHwQsfzNFPgY=",
 "acquisition-scribe.js": "sha256-gOS/P0kGt8OmlDNWtU2U/zQi5MONzV6CfSk7cet5vOQ=",
 "annual-recap.js": "sha256-mG3WFvQhZQZI2gCG+1SXEoN+Xp7DT2tqZnKd+NcPkDc=",
 "annual-view.js": "sha256-RuAds89J9KQOxsjhbsksvOyDxRm/zVk2X3jNemA/NPU=",
 "artifacts.js": "sha256-qOPGyoHANygAjvyoDKgJqQA+zcjwcSTAiUhYTmTsuXM=",
 "artisans-period.js": "sha256-XGbbkDOlwCKoLYPa0wlw4WfEiJzOb1BeavwIY1XSbEg=",
 "artisans-worlds.js": "sha256-/kOwI4wixRcBEu94XbLerIuu+SgRd1vDiTv9Tm3dkO0=",
 "ascension-adapter.js": "sha256-EMkcP/VGP8vLQ3TCGX1WmPiHZUaJ0GwJ+OQ5MQXLa18=",
 "ascension-engine.js": "sha256-TzZVy0LdId2SA1Q8ShniKvWL7dplm1KKii6pUW2ZkcU=",
 "ascension-models.js": "sha256-kAdiugTcb54Vr2ngzOMUOgPHotBVa8ZjVmOeYTfsD00=",
 "ascension-v3.12.0-release.json": "sha256-J7nGT/FQBBPT5jQ3bCqfA1XUgDaOMVqQWx6bNlWfMHs=",
 "binder-app.js": "sha256-zSw9RaPnalujh/eZbfyqTPlrxWqkbvYiQkhIcYFEirY=",
 "binder-folds.js": "sha256-daWH0IARdaQBnX//CNWi9VcwvdYGy5wI4aGKTLqW4z8=",
 "binder-integrity.js": "sha256-OJvx4nh0vJQbI0EkyNSYkLwjhHqgwYhr8/E+cL7txiM=",
 "binder-navigation.js": "sha256-JwWxQTmC+uvrbY67wm3/f10yjflHOnWImblEdWzuHyk=",
 "binder-storage.js": "sha256-mORSvif62WgrBf5UoNsnMBi2mmWsw/D2SZjBtWQZ1Uo=",
 "binder-styles.css": "sha256-yuJ0WiPsBNBJla0zfgBjSSfVOrlc26q38C83JrKg8R4=",
 "binder-viewport.js": "sha256-dhs84N3pdMNtqIfoWSQmMxQXNqoIkGt4p3r3+6L4V6w=",
 "card-list.js": "sha256-Y+lnDjY4eGueicBRhRy3IF3EidXM8hRTOWx51SGRRI0=",
 "cards.json": "sha256-T1PNoYwrqgwDVLtfmj7L5e0Sq02OEbqHPC8RFhICuUU=",
 "chance-card.js": "sha256-tWruNhDhsp36Hhgl6JEsiDu+C1FjieiOUWGgCVK91wg=",
 "chance-engine.js": "sha256-23T2kegDsYB9Jpy4XAnZguMQfj55KrpMU+3Krq691F4=",
 "chance-games.js": "sha256-oQxMHOi1aUPCXhpByAWGuUlvR25tBluDHb+FvR41dhw=",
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
 "index.html": "sha256-u05wJM0xLDTruY0wEasfR1USB0Ub/Qmz0ZZs7qcMDCI=",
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
 "mastery-adventures.js": "sha256-jAIz2+wuiqLlMYKznZPHaI00LFEcTONELZ2pMHgjYwM=",
 "mastery-art/alma-counter.webp": "sha256-u87CYlJaMfjT+VqLvxLDdnCVgasetWxFfV0R2TrKQJs=",
 "mastery-art/alma-dialogue.webp": "sha256-l/mZBqA7YOXPVMpgLcTnJivxRX3j0Bb8pexAonpgljY=",
 "mastery-art/alma-idle.webp": "sha256-+706fOcj4iopAqgOIfx0543PElhoGpH95Et0/bYptmo=",
 "mastery-art/alma.webp": "sha256-bxhdj0uwg7vfDzBfQsOBuT3h2kAiqF/7juFCg8VZkPs=",
 "mastery-art/bram.webp": "sha256-imirI32Zho7HLmnbJKxRXJyMo2SjjhVHPPJhT25+QQY=",
 "mastery-art/dossier-seal.webp": "sha256-kuMICNE2XsgYY3Fkwf0zDzNviYyfCW6LtDXqW2A9cyw=",
 "mastery-art/dossier-sealed.webp": "sha256-acn4/yjG0MlQWTe9zMnGw3k2TgoV5HbDXo2eYzt7hoI=",
 "mastery-art/eloi.webp": "sha256-BbiK7qqum26eA6xxckZp2ZaQrFOPnV8M3A/wJQJwRcE=",
 "mastery-art/guest-brune-negative.webp": "sha256-zWmp34o2tU5VuXVdQa3jXIhWP2bG11lQTID2/f1//EQ=",
 "mastery-art/guest-brune-positive.webp": "sha256-zJCbgnKwO1N51YBJlc+2+ax1xDvgz717UC8HUhOt0uo=",
 "mastery-art/guest-brune.webp": "sha256-qqgvVKcrGAFH92QoQjd3IikQWwRwRlNb4rvzdZuQSBM=",
 "mastery-art/guest-garin-negative.webp": "sha256-XYsClo1vu3GOOnHbBIvfgHEl5eGLeV2nR24GDUvILYg=",
 "mastery-art/guest-garin-positive.webp": "sha256-nEH6DRqqWBoPZnCQT8Ro5+fXAoWQOkr5o/xumMPpTk0=",
 "mastery-art/guest-garin.webp": "sha256-e50B1B43t2zonv1I2V47dK+n7TgN6Gh0QKzr/CoZyGQ=",
 "mastery-art/guest-ivo-negative.webp": "sha256-W43gajQyVQVKDQmuRyU2FlVuVQMdu+vVhLKIEobzbeg=",
 "mastery-art/guest-ivo-positive.webp": "sha256-pgmX7KG4GhMdxe+7Ja57MjhJa89HKAV9gIg1nJXkzBA=",
 "mastery-art/guest-ivo.webp": "sha256-agdem1nJ2lovmn+sP39u9sdpuHxXgohfV2IqyoXLECA=",
 "mastery-art/guest-leonie-negative.webp": "sha256-7gxRIyf8NkX9JunNw1NThW7zntko0LfboJ6Qmwk/pn4=",
 "mastery-art/guest-leonie-positive.webp": "sha256-oc7gBxYs1nrehp+e2Wh5+/5apnVOdyvD+eUthunKvWQ=",
 "mastery-art/guest-leonie.webp": "sha256-K3eIrXAV0EE7StdTmLFJAsbyVIbXUddK44W7Zm1udto=",
 "mastery-art/guest-maelle-negative.webp": "sha256-RZumOZrPie3eCUHpsAQINhF6Ujn5VW6LpAOnjg624ls=",
 "mastery-art/guest-maelle-positive.webp": "sha256-4XR6oS4fnV0LzB/wt/oNDmfxrrLGjZTAuzOakCEJZFs=",
 "mastery-art/guest-maelle.webp": "sha256-/BJfUKJrvlo/EVoZY580/FdTxjFBwb5Frh+Vh25bolY=",
 "mastery-art/guest-mina-negative.webp": "sha256-Ac19DZHn3ie2OJMQMbHM/p9FIR/QxqOWWr3N9jK71ZE=",
 "mastery-art/guest-mina-positive.webp": "sha256-ougWqMWCIQ7TKvMDpav6J+htnQ404Zt3BvLgjbT6wqo=",
 "mastery-art/guest-mina.webp": "sha256-Xj/tjXQktRtNU4NpeP1Z4PBSIuCuZp+DfQRXaUC0B7o=",
 "mastery-art/guest-nael-negative.webp": "sha256-AuDQyAL6PLIxdXajsbaLnnKo1Nycq7x5dbLg6NSl+y4=",
 "mastery-art/guest-nael-positive.webp": "sha256-jTAcp4g/VcNUvcnCdchJcdf4yJvpeqeDRT9ZkfSoDrc=",
 "mastery-art/guest-nael.webp": "sha256-dWHk/oYHThu+AdFtHC52A51wePQ08Bs6o6qA+Nr3OFA=",
 "mastery-art/guest-oskar-negative.webp": "sha256-2JX0591any4Us/Z8LgVkcCWo0TSCnLC8DAQObUZGmkA=",
 "mastery-art/guest-oskar-positive.webp": "sha256-Rl0WnXSOBnazSebgcx9JTotCSNBTQyIuqflqirUdcYc=",
 "mastery-art/guest-oskar.webp": "sha256-5yExq+Z5b71xvkDuWd74vfUP0BNTjoNKrgns4paVjag=",
 "mastery-art/guest-paco-negative.webp": "sha256-zv0gGHTPPh/nb+1ZqH5Km8nZ272S6QXIqpEGMQzBqTs=",
 "mastery-art/guest-paco-positive.webp": "sha256-CsmceVJBfTohhDKtoOgoDP50ubECwqI92p/u8HEtbKQ=",
 "mastery-art/guest-paco.webp": "sha256-p8gFbZ/Mh06A++kwhpszind2FT9T99NU8XKj18t8BT0=",
 "mastery-art/guest-soren-negative.webp": "sha256-0/KbIVBI7kP3cliUW7K5QTP5s37vIBxPdaoQzXo4cYE=",
 "mastery-art/guest-soren-positive.webp": "sha256-HmTIRH0xryY4OJG0Y+w/Kd+JtIzZJXJEkpSUaBB2JW4=",
 "mastery-art/guest-soren.webp": "sha256-4BKS1WAivMxE/JzKtccUt2fmG7aDjyOlobKJWQVPwtY=",
 "mastery-art/guest-tess-negative.webp": "sha256-wXhmLu0O47Y4MeQZETMDSe+eRco8JgfjFeroGKi32Ls=",
 "mastery-art/guest-tess-positive.webp": "sha256-uFACgTMLBE5xiGoDV1wSduC80jhSL3tAnbHt/uPumd4=",
 "mastery-art/guest-tess.webp": "sha256-THdcybZDhvwFtTPkfo7eB1gmyji7p2ey2cxobmWRUs4=",
 "mastery-art/guest-ysee-negative.webp": "sha256-PKCnWOzI2n/iGdrxBhw+kSHj3OjppDsWXfqvl8wnhT0=",
 "mastery-art/guest-ysee-positive.webp": "sha256-3SOomSYasAozbvbUqjoFog6SJNh0qV8EVs/khS+jBWY=",
 "mastery-art/guest-ysee.webp": "sha256-oyQEx1T2QB7GZBHCuNXzRDJz8gvGAheiwYcmYYexH/Q=",
 "mastery-art/lys.webp": "sha256-Hkflkt7zcXg7b9fcDE8YrrVjKaN0m6uOXcLIWvMiXng=",
 "mastery-art/mira-dialogue.webp": "sha256-546sPhWrohJ5X4YTCKJO8OfgC4XbKfU4DeT1vdRwc0Q=",
 "mastery-art/mira-idle.webp": "sha256-EerLg6lTWSH+5fMQ1yLV49yPo4JY5Dag1x0UknP6Ikc=",
 "mastery-art/mira.webp": "sha256-WdDjxblgxqmWlT59RnZxdegI40tGdd+vfBQZROdnxOc=",
 "mastery-art/noro.webp": "sha256-c1simUlmbwPoJvWWR+BNPH7tEPhhaQHw5fXSkHO+dsk=",
 "mastery-art/norozora-dialogue.webp": "sha256-/j0UDRrytvDdZ/7+IIwCGVXpq8hZKv4kGJbmBcJMVI4=",
 "mastery-art/norozora-idle.webp": "sha256-eYSx1eKjH1JUbWpGV+yKJia6+eFjT6WloeorasA6Vsc=",
 "mastery-art/norozora.webp": "sha256-SNsMetg+TKsQoFnTbxTqiUH6Yjz5m/HUZkqQJ67Ol24=",
 "mastery-art/nox-counter.webp": "sha256-EsOeoKHYVsKiXyHrXId9316CvRhdiT+btL6yVm/mJwA=",
 "mastery-art/nox-dialogue.webp": "sha256-gbcacS8mTzXlFqhrhjs6bKTo+zPt5ivESLhg2l7gvIw=",
 "mastery-art/nox-idle.webp": "sha256-+qGVr4XG6LSFzsThDkmJujHSB1kQivQAdqEIAy4/UzM=",
 "mastery-art/nox.webp": "sha256-UT2Ue+fwP3mOBXO7esG1A9+2fBs25UFb+bJ3ulK5jnw=",
 "mastery-art/orin-dialogue.webp": "sha256-1JHPC8Gael28C0PYcs/9b1qgIrjPIXR1JjaAujddovs=",
 "mastery-art/orin-idle.webp": "sha256-rV6ol+5R0+D6zQMjcY0SDoDIhkHUmU/ny5jDhnPU7fY=",
 "mastery-art/orin.webp": "sha256-7QWMfuDqkp7J/uJlNEG5JtPePcAWvt3RMCLP4rYHw8Q=",
 "mastery-art/quiz.webp": "sha256-AXMt8P/L8DLGaexWd5JbGGK/E+47ozd5ZP4jaTKhNUA=",
 "mastery-art/recruited-seal.webp": "sha256-vuFQ77AlV7cO68p3pKMifXNTL9a5FnqLyW6jxe9adws=",
 "mastery-art/sentier-0-day-mirror.webp": "sha256-NHkMeNTvaVPnL8h2yWJjF9WBLcHbOSNqjkLdE1rztFg=",
 "mastery-art/sentier-0-day.webp": "sha256-1Ms4mEU/IApwgLDAjtegzP2PelucfZ/JC6YJRoumVI4=",
 "mastery-art/sentier-0-night-mirror.webp": "sha256-IQIsXfI6LFKVuIT+8RbYvQBntq6G4eSL42MXv+atqLo=",
 "mastery-art/sentier-0-night.webp": "sha256-bIAtrqur7K/jJvkCI9BUhGUPjfZCeoQsmx1ST3ZTXjU=",
 "mastery-art/sentier-1-day-mirror.webp": "sha256-y640BwlpsAlbkriRuysG2JjsEfGi4Fao3Uw0dFnPgG4=",
 "mastery-art/sentier-1-day.webp": "sha256-ek70dN5etc37DcCthnaLBZX+Ap2r9NP29ASQCeEC8yo=",
 "mastery-art/sentier-1-night-mirror.webp": "sha256-X5fcIkaUbF46Ah+/BBV/RoYwKKO9QPtpCD+sPRWlcIo=",
 "mastery-art/sentier-1-night.webp": "sha256-4ILlGjuCwPzElGZ3lMwn9O3mj8rPlHsdh91O3oKE/j0=",
 "mastery-art/sentier-2-day-mirror.webp": "sha256-Auloo1Jo09e8fz4EKwC0iDVnAn4oN8LDEoXT5PyxVvY=",
 "mastery-art/sentier-2-day.webp": "sha256-Im1rMHwNxiQbhFeb77GqJzxJ6DLmw1lgAumRrc/qA5o=",
 "mastery-art/sentier-2-night-mirror.webp": "sha256-i5JKgRfBMnAH6H9MPf10jLF19Jp60OjAyvO3bhp5nbo=",
 "mastery-art/sentier-2-night.webp": "sha256-KhtqFhJ/dja5WnG6TlVnhc1m7QcA7L9lF8a0cPFA348=",
 "mastery-art/sentier-3-day-mirror.webp": "sha256-47aNTZxDQB49CzgmYh2ZHrEYxqQo4hQ6Mi/k9WBIlag=",
 "mastery-art/sentier-3-day.webp": "sha256-kAAY44ilVm1+dNUKsjckfHuuS5I6t2T+yh6Pdh4Dd68=",
 "mastery-art/sentier-3-night-mirror.webp": "sha256-kCGEvpDD8regT/1XpZHFCmLpDEo2bmiH5RCnAWDTnjE=",
 "mastery-art/sentier-3-night.webp": "sha256-Vj0Asj965L5+dTx74wcN8N6HBcHHUXgZENLiNtLQYq0=",
 "mastery-art/sentier-4-day-mirror.webp": "sha256-8leq5sNQ71clqH4lv7JsqbpQMvUlVICYruGYp7CJ+Bo=",
 "mastery-art/sentier-4-day.webp": "sha256-qFh0XmoD6d/rmHCSc4lH7BL9kr1fxtYh0USmsnoZOFw=",
 "mastery-art/sentier-4-night-mirror.webp": "sha256-9fP0ChGRj1RH9E9Yd3fUGVByy2VosjDgeoJtjC3Pbvg=",
 "mastery-art/sentier-4-night.webp": "sha256-SkMjViwhx6x60XjjEHs/AfDBLgX17hA5AGY/vs0OT9k=",
 "mastery-art/sentier-5-day-mirror.webp": "sha256-2BUKRuAOkQJriiGDp5wDe6BEdDV24w03bZs2fPNsSWE=",
 "mastery-art/sentier-5-day.webp": "sha256-lO6qXreGUmnfRRP/d2qpkSKnrIx3Q46KGNhvY8WPyyU=",
 "mastery-art/sentier-5-night-mirror.webp": "sha256-ujenAjfidh/Ov/Bry7QlyAe7NH3OHC0VL4lpI6xN6Do=",
 "mastery-art/sentier-5-night.webp": "sha256-Y4mDAJNEmOT70FgEHOi3bxkIEICm6EXPjzfy3aZgiFI=",
 "mastery-art/sentier-6-day-mirror.webp": "sha256-IdlJ6kFaTndQhkHUO+ZufjD8GAXCF8ZdZIyXamvdUTw=",
 "mastery-art/sentier-6-day.webp": "sha256-0B2DCzFVQevflIaIu3Xa/pHpT1WTWcBsP8jlB/qU1pw=",
 "mastery-art/sentier-6-night-mirror.webp": "sha256-r257NCGodeuUrlpdNVp8E7ld1lkyZh0wCYvw/1kJtrw=",
 "mastery-art/sentier-6-night.webp": "sha256-ZT4JU8kdTEZfd5cv6XfgvgFbYP6spnhIUUIm1zD89Os=",
 "mastery-art/sentier-7-day-mirror.webp": "sha256-qwRSuoa/20cF0mIofpkByXsG4oaIQGmRi7F4MMl0dNI=",
 "mastery-art/sentier-7-day.webp": "sha256-8GkzVyUEnS6K2qPgiK5a1EQYyC/K/bygvjsq/8bu2CA=",
 "mastery-art/sentier-7-night-mirror.webp": "sha256-E9fCc9pdhq+X0xTWW/TPzjseArQ796kt8PNtuYZooIQ=",
 "mastery-art/sentier-7-night.webp": "sha256-kl8UwV3hl1mKcl+qHDCe1iql5Ox5e4I+Qr+VMO5ijhg=",
 "mastery-art/sentier-card-3-1.webp": "sha256-zg/TrGi9vP+opAj4sbxwWSh7Jf0B55BVRozCopcKtYU=",
 "mastery-art/sentier-card-3-2.webp": "sha256-T4Fw+7OO6xury0kTi20TyR4S/xibpDrwZPW2V+tAlbY=",
 "mastery-art/sentier-card-3-3.webp": "sha256-vpGtI8XpInHCFejEi5FlmQtuZUkewysrqoOYuR5xUJI=",
 "mastery-art/sentier-card-4-1.webp": "sha256-G9CRs0q65QWoY0o8moIv/hP+lqGCzCQoeIE7Ygx1zSo=",
 "mastery-art/sentier-card-4-2.webp": "sha256-UBDiAqyi3M/8j/Lg0EvMBzS32apjyQnnYksk13rYnac=",
 "mastery-art/sentier-card-4-3.webp": "sha256-uH+Uq1h1IMmDfhqBUZRfo0iwGg8wO5bWaPmzLfriQlQ=",
 "mastery-art/sentier-card-4-4.webp": "sha256-FrGntSqL02ywYxJszNgYVDxIXZAE6NvVNUA2L/VUNTk=",
 "mastery-art/sentier-card-5-1.webp": "sha256-clIJk+2Yu2zwx+I1k4CCt9L2nQEf6u4M2ZaLGQf7r9w=",
 "mastery-art/sentier-card-5-2.webp": "sha256-0Yw04RBf1mgBGr2h/6RGfKWQmLjNI/jEwYa8m8uzQx4=",
 "mastery-art/sentier-card-5-3.webp": "sha256-dgcLqIqpDXeQpzdVzEa+/Q0k8Dq064o0kMWM7ilFCh8=",
 "mastery-art/sentier-card-5-4.webp": "sha256-zfm85u7EslcUbfnBh66EyTZJOMcZT+RYIdAnkoTO0KU=",
 "mastery-art/sentier-card-5-5.webp": "sha256-+pOI6Vr5axiMct3AcfqjpQHUgnWnR3ZpWnqZdX+0KGU=",
 "mastery-art/sentier-card-6-1.webp": "sha256-mc1wCzNcRA17n77zgMnoRq157ezbL2QY6IjNDryiOuU=",
 "mastery-art/sentier-card-6-2.webp": "sha256-lt+f2BvOP1v8Nl7GjTtxdAs22KcLjO86wa48NWq16Yc=",
 "mastery-art/sentier-card-6-3.webp": "sha256-toFyqlBTaJpP0t2xaeKFs7ptq0g7SDNjLI38yPiccZk=",
 "mastery-art/sentier-card-6-4.webp": "sha256-4HSIYdx9uGOCQJHJXG3vaJ4vy2fJc9Wtd9LIzWMp68Y=",
 "mastery-art/sentier-card-6-5.webp": "sha256-HSztw8beH4BGnOy48hIOoXkBq9ydwv43MdNUWAmAEtM=",
 "mastery-art/sentier-card-6-6.webp": "sha256-+VLIe40PT7xjWRG4h6CwXMCk2+IIkFUi+W8DmD0PeGw=",
 "mastery-art/sentier-card.webp": "sha256-5I7v6FlOUUis9ty3PO3oNoTlO7G0CXd6YRzOe/XSLN4=",
 "mastery-art/sentier-scene-0.webp": "sha256-ZjD2hlR9lSt+Bx7A9DS/C7fbOdmVM79jjtgiYOIwECY=",
 "mastery-art/sentier-scene-1.webp": "sha256-bDnSRkS05CbAxAHlJsrBfa5TushH75qTHJT3yTK00m0=",
 "mastery-art/sentier-scene-2.webp": "sha256-odgMZIZSKHBvggHErRdc5v7GmvDVlNvSt8vSH6wUVxc=",
 "mastery-art/sentier-scene-3.webp": "sha256-A44aNyg4+F3cP6FJ8DYSh+QOkrxW1fG3SvSFEG4RO0U=",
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
 "passage-games.js": "sha256-VoQO4LF6/UhemBN+vnh41U9ikaGT9BGUb9oPz5vOauI=",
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
 "seasons.js": "sha256-ZWhhge5YqvNHbgKU/m3aqPkYV7jpBaRXmAGPwYEgyhM=",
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
 "table-games.js": "sha256-rxwjUSjFoGMmlzVJLC+FjAeokGzBnczCX+DxEc6QJ3g=",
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
