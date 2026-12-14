# Binder 33/ · Protocole B33

## Inscription des Ères au Journal

La mise en production d’une nouvelle Ère comprend son inscription dans les Chroniques du Journal de l’Expédition.

- Inscrire une seule fiche par version d’avènement dans le registre `journalEras` de `journal-chronicles.js`. Y renseigner le titre officiel, la version, le récit propre à l’Ère et la référence à sa gravure SVG originale. Utiliser le format des gravures des Chroniques, autonome et disponible hors ligne.
- Relever la date et l’heure réelles de publication dans la confirmation de déploiement. Conserver la précision de la source et le décalage horaire de Paris dans le registre. Si la date reste introuvable, laisser l’inscription en attente et documenter le point dans le compte rendu. L’horodatage du commit et celui de la régularisation sont distincts de l’avènement.
- Inclure l’inscription dans les opérations de mise en production et confirmer sa présence au jour de l’avènement. Le Journal identifie l’entrée par son type et sa version d’avènement, complète les sauvegardes qui en sont dépourvues et conserve l’entrée déjà inscrite, avec sa note éventuelle. Cette opération se limite au Journal.
- Une correction intermédiaire conserve l’Ère et ne crée aucune entrée pour la version corrective. Une régularisation reprend la version et l’horodatage de l’Ère concernée et compte pour une seule modification.

## Résolution du pari du 21 décembre 2026

- Conserver les ressources scellées et la configuration en attente dans chaque version intermédiaire.
- Seule une nouvelle déclaration officielle du Joueur, « Pari gagné » ou « Pari perdu », reçue à partir du 21 décembre 2026 à 00 h 00 en Europe/Paris (20 décembre à 23 h 00 UTC), autorise le verdict correspondant. Refuser toute déclaration prématurée ou répétée sans écrire, programmer ni mettre en attente une modification. Une citation ou un test ne constitue pas une déclaration.
- Repartir de la version effectivement publiée et contrôler son état. Récupérer le dossier privé de résolution du 21 décembre et le transmettre uniquement à `tools/resolve-sealed.py` via `--packet`, avec la déclaration comme argument. Le programme contrôle l’horodatage et l’état initial avant toute écriture. Après signature, incrémenter le correctif et le compteur d’une modification, régénérer les empreintes avec `tools/prepare-pwa.py`, certifier et publier selon le protocole habituel. Garder l’Ère et la configuration de l’autre scénario.
- Garder le dossier de résolution, les données déchiffrées et les résultats détaillés de certification hors du dépôt public et des réponses. Confirmer uniquement l’état technique et le déploiement.
