const Sequelize = require('sequelize');
const db = require('./database.js');
const User = require('./users.js'); // Assurez-vous d'importer le modèle d'utilisateur si vous avez besoin de référencer l'ID de l'utilisateur comme propriétaire du groupe

const Group = db.define('groups', {
    id: {
        primaryKey: true,
        type: Sequelize.INTEGER,
        autoIncrement: true
    },
    name: {
        type: Sequelize.STRING(128),

      },
    ownerId: {
        type: Sequelize.INTEGER,
        references: {
            model: User, // Modèle d'utilisateur pour référencer l'ID de l'utilisateur
            key: 'id' // Clé primaire de l'utilisateur
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    }
}, { timestamps: false });
Group.belongsTo(User, { foreignKey: 'ownerId' });
module.exports = Group;


