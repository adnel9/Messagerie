const Sequelize = require('sequelize');
const db = require('./database.js');
const User = require('./users.js');
const Group =require('../models/groups.js');
const UserGroup = db.define('User_Groups', {
    member_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
            model: User, // Référence au modèle d'utilisateur
            key: 'id' // Clé primaire de l'utilisateur
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    },
    groupId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
            model: Group, // Référence au modèle de groupe
            key: 'id' // Clé primaire du groupe
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    }
}, {timestamps: false });
User.belongsToMany(Group, { through: 'User_Groups', foreignKey: 'member_id' });
Group.belongsToMany(User, { through: 'User_Groups', foreignKey: 'groupId' });
module.exports = UserGroup;
