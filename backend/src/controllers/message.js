const status = require('http-status')
const UserGroup = require('../models/User_Groups.js')
const Message = require('../models/message.js')
const CodeError = require('../util/CodeError.js')

module.exports = {
    async verifieMember(req, res, next) {
        const uid = req.currentUser.id;
        const gid = req.params.gid;
        const existingMembership = await UserGroup.findOne({ where: { groupId: gid, member_id: uid } });
        if (!existingMembership) {
            return res.status(404).json({ status: false, message: 'User is not a member of the group' });
        }
        next();
    },

    async listMessages(req, res) {
        const groupId = req.params.gid;
        const messages = await Message.findAll({
            where: { groupId },
            order: [['createdAt', 'ASC']]
        });
        return res.json({ status: true, messages });
    },

    async addMessage(req, res) {
        const content = req.body.content;
        if (!content || !content.trim()) throw new CodeError('Message content cannot be empty', status.BAD_REQUEST);
        if (content.length > 1000) throw new CodeError('Message too long (max 1000 characters)', status.BAD_REQUEST);

        const gid = req.params.gid;
        const userId = req.currentUser.id;
        const newMessage = await Message.create({ content: content.trim(), groupId: gid, userId });
        return res.status(status.CREATED).json({ status: true, message: 'Message added successfully', newMessage });
    }
}
