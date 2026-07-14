const Sequelize = require('sequelize');
const db = require('./database.js');
const User = require('./users.js');
const Group = require('./groups.js');

const Message = db.define('Message', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: Sequelize.STRING(128),
        allowNull: false
    },
    createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
    }
});

Message.belongsTo(User, { foreignKey: 'userId' });
Message.belongsTo(Group, { foreignKey: 'groupId' });

module.exports = Message;
