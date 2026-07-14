const userModel = require('../models/users.js')
const bcrypt = require('bcrypt');
const Groups = require('../models/groups.js');
const UserGroup = require('../models/User_Groups.js');
const Message = require('../models/message.js');
// Ajouter ici les nouveaux require des nouveaux modèles

// eslint-disable-next-line no-unexpected-multiline
(async () => {
  // Regénère la base de données
  await require('../models/database.js').sync({ force: true })
  console.log('Base de données créée.')
  // Initialise la base avec quelques données
  const passhash = await bcrypt.hash('123456', 2)
  console.log(passhash)
  const user = await userModel.create({
    name: 'Sebastien Viardot', email: 'Sebastien.Viardot@grenoble-inp.fr', passhash
  })
  const user2 = await userModel.create({
    name: 'aymane', email: 'aymane@grenoble-inp.fr', passhash
  })
  // Ajouter ici le code permettant d'initialiser par défaut la base de donnée
    // Créer un groupe
    const group = await Groups.create({
      name: 'Groupe 1',
      ownerId: user.id // Utiliser l'ID de l'utilisateur créé comme propriétaire du groupe
    });
  
    // Insérer une relation entre l'utilisateur et le groupe dans la table User_Groups
    await UserGroup.create({
      member_id: user.id,
      groupId: group.id
    });
    await Message.create({
      content: "je suis sebastien",
      userId: user.id,
      groupId : group.id
    });

})()
