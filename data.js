// Maya Devi Holding – Strukturdaten der Galaxie-Ansicht (Entwurf).
window.HOLDING = {
 "title": "Maya Devi Holding",
 "tint": "rgba(15,31,69,.55)",
 "hub": {"id":"holding","name":"Maya Devi Holding","short":"Holding Zentrum","kind":"Holding · Zentrum (Shiva)","color":"#8ec5ff","href":"universes/maya-devi-holding.html","desc":"Zentrum der Maya-Devi-Galaxie mit den fünf Säulen und der Coin-Ebene.","keywords":"holding zentrum shiva maya devi","hub":true,"slug":"maya-devi-holding"},
 "nodes": [
  {"id":"myworld","slug":"myworld","name":"MyWorld","kind":"Säule 01","color":"#ffffff","desc":"MyWorld mit My Chat und My Business.","facts":["My Chat","My Business"],"keywords":"myworld my chat mychat my business mybusiness","href":"index.html#myworld",
   "moons":[{"id":"mychat","slug":"my-chat","name":"My Chat","kind":"Teil von MyWorld","color":"#cfe4ff","desc":"Teil von MyWorld.","keywords":"my chat mychat","href":"index.html#myworld"},
            {"id":"mybusiness","slug":"my-business","name":"My Business","kind":"Teil von MyWorld","color":"#cfe4ff","desc":"Teil von MyWorld.","keywords":"my business mybusiness","href":"index.html#myworld"}]},
  {"id":"personal","slug":"personalvermittlung","name":"Internationale Personalvermittlung","kind":"Säule 02 · Deutschland","color":"#8ec5ff","desc":"Vermittlung von Fachkräften aus aller Welt (u. a. Polen und weiteres Ausland, inkl. Einfliegen) – Komplettpaket mit Wohnung, Arbeit und Anerkennung, dazu B1-Sprachschulung vor Ort oder online.","facts":["Komplettpaket: Wohnung, Arbeit, Anerkennung","B1-Sprachschulung vor Ort oder online"],"keywords":"personal fachkraefte polen ausland b1 sprache wohnung anerkennung","href":"index.html#personal"},
  {"id":"zeitarbeit","slug":"zeitarbeit","name":"Zeitarbeit mit Springer-Pool-App","kind":"Säule 03","color":"#5b8def","desc":"Eingeflogene Fachkräfte; Krankenhäuser und Pflegedienste melden kurzfristigen Bedarf nach dem Uber-Prinzip.","facts":["Schicht bestellen → annehmen oder automatisch weiter an die nächste verfügbare Kraft","Voll automatisiert, günstig, kleine Provision"],"keywords":"zeitarbeit springer pool app pflege krankenhaus uber schicht","href":"index.html#zeitarbeit"},
  {"id":"rbrandt","slug":"r-brandt-solutions","name":"R.Brandt Solutions","kind":"Säule 04","color":"#c9a961","desc":"Strategic Brand & Business Development. Aufnahme in die Holding.","facts":["Strategic Brand & Business Development"],"keywords":"brandt brand business development","href":"index.html#rbrandt"},
  {"id":"solutions","slug":"ultimate-universal-solutions","name":"Ultimate Solutions / Universal Solutions","kind":"Säule 05 · optional","color":"#a9b8d6","desc":"Optional / perspektivisch ebenfalls für die Aufnahme in die Holding vorgesehen.","facts":["Optional / perspektivisch"],"keywords":"ultimate universal solutions","href":"index.html#solutions"},
  {"id":"universal-coin","slug":"universal-coin","name":"Universal Coin","kind":"Coin-Ebene","color":"#c9a961","desc":"Coin-Ebene der Maya Devi Holding.","facts":[],"coin":true,"keywords":"coin token universal","href":"index.html#coins"},
  {"id":"myworld-coin","slug":"myworld-coin","name":"MyWorld Coin","kind":"Coin-Ebene","color":"#e2cf9a","desc":"Coin-Ebene der Maya Devi Holding.","facts":[],"coin":true,"keywords":"coin token myworld","href":"index.html#coins"}
 ],
 "moons": [
  {"id":"mychat","slug":"my-chat","name":"My Chat","kind":"Teil von MyWorld","color":"#cfe4ff","desc":"Teil von MyWorld.","keywords":"my chat mychat","href":"index.html#myworld","moon":true,"parent":"myworld"},
  {"id":"mybusiness","slug":"my-business","name":"My Business","kind":"Teil von MyWorld","color":"#cfe4ff","desc":"Teil von MyWorld.","keywords":"my business mybusiness","href":"index.html#myworld","moon":true,"parent":"myworld"}
 ]
};
