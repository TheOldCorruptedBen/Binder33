(function(r){const cast=[
 {
  "id": "ysee",
  "name": "Ysée",
  "title": "La Glaneuse",
  "hint": "Indépendante et attentive, elle préfère une observation précise à une promesse spectaculaire.",
  "scenes": [
   {
    "id": "ysee-0",
    "question": "Je remarque parfois ce que personne ne cherchait. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Un deuxième regard, pas quelqu’un qui confirme systématiquement le mien.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un relevé précis de ce qui a été vérifié et de ce qui reste à faire.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un partenaire qui me signale ses hésitations autant que ses trouvailles.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Une répartition claire du travail et des mains disponibles.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "ysee-1",
    "question": "J’aime vérifier une impression par moi-même. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Je poursuis ailleurs pendant que tu vérifies ta piste.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. Ce partage des vérifications me convient."
     },
     {
      "text": "On note les zones déjà vues et le point précis à contrôler.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Dis-moi quel coin tu reprends ; je passe au suivant.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On met nos trouvailles en commun pour comprendre ce qu’on a raté.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "ysee-2",
    "question": "Une trouvaille peut avoir plusieurs admirateurs. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Je te propose un échange, sans considérer que tu me la dois.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On compare nos critères et on consigne l’échange retenu.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Voyons si une autre trouvaille peut faire plaisir à l’un de nous.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Essayons un échange maintenant, quitte à proposer autre chose si ça ne convient pas.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "ysee-3",
    "question": "Je travaille mieux quand je choisis ma piste. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "Chacun choisit une zone ; on partage ensuite nos découvertes.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "On estime le temps nécessaire pour chaque zone avant de répartir.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Prenons les zones encore inconnues et avançons.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Deux étagères, deux personnes : pour une fois, les chiffres nous aident.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "ysee-4",
    "question": "Les annonces spectaculaires me rendent prudente. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Je demande à voir ce qui justifie cette annonce.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Demandons la référence exacte et ce qui a déjà été vérifié.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Allons regarder : on pourra toujours repartir.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Demandons ce qu’elle a d’exceptionnel, à part l’adjectif.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "ysee-5",
    "question": "Je peux me tromper, comme tout le monde. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Montre-moi le détail : on le vérifie ensemble.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Indique la source et la ligne concernée, je contrôle.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Sans fanfare. Mes erreurs savent déjà très bien se faire remarquer.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-le sans me mettre en scène devant les autres.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "ysee-6",
    "question": "Une boîte vide peut quand même apprendre quelque chose. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Je change d’angle avant de changer d’objectif.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Reprenons notre relevé pour voir quelle piste n’a pas été testée.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "On vérifie d’abord que tout le monde souhaite continuer.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Je dis ce que je peux encore faire, sans promettre davantage.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "ysee-7",
    "question": "Un regard neuf ne suit pas toujours les habitudes. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Laissons-lui une boîte à explorer à sa manière, avec de l’aide s’il en demande.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "On lui montre la méthode, puis on vérifie ensemble son premier essai.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Demandons-lui ce qu’il souhaite apprendre avant de lui attribuer un rôle.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Invitons-le à proposer une méthode ; son regard neuf peut nous servir.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "ysee-8",
    "question": "Je préfère observer avant de conclure. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On examine quelques cartes avant de parler du lot entier.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Définissons un échantillon et les critères qui rendraient le lot intéressant.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Un petit échantillon nous permettra de tester notre intuition.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On vérifie l’état des cartes et les conditions de retour.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "ysee-9",
    "question": "Je tiens à savoir où commence la liberté de chacun. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Ce qu’on cherche chacun et ce qu’on souhaite garder.",
      "score": 2,
      "reaction": "Tu me laisses ma place. Voilà qui me donne envie de venir. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Les critères de recherche et les étapes de vérification.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Le trajet, le retour et la façon de prévenir en cas d’imprévu.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Un objectif exigeant, qu’on sera fiers d’avoir atteint.",
      "score": -1,
      "reaction": "Je préfère qu’on revoie notre façon de travailler. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "garin",
  "name": "Garin",
  "title": "Le Grand Connaisseur",
  "hint": "Fier de son expérience, il aime les défis concrets. La flatterie vague ne lui prouve rien.",
  "scenes": [
   {
    "id": "garin-0",
    "question": "J’ai quelques années de fouille derrière moi. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Montre-moi comment tu repères les trouvailles que les autres ratent.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui ose essayer une piste, puis me dit ce qu’il en tire.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Une répartition claire du travail et des mains disponibles.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Quelqu’un qui partage ses découvertes, même quand elles ne lui servent pas.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "garin-1",
    "question": "Tu serais surpris de ce que je peux encore repérer. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Comparons nos observations : montre-moi ce que j’ai laissé passer.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! Ce partage des vérifications me convient."
     },
     {
      "text": "Essaie ton idée ; je tente une autre zone.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On met nos trouvailles en commun pour comprendre ce qu’on a raté.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On note les zones déjà vues et le point précis à contrôler.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "garin-2",
    "question": "Je ne manque pas d’arguments quand une carte me plaît. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Proposons chacun un échange assez convaincant pour donner envie à l’autre.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Essayons un échange maintenant, quitte à proposer autre chose si ça ne convient pas.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On compare nos critères et on consigne l’échange retenu.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On peut négocier sans convoquer un conseil de guerre pour une carte.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "garin-3",
    "question": "Les boîtes faciles, tout le monde sait les fouiller. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "Prends l’étagère la plus difficile ; je m’occupe de l’autre.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "Prenons les zones encore inconnues et avançons.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Deux étagères, deux personnes : pour une fois, les chiffres nous aident.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On choisit une répartition qui ne laisse pas tout le rangement au dernier.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "garin-4",
    "question": "On me promet souvent des merveilles. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Vérifions si la trouvaille est à la hauteur de sa réputation.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Allons regarder : on pourra toujours repartir.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Demandons ce qu’elle a d’exceptionnel, à part l’adjectif.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Vérifions aussi si l’offre est honnête pour tout le monde.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "garin-5",
    "question": "Je respecte une objection quand elle est solide. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Expose ton raisonnement : je saurai reconnaître une bonne démonstration.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-le franchement, on corrige et on reprend la route.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-le sans me mettre en scène devant les autres.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "À l’écart et avec les éléments nécessaires pour vérifier.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "garin-6",
    "question": "Il reste toujours une boîte que personne n’a su exploiter. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Choisissons une boîte réputée impossible, pour voir.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Choisissons une piste que personne n’a encore osé tenter.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Je dis ce que je peux encore faire, sans promettre davantage.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Testons une autre manière de repérer les références.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "garin-7",
    "question": "Un débutant a parfois besoin d’un exemple. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Qu’il commence par observer nos méthodes, puis qu’il essaie de nous surprendre.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Qu’il essaie lui-même ; on reste assez près pour l’aider.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Invitons-le à proposer une méthode ; son regard neuf peut nous servir.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une personne disponible à ses côtés, sans lui retirer toute initiative.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "garin-8",
    "question": "Tout le monde prétend reconnaître une bonne affaire. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "Tu annonces une bonne affaire ? Fais-moi la démonstration.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! On sait sur quoi reposera notre décision."
     },
     {
      "text": "Regardons quelques cartes et prenons une décision.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On vérifie l’état des cartes et les conditions de retour.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On examine quelques cartes avant de parler du lot entier.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "garin-9",
    "question": "Je n’ai pas envie de raconter une exploration sans relief. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Un objectif exigeant, qu’on sera fiers d’avoir atteint.",
      "score": 2,
      "reaction": "Un défi concret. Ça me parle ! Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Notre premier point de rendez-vous ; le reste pourra évoluer.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Ce qu’on cherche chacun et ce qu’on souhaite garder.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Le droit de dire qu’on ne sait pas ou qu’on préfère s’arrêter.",
      "score": -1,
      "reaction": "Je ne suis pas venu pour entendre des promesses creuses. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "mina",
  "name": "Mina",
  "title": "La Première Escale",
  "hint": "Elle manque d’assurance, mais déteste qu’on décide à sa place. Un cadre rassurant l’aide à essayer.",
  "scenes": [
   {
    "id": "mina-0",
    "question": "Je n’ai pas encore fait beaucoup de sorties en groupe. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Un partenaire qui me signale ses hésitations autant que ses trouvailles.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un accord où chacun peut dire ce qu’il attend et ce qu’il peut offrir.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui partage ses découvertes, même quand elles ne lui servent pas.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Un relevé précis de ce qui a été vérifié et de ce qui reste à faire.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "mina-1",
    "question": "Il m’arrive de douter même quand j’ai une piste. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "On regarde ensemble la première poignée, puis tu continues si tu le souhaites.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. Ce partage des vérifications me convient."
     },
     {
      "text": "On partage le travail restant aussi équitablement que possible.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On note les zones déjà vues et le point précis à contrôler.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Essaie ton idée ; je tente une autre zone.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "mina-2",
    "question": "Je n’aime pas décevoir quelqu’un pour une trouvaille. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "On prend le temps de dire pourquoi cette carte compte pour chacun.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On cherche un échange que chacun pourra accepter sans regret.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Essayons un échange maintenant, quitte à proposer autre chose si ça ne convient pas.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On peut négocier sans convoquer un conseil de guerre pour une carte.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "mina-3",
    "question": "Je perds mes moyens quand il faut tout finir très vite. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "On fixe un petit objectif réalisable avant la fermeture.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "On choisit une répartition qui ne laisse pas tout le rangement au dernier.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Deux étagères, deux personnes : pour une fois, les chiffres nous aident.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On respecte le temps annoncé et on ne promet pas de finir l’impossible.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "mina-4",
    "question": "J’ai peur de m’engager trop tôt. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "On peut aller voir sans s’engager à acheter.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Vérifions aussi si l’offre est honnête pour tout le monde.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Je réserve mon jugement tant que je n’ai rien vu.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Qu’est-ce qu’on pourrait vérifier pour savoir si l’annonce tient debout ?",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "mina-5",
    "question": "Je préfère qu’on me laisse comprendre mes erreurs. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Dis-le-moi à l’écart, puis laisse-moi essayer de corriger.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-le sans me mettre en scène devant les autres.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "À l’écart et avec les éléments nécessaires pour vérifier.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Montre-moi ce qui ne colle pas : on peut améliorer la méthode.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "mina-6",
    "question": "Je ne sais pas toujours dire que je suis fatiguée. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Faisons une courte pause ; on décidera ensuite de la suite.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "On vérifie d’abord que tout le monde souhaite continuer.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Testons une autre manière de repérer les références.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On fait le point sur la fatigue avant de poursuivre.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "mina-7",
    "question": "Je me souviens très bien de ma première fouille. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Donnons-lui une tâche simple et la possibilité de poser ses questions.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "On lui donne une part réelle du travail et des découvertes.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une personne disponible à ses côtés, sans lui retirer toute initiative.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Laissons-lui une boîte à explorer à sa manière, avec de l’aide s’il en demande.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "mina-8",
    "question": "Je connais mal certaines collections. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On peut demander un exemple et prendre le temps de comprendre.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On clarifie les conditions et on évite de profiter d’une méprise.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On examine quelques cartes avant de parler du lot entier.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Tu annonces une bonne affaire ? Fais-moi la démonstration.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "mina-9",
    "question": "Je préfère annoncer mes limites avant de partir. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Le droit de dire qu’on ne sait pas ou qu’on préfère s’arrêter.",
      "score": 2,
      "reaction": "Je crois que je peux essayer avec toi. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "La répartition des frais et des trouvailles, avant qu’ils posent problème.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Un objectif exigeant, qu’on sera fiers d’avoir atteint.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Qui fait quoi, combien on peut dépenser et quand on repart.",
      "score": -1,
      "reaction": "Là, je ne me sens pas vraiment à ma place. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "oskar",
  "name": "Oskar",
  "title": "Les Mains Sûres",
  "hint": "Peu bavard, il juge les propositions à leur utilité. Il n’aime ni les détours ni les belles promesses.",
  "scenes": [
   {
    "id": "oskar-0",
    "question": "Je viens pour faire avancer la recherche. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Une répartition claire du travail et des mains disponibles.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Une personne qui tient ses engagements et annonce ses limites.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un relevé précis de ce qui a été vérifié et de ce qui reste à faire.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Quelqu’un qui ose essayer une piste, puis me dit ce qu’il en tire.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "oskar-1",
    "question": "Refaire trois fois la même boîte n’est pas mon loisir préféré. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Dis-moi quel coin tu reprends ; je passe au suivant.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. Ce partage des vérifications me convient."
     },
     {
      "text": "Précise ce que tu souhaites vérifier ; je te laisse le faire.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Essaie ton idée ; je tente une autre zone.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Regarde donc. Mon immense talent a peut-être oublié ce coin.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "oskar-2",
    "question": "Une carte ne devrait pas nous prendre toute la soirée. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Un échange de valeur comparable, ou chacun garde sa trouvaille.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Je te fais une proposition précise, à laquelle tu restes libre de répondre.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On peut négocier sans convoquer un conseil de guerre pour une carte.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On cherche un échange que chacun pourra accepter sans regret.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "oskar-3",
    "question": "Je n’ai que deux mains, comme toi. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "Une étagère chacun, et on laisse le rangement propre.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "On respecte le temps annoncé et on ne promet pas de finir l’impossible.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On choisit une répartition qui ne laisse pas tout le rangement au dernier.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Essayons un tri rapide sur un petit groupe, puis adaptons-nous.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "oskar-4",
    "question": "Exceptionnel n’est pas une référence de catalogue. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Une référence et un prix. Après, on verra.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Je réserve mon jugement tant que je n’ai rien vu.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Qu’est-ce qu’on pourrait vérifier pour savoir si l’annonce tient debout ?",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Vérifions d’abord où l’on va et dans quelles conditions.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "oskar-5",
    "question": "Une erreur se corrige plus vite qu’un débat sur l’erreur. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Dis-moi quelle ligne est fausse et on la corrige.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. Voilà comment une correction peut rester utile."
     },
     {
      "text": "À l’écart et avec les éléments nécessaires pour vérifier.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Montre-moi ce qui ne colle pas : on peut améliorer la méthode.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Préviens-moi discrètement, surtout si l’erreur peut nuire à quelqu’un.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "oskar-6",
    "question": "J’aime terminer ce que j’ai commencé. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "On termine la boîte en cours avant de changer de méthode.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Je dis ce que je peux encore faire, sans promettre davantage.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "On fait le point sur la fatigue avant de poursuivre.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Je change d’angle avant de changer d’objectif.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "oskar-7",
    "question": "On peut apprendre en faisant un travail utile. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Une tâche utile, bien expliquée, avec une personne disponible pour l’aider.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Demandons-lui ce qu’il souhaite apprendre avant de lui attribuer un rôle.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Laissons-lui une boîte à explorer à sa manière, avec de l’aide s’il en demande.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Qu’il commence par observer nos méthodes, puis qu’il essaie de nous surprendre.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "oskar-8",
    "question": "Un lot reste un achat, même quand son vendeur parle bien. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On vérifie le contenu et le coût avant de décider.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On demande des conditions claires et on s’y tient si on accepte.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Tu annonces une bonne affaire ? Fais-moi la démonstration.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On peut demander un exemple et prendre le temps de comprendre.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "oskar-9",
    "question": "Les règles simples évitent les longues discussions. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Qui fait quoi, combien on peut dépenser et quand on repart.",
      "score": 2,
      "reaction": "Clair et utile. Ça me va. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Ce que chacun s’engage réellement à faire.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Le droit de dire qu’on ne sait pas ou qu’on préfère s’arrêter.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Comment faire profiter le groupe de ce qu’on découvrira.",
      "score": -1,
      "reaction": "Beaucoup de paroles pour peu de résultat. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "nael",
  "name": "Naël",
  "title": "Le Lien Facile",
  "hint": "Il aime faire circuler les découvertes et inclure les autres. Une compétition qui isole la table l’ennuie.",
  "scenes": [
   {
    "id": "nael-0",
    "question": "J’aime les sorties où chacun repart avec une histoire. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Quelqu’un qui partage ses découvertes, même quand elles ne lui servent pas.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un accord où chacun peut dire ce qu’il attend et ce qu’il peut offrir.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui ose essayer une piste, puis me dit ce qu’il en tire.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Quelqu’un qui admet ne pas avoir un détecteur de miracles dans sa poche.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "nael-1",
    "question": "Deux personnes ne repèrent pas forcément les mêmes choses. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "On met nos trouvailles en commun pour comprendre ce qu’on a raté.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. Ce partage des vérifications me convient."
     },
     {
      "text": "On partage le travail restant aussi équitablement que possible.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Regarde donc. Mon immense talent a peut-être oublié ce coin.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Précise ce que tu souhaites vérifier ; je te laisse le faire.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "nael-2",
    "question": "Une découverte peut faire plaisir à plusieurs personnes. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Voyons si une autre trouvaille peut faire plaisir à l’un de nous.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On cherche un échange que chacun pourra accepter sans regret.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Je te fais une proposition précise, à laquelle tu restes libre de répondre.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Cherchons un échange différent avant de conclure qu’on ne peut pas s’entendre.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "nael-3",
    "question": "J’ai encore des connaissances dans le quartier. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "On demande qui aurait envie de nous aider à terminer ensemble.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "On choisit une répartition qui ne laisse pas tout le rangement au dernier.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On respecte le temps annoncé et on ne promet pas de finir l’impossible.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Essayons un tri rapide sur un petit groupe, puis adaptons-nous.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "nael-4",
    "question": "Les habitués en savent souvent plus que l’affiche. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Demandons aux habitués ce qu’ils en pensent.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Vérifions aussi si l’offre est honnête pour tout le monde.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Qu’est-ce qu’on pourrait vérifier pour savoir si l’annonce tient debout ?",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Vérifions d’abord où l’on va et dans quelles conditions.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "nael-5",
    "question": "Une erreur partagée peut devenir une leçon pour tous. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Parlons-en ensemble pour que personne ne reproduise l’erreur.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-le sans me mettre en scène devant les autres.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Préviens-moi discrètement, surtout si l’erreur peut nuire à quelqu’un.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Montre-moi le détail : on le vérifie ensemble.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "nael-6",
    "question": "Parfois, les idées reviennent en parlant. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Une pause ensemble pourrait nous redonner des idées.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "On vérifie d’abord que tout le monde souhaite continuer.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Je change d’angle avant de changer d’objectif.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Choisissons une boîte réputée impossible, pour voir.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "nael-7",
    "question": "Une nouvelle personne ne doit pas rester au bord de la table. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "On lui présente chacun et on lui garde une place dans la discussion.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "On lui donne une part réelle du travail et des découvertes.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Qu’il commence par observer nos méthodes, puis qu’il essaie de nous surprendre.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Donnons-lui une tâche simple et la possibilité de poser ses questions.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "nael-8",
    "question": "Je préfère plusieurs regards à une seule certitude. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "Demandons plusieurs avis autour de la table.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On clarifie les conditions et on évite de profiter d’une méprise.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On peut demander un exemple et prendre le temps de comprendre.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On vérifie le contenu et le coût avant de décider.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "nael-9",
    "question": "Une équipe ne se résume pas à un inventaire commun. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Comment faire profiter le groupe de ce qu’on découvrira.",
      "score": 2,
      "reaction": "On fera une bonne équipe si chacun garde sa place. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "La répartition des frais et des trouvailles, avant qu’ils posent problème.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Qui fait quoi, combien on peut dépenser et quand on repart.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Les critères de recherche et les étapes de vérification.",
      "score": -1,
      "reaction": "J’ai l’impression que tu oublies les autres. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "soren",
  "name": "Soren",
  "title": "Le Cartographe des Détails",
  "hint": "Méthodique, il aime les critères vérifiables et les étapes annoncées. L’improvisation sans repères le fatigue.",
  "scenes": [
   {
    "id": "soren-0",
    "question": "Je commence toujours par définir ce que je cherche. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Un relevé précis de ce qui a été vérifié et de ce qui reste à faire.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un deuxième regard, pas quelqu’un qui confirme systématiquement le mien.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui admet ne pas avoir un détecteur de miracles dans sa poche.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Un accord où chacun peut dire ce qu’il attend et ce qu’il peut offrir.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "soren-1",
    "question": "J’ai déjà vu une boîte contrôlée trois fois et une autre oubliée. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "On note les zones déjà vues et le point précis à contrôler.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. Ce partage des vérifications me convient."
     },
     {
      "text": "Je poursuis ailleurs pendant que tu vérifies ta piste.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On partage le travail restant aussi équitablement que possible.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Précise ce que tu souhaites vérifier ; je te laisse le faire.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "soren-2",
    "question": "Les désaccords viennent souvent de critères différents. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "On compare nos critères et on consigne l’échange retenu.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Je te propose un échange, sans considérer que tu me la dois.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Je te fais une proposition précise, à laquelle tu restes libre de répondre.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Cherchons un échange différent avant de conclure qu’on ne peut pas s’entendre.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "soren-3",
    "question": "Un horaire peut servir à autre chose qu’à paniquer. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "On estime le temps nécessaire pour chaque zone avant de répartir.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "Chacun choisit une zone ; on partage ensuite nos découvertes.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Essayons un tri rapide sur un petit groupe, puis adaptons-nous.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On respecte la fermeture et on demande si on peut revenir.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "soren-4",
    "question": "Un mot précis vaut mieux que trois superlatifs. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Demandons la référence exacte et ce qui a déjà été vérifié.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Je demande à voir ce qui justifie cette annonce.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Vérifions d’abord où l’on va et dans quelles conditions.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Vérifions si la trouvaille est à la hauteur de sa réputation.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "soren-5",
    "question": "Je préfère une source à une impression. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Indique la source et la ligne concernée, je contrôle.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Montre-moi le détail : on le vérifie ensemble.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Expose ton raisonnement : je saurai reconnaître une bonne démonstration.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-le-moi à l’écart, puis laisse-moi essayer de corriger.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "soren-6",
    "question": "Quand une méthode échoue, je regarde ce qu’elle a réellement couvert. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Reprenons notre relevé pour voir quelle piste n’a pas été testée.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Je change d’angle avant de changer d’objectif.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Choisissons une boîte réputée impossible, pour voir.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Faisons une courte pause ; on décidera ensuite de la suite.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "soren-7",
    "question": "Une procédure comprise vaut mieux qu’une procédure récitée. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "On lui montre la méthode, puis on vérifie ensemble son premier essai.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Laissons-lui une boîte à explorer à sa manière, avec de l’aide s’il en demande.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Donnons-lui une tâche simple et la possibilité de poser ses questions.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une tâche utile, bien expliquée, avec une personne disponible pour l’aider.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "soren-8",
    "question": "Je n’examine pas un lot entier au hasard. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "Définissons un échantillon et les critères qui rendraient le lot intéressant.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On examine quelques cartes avant de parler du lot entier.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On vérifie le contenu et le coût avant de décider.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Demandons plusieurs avis autour de la table.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "soren-9",
    "question": "Je voyage léger, mais pas sans repères. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Les critères de recherche et les étapes de vérification.",
      "score": 2,
      "reaction": "Il y a une méthode derrière ta proposition. Très bien. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Ce qu’on cherche chacun et ce qu’on souhaite garder.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Comment faire profiter le groupe de ce qu’on découvrira.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Notre premier point de rendez-vous ; le reste pourra évoluer.",
      "score": -1,
      "reaction": "Sans repère, je préfère ne pas m’engager. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "tess",
  "name": "Tess",
  "title": "Le Premier Pas",
  "hint": "Elle aime tenter une piste concrète et pouvoir changer de cap. Attendre une certitude parfaite la décourage.",
  "scenes": [
   {
    "id": "tess-0",
    "question": "Je préfère une piste essayée à cinq pistes promises. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Quelqu’un qui ose essayer une piste, puis me dit ce qu’il en tire.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui propose une idée testable, même un peu inhabituelle.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un accord où chacun peut dire ce qu’il attend et ce qu’il peut offrir.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Une personne qui tient ses engagements et annonce ses limites.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "tess-1",
    "question": "On saura vite si ton idée tient debout. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Essaie ton idée ; je tente une autre zone.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! Ce partage des vérifications me convient."
     },
     {
      "text": "Comparons deux méthodes sur une petite poignée de cartes.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Précise ce que tu souhaites vérifier ; je te laisse le faire.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Prends ton temps ; je vérifie qu’on ne gêne ni le passage ni le rangement.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "tess-2",
    "question": "Une première proposition n’est pas une obligation de conclure. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Essayons un échange maintenant, quitte à proposer autre chose si ça ne convient pas.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Cherchons un échange différent avant de conclure qu’on ne peut pas s’entendre.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On pose les cartes à l’abri avant de discuter d’un échange.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Je te propose un échange, sans considérer que tu me la dois.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "tess-3",
    "question": "J’ai encore envie de voir ce qui nous est inconnu. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "Prenons les zones encore inconnues et avançons.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "Essayons un tri rapide sur un petit groupe, puis adaptons-nous.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On respecte la fermeture et on demande si on peut revenir.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Chacun choisit une zone ; on partage ensuite nos découvertes.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "tess-4",
    "question": "Je n’ai jamais trouvé de carte en restant devant l’entrée. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Allons regarder : on pourra toujours repartir.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Qu’est-ce qu’on pourrait vérifier pour savoir si l’annonce tient debout ?",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Je demande à voir ce qui justifie cette annonce.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Vérifions si la trouvaille est à la hauteur de sa réputation.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "tess-5",
    "question": "Je ne vais pas me vexer pour une correction. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Dis-le franchement, on corrige et on reprend la route.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! Voilà comment une correction peut rester utile."
     },
     {
      "text": "Montre-moi ce qui ne colle pas : on peut améliorer la méthode.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Expose ton raisonnement : je saurai reconnaître une bonne démonstration.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-le-moi à l’écart, puis laisse-moi essayer de corriger.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "tess-6",
    "question": "L’ennui arrive avant la fatigue quand on ne change rien. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Choisissons une piste que personne n’a encore osé tenter.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Testons une autre manière de repérer les références.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Faisons une courte pause ; on décidera ensuite de la suite.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On termine la boîte en cours avant de changer de méthode.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "tess-7",
    "question": "Un novice peut essayer sans qu’on lui tienne chaque carte. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Qu’il essaie lui-même ; on reste assez près pour l’aider.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Invitons-le à proposer une méthode ; son regard neuf peut nous servir.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une tâche utile, bien expliquée, avec une personne disponible pour l’aider.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On lui présente chacun et on lui garde une place dans la discussion.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "tess-8",
    "question": "La réflexion doit finir par produire une décision. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "Regardons quelques cartes et prenons une décision.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! On sait sur quoi reposera notre décision."
     },
     {
      "text": "Un petit échantillon nous permettra de tester notre intuition.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Demandons plusieurs avis autour de la table.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Définissons un échantillon et les critères qui rendraient le lot intéressant.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "tess-9",
    "question": "Je n’ai pas besoin de connaître la fin avant de commencer. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Notre premier point de rendez-vous ; le reste pourra évoluer.",
      "score": 2,
      "reaction": "Voilà, on essaie quelque chose ! Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Une première méthode et ce qui nous ferait décider d’en changer.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Les critères de recherche et les étapes de vérification.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Ce qu’on cherche. Pour sauver le monde, on verra après le déjeuner.",
      "score": -1,
      "reaction": "À force d’attendre, on va surtout découvrir la fermeture. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "brune",
  "name": "Brune",
  "title": "Le Sourire en Coin",
  "hint": "Elle apprécie la franchise et l’autodérision. Elle repère vite ceux qui transforment chaque échange en discours.",
  "scenes": [
   {
    "id": "brune-0",
    "question": "J’ai laissé mon détecteur de miracles à la maison. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Quelqu’un qui admet ne pas avoir un détecteur de miracles dans sa poche.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Une répartition claire du travail et des mains disponibles.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Une personne qui tient ses engagements et annonce ses limites.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Quelqu’un qui propose une idée testable, même un peu inhabituelle.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "brune-1",
    "question": "Mes certitudes sont solides, surtout jusqu’à leur prochaine erreur. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Regarde donc. Mon immense talent a peut-être oublié ce coin.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. Ce partage des vérifications me convient."
     },
     {
      "text": "Dis-moi quel coin tu reprends ; je passe au suivant.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Comparons deux méthodes sur une petite poignée de cartes.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Prends ton temps ; je vérifie qu’on ne gêne ni le passage ni le rangement.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "brune-2",
    "question": "Nous pouvons rester civilisés même devant un bout de carton. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "On peut négocier sans convoquer un conseil de guerre pour une carte.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Un échange de valeur comparable, ou chacun garde sa trouvaille.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On pose les cartes à l’abri avant de discuter d’un échange.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Je te propose un échange, sans considérer que tu me la dois.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "brune-3",
    "question": "La fermeture a rarement accepté de négocier avec moi. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "Deux étagères, deux personnes : pour une fois, les chiffres nous aident.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "Une étagère chacun, et on laisse le rangement propre.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Chacun choisit une zone ; on partage ensuite nos découvertes.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Prends l’étagère la plus difficile ; je m’occupe de l’autre.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "brune-4",
    "question": "Je me méfie des merveilles vendues à la douzaine. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Demandons ce qu’elle a d’exceptionnel, à part l’adjectif.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Une référence et un prix. Après, on verra.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Vérifions si la trouvaille est à la hauteur de sa réputation.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On peut aller voir sans s’engager à acheter.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "brune-5",
    "question": "J’ai déjà une collection d’erreurs, inutile de les encadrer. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Sans fanfare. Mes erreurs savent déjà très bien se faire remarquer.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-moi quelle ligne est fausse et on la corrige.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-le-moi à l’écart, puis laisse-moi essayer de corriger.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Parlons-en ensemble pour que personne ne reproduise l’erreur.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "brune-6",
    "question": "Mes bonnes idées prennent parfois un jour de congé. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Une pause. Même mes mauvaises idées ont besoin de reprendre leur souffle.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "On termine la boîte en cours avant de changer de méthode.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Une pause ensemble pourrait nous redonner des idées.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Reprenons notre relevé pour voir quelle piste n’a pas été testée.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "brune-7",
    "question": "J’ai moi aussi commencé par poser des questions évidentes. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Une vraie place, et le droit de poser une question sans subir une conférence.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Une tâche utile, bien expliquée, avec une personne disponible pour l’aider.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On lui présente chacun et on lui garde une place dans la discussion.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On lui montre la méthode, puis on vérifie ensemble son premier essai.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "brune-8",
    "question": "Le vendeur offre les adjectifs ; les cartes sont payantes. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On regarde le lot ; les superlatifs ne sont pas inclus dans le prix.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On vérifie le contenu et le coût avant de décider.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Définissons un échantillon et les critères qui rendraient le lot intéressant.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Regardons quelques cartes et prenons une décision.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "brune-9",
    "question": "Je réserve les grands discours aux tables qui ne peuvent pas fuir. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Ce qu’on cherche. Pour sauver le monde, on verra après le déjeuner.",
      "score": 2,
      "reaction": "Une proposition qui tient debout. Journée historique. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Qui fait quoi, combien on peut dépenser et quand on repart.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Notre premier point de rendez-vous ; le reste pourra évoluer.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "La répartition des frais et des trouvailles, avant qu’ils posent problème.",
      "score": -1,
      "reaction": "Tu l’avais répétée devant un miroir, celle-là ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "ivo",
  "name": "Ivo",
  "title": "Le Juste Partage",
  "hint": "Généreux mais attentif à la réciprocité, il veut des accords explicites qui ne laissent personne sur le côté.",
  "scenes": [
   {
    "id": "ivo-0",
    "question": "Je fais attention aux gens qui portent les sacs autant qu’aux cartes dedans. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Un accord où chacun peut dire ce qu’il attend et ce qu’il peut offrir.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui partage ses découvertes, même quand elles ne lui servent pas.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui propose une idée testable, même un peu inhabituelle.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Quelqu’un qui signale un problème avant qu’il ne devienne dangereux.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "ivo-1",
    "question": "L’effort se partage aussi, pas seulement les trouvailles. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "On partage le travail restant aussi équitablement que possible.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. Ce partage des vérifications me convient."
     },
     {
      "text": "On met nos trouvailles en commun pour comprendre ce qu’on a raté.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Prends ton temps ; je vérifie qu’on ne gêne ni le passage ni le rangement.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Je poursuis ailleurs pendant que tu vérifies ta piste.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "ivo-2",
    "question": "Un accord est bon quand personne ne le regrette en silence. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "On cherche un échange que chacun pourra accepter sans regret.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Voyons si une autre trouvaille peut faire plaisir à l’un de nous.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Je te propose un échange, sans considérer que tu me la dois.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Proposons chacun un échange assez convaincant pour donner envie à l’autre.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "ivo-3",
    "question": "La personne la plus serviable ne doit pas toujours finir seule. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "On choisit une répartition qui ne laisse pas tout le rangement au dernier.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "On demande qui aurait envie de nous aider à terminer ensemble.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Prends l’étagère la plus difficile ; je m’occupe de l’autre.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On fixe un petit objectif réalisable avant la fermeture.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "ivo-4",
    "question": "Une bonne affaire ne demande pas forcément une victime. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Vérifions aussi si l’offre est honnête pour tout le monde.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Demandons aux habitués ce qu’ils en pensent.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "On peut aller voir sans s’engager à acheter.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une référence et un prix. Après, on verra.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "ivo-5",
    "question": "On peut corriger sans rabaisser. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Dis-le sans me mettre en scène devant les autres.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Parlons-en ensemble pour que personne ne reproduise l’erreur.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-moi quelle ligne est fausse et on la corrige.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Indique la source et la ligne concernée, je contrôle.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "ivo-6",
    "question": "Tout le monde n’a pas les mêmes réserves d’énergie. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "On vérifie d’abord que tout le monde souhaite continuer.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Une pause ensemble pourrait nous redonner des idées.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Reprenons notre relevé pour voir quelle piste n’a pas été testée.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Choisissons une piste que personne n’a encore osé tenter.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "ivo-7",
    "question": "Inviter quelqu’un n’est pas lui confier les tâches ingrates. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "On lui donne une part réelle du travail et des découvertes.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "On lui présente chacun et on lui garde une place dans la discussion.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On lui montre la méthode, puis on vérifie ensemble son premier essai.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Qu’il essaie lui-même ; on reste assez près pour l’aider.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "ivo-8",
    "question": "Une méprise n’est pas une occasion à exploiter. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On clarifie les conditions et on évite de profiter d’une méprise.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Demandons plusieurs avis autour de la table.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "Regardons quelques cartes et prenons une décision.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On regarde le lot ; les superlatifs ne sont pas inclus dans le prix.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "ivo-9",
    "question": "Je préfère parler des frais avant qu’ils deviennent une rancœur. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "La répartition des frais et des trouvailles, avant qu’ils posent problème.",
      "score": 2,
      "reaction": "Personne n’est lésé. Je peux m’engager là-dessus. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Comment faire profiter le groupe de ce qu’on découvrira.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Ce qu’on cherche. Pour sauver le monde, on verra après le déjeuner.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Ce que chacun s’engage réellement à faire.",
      "score": -1,
      "reaction": "Cet accord me paraît un peu trop à sens unique. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "leonie",
  "name": "Léonie",
  "title": "La Parole Tenue",
  "hint": "Exigeante et réservée, elle respecte les engagements précis. Elle n’apprécie pas qu’on parle pour elle.",
  "scenes": [
   {
    "id": "leonie-0",
    "question": "Je donne ma parole avec mesure. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Une personne qui tient ses engagements et annonce ses limites.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Une répartition claire du travail et des mains disponibles.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui signale un problème avant qu’il ne devienne dangereux.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Un deuxième regard, pas quelqu’un qui confirme systématiquement le mien.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "leonie-1",
    "question": "Je n’aime pas qu’on transforme une préférence en ordre. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Précise ce que tu souhaites vérifier ; je te laisse le faire.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. Ce partage des vérifications me convient."
     },
     {
      "text": "Dis-moi quel coin tu reprends ; je passe au suivant.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Je poursuis ailleurs pendant que tu vérifies ta piste.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Comparons nos observations : montre-moi ce que j’ai laissé passer.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "leonie-2",
    "question": "Une proposition m’intéresse quand elle me laisse réellement répondre. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Je te fais une proposition précise, à laquelle tu restes libre de répondre.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Un échange de valeur comparable, ou chacun garde sa trouvaille.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Proposons chacun un échange assez convaincant pour donner envie à l’autre.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On prend le temps de dire pourquoi cette carte compte pour chacun.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "leonie-3",
    "question": "Je n’annonce pas un résultat que je ne peux pas garantir. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "On respecte le temps annoncé et on ne promet pas de finir l’impossible.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "Une étagère chacun, et on laisse le rangement propre.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On fixe un petit objectif réalisable avant la fermeture.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On demande qui aurait envie de nous aider à terminer ensemble.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "leonie-4",
    "question": "Je peux attendre avant de porter un jugement. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Je réserve mon jugement tant que je n’ai rien vu.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Une référence et un prix. Après, on verra.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Demandons aux habitués ce qu’ils en pensent.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Demandons la référence exacte et ce qui a déjà été vérifié.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "leonie-5",
    "question": "La discrétion facilite les corrections. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "À l’écart et avec les éléments nécessaires pour vérifier.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-moi quelle ligne est fausse et on la corrige.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Parlons-en ensemble pour que personne ne reproduise l’erreur.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Indique la source et la ligne concernée, je contrôle.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "leonie-6",
    "question": "Savoir s’arrêter fait aussi partie d’un engagement tenu. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Je dis ce que je peux encore faire, sans promettre davantage.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "On termine la boîte en cours avant de changer de méthode.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Reprenons notre relevé pour voir quelle piste n’a pas été testée.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Choisissons une piste que personne n’a encore osé tenter.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "leonie-7",
    "question": "Je préfère demander avant d’attribuer un rôle. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Demandons-lui ce qu’il souhaite apprendre avant de lui attribuer un rôle.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Une tâche utile, bien expliquée, avec une personne disponible pour l’aider.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Qu’il essaie lui-même ; on reste assez près pour l’aider.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une vraie place, et le droit de poser une question sans subir une conférence.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "leonie-8",
    "question": "Un accord flou finit souvent par décevoir tout le monde. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On demande des conditions claires et on s’y tient si on accepte.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On vérifie le contenu et le coût avant de décider.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On regarde le lot ; les superlatifs ne sont pas inclus dans le prix.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On clarifie les conditions et on évite de profiter d’une méprise.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "leonie-9",
    "question": "Un engagement vaut ce que l’on fait ensuite. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Ce que chacun s’engage réellement à faire.",
      "score": 2,
      "reaction": "Tu annonces quelque chose que tu peux tenir. J’apprécie. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Qui fait quoi, combien on peut dépenser et quand on repart.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "La répartition des frais et des trouvailles, avant qu’ils posent problème.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Une première méthode et ce qui nous ferait décider d’en changer.",
      "score": -1,
      "reaction": "Je n’aime pas qu’on décide de mes engagements pour moi. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "paco",
  "name": "Paco",
  "title": "Le Bricoleur d’Idées",
  "hint": "Curieux et inventif, il aime tester les idées à petite échelle. Répéter une méthode par habitude l’intéresse peu.",
  "scenes": [
   {
    "id": "paco-0",
    "question": "Une petite expérience vaut parfois une longue intuition. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Quelqu’un qui propose une idée testable, même un peu inhabituelle.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! On se comprend sur notre façon de travailler."
     },
     {
      "text": "Quelqu’un qui ose essayer une piste, puis me dit ce qu’il en tire.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un deuxième regard, pas quelqu’un qui confirme systématiquement le mien.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Montre-moi comment tu repères les trouvailles que les autres ratent.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "paco-1",
    "question": "Deux méthodes peuvent se comparer sans se déclarer la guerre. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Comparons deux méthodes sur une petite poignée de cartes.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! Ce partage des vérifications me convient."
     },
     {
      "text": "Essaie ton idée ; je tente une autre zone.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Comparons nos observations : montre-moi ce que j’ai laissé passer.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On regarde ensemble la première poignée, puis tu continues si tu le souhaites.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "paco-2",
    "question": "Je cherche volontiers une troisième proposition. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "Cherchons un échange différent avant de conclure qu’on ne peut pas s’entendre.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Essayons un échange maintenant, quitte à proposer autre chose si ça ne convient pas.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On prend le temps de dire pourquoi cette carte compte pour chacun.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Un échange de valeur comparable, ou chacun garde sa trouvaille.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "paco-3",
    "question": "Une contrainte donne parfois une bonne idée. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "Essayons un tri rapide sur un petit groupe, puis adaptons-nous.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "Prenons les zones encore inconnues et avançons.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Une étagère chacun, et on laisse le rangement propre.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On demande qui aurait envie de nous aider à terminer ensemble.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "paco-4",
    "question": "Ce qui m’intéresse, c’est de savoir comment on pourrait vérifier. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Qu’est-ce qu’on pourrait vérifier pour savoir si l’annonce tient debout ?",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Allons regarder : on pourra toujours repartir.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Demandons aux habitués ce qu’ils en pensent.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Demandons la référence exacte et ce qui a déjà été vérifié.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "paco-5",
    "question": "Un défaut de méthode est une invitation à bricoler mieux. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Montre-moi ce qui ne colle pas : on peut améliorer la méthode.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-le franchement, on corrige et on reprend la route.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Indique la source et la ligne concernée, je contrôle.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Sans fanfare. Mes erreurs savent déjà très bien se faire remarquer.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "paco-6",
    "question": "Si rien ne change, on peut au moins changer notre essai. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "Testons une autre manière de repérer les références.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Choisissons une piste que personne n’a encore osé tenter.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Une pause. Même mes mauvaises idées ont besoin de reprendre leur souffle.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On vérifie d’abord que tout le monde souhaite continuer.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "paco-7",
    "question": "Les débutants n’ont pas encore appris quelles idées seraient impossibles. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Invitons-le à proposer une méthode ; son regard neuf peut nous servir.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Qu’il essaie lui-même ; on reste assez près pour l’aider.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Une vraie place, et le droit de poser une question sans subir une conférence.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On lui donne une part réelle du travail et des découvertes.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "paco-8",
    "question": "J’aime donner à mon intuition quelque chose à mesurer. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "Un petit échantillon nous permettra de tester notre intuition.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! On sait sur quoi reposera notre décision."
     },
     {
      "text": "Regardons quelques cartes et prenons une décision.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On clarifie les conditions et on évite de profiter d’une méprise.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "On demande des conditions claires et on s’y tient si on accepte.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "paco-9",
    "question": "Un bon plan prévoit aussi quand changer de plan. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Une première méthode et ce qui nous ferait décider d’en changer.",
      "score": 2,
      "reaction": "Une idée qu’on peut vraiment tester ! Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Notre premier point de rendez-vous ; le reste pourra évoluer.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Ce que chacun s’engage réellement à faire.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Le trajet, le retour et la façon de prévenir en cas d’imprévu.",
      "score": -1,
      "reaction": "On fait ça par habitude ou parce que ça fonctionne ? Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 },
 {
  "id": "maelle",
  "name": "Maëlle",
  "title": "La Veilleuse",
  "hint": "Expérimentée et protectrice, elle préfère une précaution concrète aux exploits improvisés. Elle laisse chacun décider.",
  "scenes": [
   {
    "id": "maelle-0",
    "question": "Je préfère rentrer avec tout le monde plutôt qu’avec une belle excuse. Qu’attends-tu de moi pendant cette exploration ?",
    "choices": [
     {
      "text": "Quelqu’un qui signale un problème avant qu’il ne devienne dangereux.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Un partenaire qui me signale ses hésitations autant que ses trouvailles.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On se comprend sur notre façon de travailler."
     },
     {
      "text": "Montre-moi comment tu repères les trouvailles que les autres ratent.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Une répartition claire du travail et des mains disponibles.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "maelle-1",
    "question": "Je garde un œil sur ce qui se passe autour de nos boîtes. Je veux revoir une boîte que tu as déjà fouillée. On fait comment ?",
    "choices": [
     {
      "text": "Prends ton temps ; je vérifie qu’on ne gêne ni le passage ni le rangement.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. Ce partage des vérifications me convient."
     },
     {
      "text": "On regarde ensemble la première poignée, puis tu continues si tu le souhaites.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Dis-moi quel coin tu reprends ; je passe au suivant.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On met nos trouvailles en commun pour comprendre ce qu’on a raté.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "maelle-2",
    "question": "Un désaccord se règle mieux quand rien ne risque de tomber. On trouve une carte qui nous intéresse tous les deux. Tu proposes quoi ?",
    "choices": [
     {
      "text": "On pose les cartes à l’abri avant de discuter d’un échange.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "On prend le temps de dire pourquoi cette carte compte pour chacun.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On peut chercher un accord sans se disputer la trouvaille."
     },
     {
      "text": "Un échange de valeur comparable, ou chacun garde sa trouvaille.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Voyons si une autre trouvaille peut faire plaisir à l’un de nous.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "maelle-3",
    "question": "On peut revenir demain ; la fatigue, elle, est déjà là. La boutique va fermer et il reste deux étagères. On s’organise comment ?",
    "choices": [
     {
      "text": "On respecte la fermeture et on demande si on peut revenir.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. C’est une manière raisonnable de gérer le temps qui reste."
     },
     {
      "text": "On fixe un petit objectif réalisable avant la fermeture.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On demande qui aurait envie de nous aider à terminer ensemble.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On estime le temps nécessaire pour chaque zone avant de répartir.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "maelle-4",
    "question": "Une belle annonce ne remplace pas un trajet sûr. On nous annonce une trouvaille exceptionnelle, sans aucun détail. Tu en penses quoi ?",
    "choices": [
     {
      "text": "Vérifions d’abord où l’on va et dans quelles conditions.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "On peut aller voir sans s’engager à acheter.",
      "score": 1,
      "reaction": "Ce n’est pas mon premier réflexe. Il y a pourtant une idée à garder. Je préfère cette façon d’aborder l’annonce."
     },
     {
      "text": "Demandons la référence exacte et ce qui a déjà été vérifié.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Allons regarder : on pourra toujours repartir.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "maelle-5",
    "question": "Certains petits problèmes méritent d’être signalés tôt. Je repère une erreur dans ton inventaire. Comment veux-tu que je te le dise ?",
    "choices": [
     {
      "text": "Préviens-moi discrètement, surtout si l’erreur peut nuire à quelqu’un.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. Voilà comment une correction peut rester utile."
     },
     {
      "text": "Dis-le-moi à l’écart, puis laisse-moi essayer de corriger.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Dis-le franchement, on corrige et on reprend la route.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Sans fanfare. Mes erreurs savent déjà très bien se faire remarquer.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "maelle-6",
    "question": "Je remarque parfois la fatigue avant ceux qui la ressentent. La fouille n’a rien donné depuis une heure. Tu suggères quoi ?",
    "choices": [
     {
      "text": "On fait le point sur la fatigue avant de poursuivre.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Faisons une courte pause ; on décidera ensuite de la suite.",
      "score": 1,
      "reaction": "Je ne l’aurais pas formulé ainsi, mais je peux te suivre. On sait pourquoi on continue, ou pourquoi on fait une pause."
     },
     {
      "text": "Une pause. Même mes mauvaises idées ont besoin de reprendre leur souffle.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "On vérifie d’abord que tout le monde souhaite continuer.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   },
   {
    "id": "maelle-7",
    "question": "Protéger quelqu’un ne veut pas dire lui retirer ses choix. Un novice demande à venir avec nous. Quelle place lui donner ?",
    "choices": [
     {
      "text": "Une personne disponible à ses côtés, sans lui retirer toute initiative.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. Cette personne aura une vraie place avec nous."
     },
     {
      "text": "Donnons-lui une tâche simple et la possibilité de poser ses questions.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "On lui donne une part réelle du travail et des découvertes.",
      "score": 0,
      "reaction": "C’est une possibilité. Elle ne répond pas tout à fait à ma préoccupation."
     },
     {
      "text": "Demandons-lui ce qu’il souhaite apprendre avant de lui attribuer un rôle.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Cette façon de décider ne me donne pas envie de partir avec toi."
     }
    ]
   },
   {
    "id": "maelle-8",
    "question": "Les conditions comptent autant que l’étiquette du lot. Un marchand nous propose un lot qu’on connaît mal. On se décide comment ?",
    "choices": [
     {
      "text": "On vérifie l’état des cartes et les conditions de retour.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On peut demander un exemple et prendre le temps de comprendre.",
      "score": 1,
      "reaction": "Tu proposes autre chose que ma méthode habituelle ; je peux l’entendre. On sait sur quoi reposera notre décision."
     },
     {
      "text": "On demande des conditions claires et on s’y tient si on accepte.",
      "score": 0,
      "reaction": "Je vois l’intention. J’attends encore de comprendre comment on travaillerait ensemble."
     },
     {
      "text": "Un petit échantillon nous permettra de tester notre intuition.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Il faudra trouver une autre manière de s’entendre."
     }
    ]
   },
   {
    "id": "maelle-9",
    "question": "Je vérifie le retour avant de célébrer le départ. Avant de partir, qu’est-ce qu’on doit mettre au clair ?",
    "choices": [
     {
      "text": "Le trajet, le retour et la façon de prévenir en cas d’imprévu.",
      "score": 2,
      "reaction": "C’est une précaution utile, pas une excuse pour rester immobiles. Il vaut mieux en parler ici que sur le chemin du retour."
     },
     {
      "text": "Le droit de dire qu’on ne sait pas ou qu’on préfère s’arrêter.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Une première méthode et ce qui nous ferait décider d’en changer.",
      "score": 0,
      "reaction": "Je comprends ce que tu proposes, sans avoir encore envie de venir."
     },
     {
      "text": "Ce qu’on cherche chacun et ce qu’on souhaite garder.",
      "score": -1,
      "reaction": "Je préfère prévenir un problème que courir après. Je veux qu’on prenne cette question au sérieux."
     }
    ]
   }
  ]
 }
];if(typeof module==='object'&&module.exports)module.exports=cast;else r.B33TableCast=cast;})(globalThis);
