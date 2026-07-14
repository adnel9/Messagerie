const status = require('http-status')
const userModel = require('../models/users.js')
const group = require('../models/groups.js')
const UserGroup = require('../models/User_Groups.js')
const CodeError = require('../util/CodeError.js')
const jws = require('jws')
require('mandatoryenv').load(['TOKENSECRET'])
const { TOKENSECRET } = process.env

module.exports = {
    async verifyGroupOwner(req, res, next) {
        const userId = req.currentUser.id;
        const groupId = req.params.gid;
        const mygroup = await group.findOne({ where: { id: groupId, ownerId: userId } });
        if (!mygroup) {
            return res.status(403).json({ status: false, message: 'You are not the owner of this group' });
        }
        next();
    },

    async verifyGroupAccess(req, res, next) {
        try {
            const userId = req.currentUser.id;
            const groupId = req.params.gid;
            const mygroup = await group.findOne({ where: { id: groupId } });
            if (!mygroup) {
                return res.status(404).json({ status: false, message: 'Group not found' });
            }
            if (mygroup.ownerId === userId || req.currentUser.isAdmin) {
                return next();
            }
            const isMember = await UserGroup.findOne({ where: { groupId, member_id: userId } });
            if (isMember) {
                return next();
            }
            return res.status(403).json({ status: false, message: 'Vous n\'êtes pas autorisé à accéder à ce groupe' });
        } catch (error) {
            console.error("Erreur lors de la vérification de l'accès au groupe :", error);
            return res.status(500).json({ status: false, message: 'Erreur de serveur' });
        }
    },

    async getMyGroups(req, res) {
        const mygroups = await group.findAll({ where: { ownerId: req.currentUser.id } });
        res.json({ status: true, message: 'Returning my groups', mygroups: mygroups || [] });
    },

    async getGroupMembers(req, res) {
        const groupId = req.params.gid;
        const userGroupIds = await UserGroup.findAll({ where: { groupId }, attributes: ['member_id'] });
        const userIds = userGroupIds.map(ug => ug.member_id);
        const groupMembers = await userModel.findAll({
            where: { id: userIds },
            attributes: ['name', 'email', 'id']
        });
        if (groupMembers.length === 0) {
            return res.status(404).json({ status: false, message: 'No members found for the group' });
        }
        res.json({ status: true, message: 'Group members retrieved successfully', members: groupMembers });
    },

    async getMemberGroups(req, res) {
        const userId = req.currentUser.id;
        const userGroupIds = await UserGroup.findAll({ where: { member_id: userId }, attributes: ['groupId'] });
        const groupIds = userGroupIds.map(ug => ug.groupId);
        const memberGroups = await group.findAll({ where: { id: groupIds }, attributes: ['id', 'name', 'ownerId'] });
        res.json({ status: true, message: 'the groups that this member is part of, retrieved successfully', groups: memberGroups });
    },

    async createGroup(req, res) {
        if (!req.body.name || !req.body.name.trim()) {
            return res.status(400).json({ status: false, message: 'You must specify the name of the group' });
        }
        const db = require('../models/database.js');
        const t = await db.transaction();
        try {
            const newGroup = await group.create({ name: req.body.name.trim(), ownerId: req.currentUser.id }, { transaction: t });
            await UserGroup.create({ member_id: req.currentUser.id, groupId: newGroup.id }, { transaction: t });
            await t.commit();
            res.status(201).json({ status: true, message: 'Group created successfully', group: newGroup });
        } catch (err) {
            await t.rollback();
            throw err;
        }
    },

    async addUserToGroup(req, res) {
        const gid = req.params.gid;
        const uid = req.params.uid;
        const userToAdd = await userModel.findOne({ where: { id: uid } });
        if (!userToAdd) {
            return res.status(404).json({ status: false, message: 'User not found' });
        }
        const existingMembership = await UserGroup.findOne({ where: { groupId: gid, member_id: uid } });
        if (existingMembership) {
            return res.status(400).json({ status: false, message: 'User is already a member of the group' });
        }
        await UserGroup.create({ member_id: userToAdd.id, groupId: gid });
        res.json({ status: true, message: 'User added to group successfully' });
    },

    async removeUserFromGroup(req, res) {
        const gid = req.params.gid;
        const uid = req.params.uid;

        const targetGroup = await group.findOne({ where: { id: gid } });
        if (targetGroup && String(targetGroup.ownerId) === String(uid)) {
            return res.status(400).json({ status: false, message: 'Cannot remove the group owner' });
        }

        const existingMembership = await UserGroup.findOne({ where: { groupId: gid, member_id: uid } });
        if (!existingMembership) {
            return res.status(404).json({ status: false, message: 'User is not a member of the group' });
        }

        await UserGroup.destroy({ where: { groupId: gid, member_id: uid } });
        res.json({ status: true, message: 'User removed from group successfully' });
    }
}
