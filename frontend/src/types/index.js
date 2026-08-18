/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {'Admin'|'User'} role
 * @property {string} publicKey
 * @property {string} privateKeyStatus
 * @property {string} joinedAt
 * @property {string} avatarUrl
 */

/**
 * @typedef {Object} VaultFile
 * @property {string} id
 * @property {string} name
 * @property {number} size
 * @property {string} type
 * @property {string} uploadDate
 * @property {string} algorithm
 * @property {string} hash
 * @property {string} cloudProvider
 * @property {string} owner
 * @property {ShareEntry[]} sharedWith
 * @property {'Encrypted'|'Shared'|'Protected'} status
 */

/**
 * @typedef {Object} ShareEntry
 * @property {string} email
 * @property {string} permission
 * @property {string} sharedOn
 */

/**
 * @typedef {Object} ActivityLog
 * @property {string} id
 * @property {'upload'|'download'|'share'|'revoke'|'delete'} type
 * @property {string} fileName
 * @property {string} user
 * @property {string} time
 * @property {string} ip
 * @property {string} [details]
 */

/**
 * @typedef {Object} SecurityEvent
 * @property {number} id
 * @property {string} type
 * @property {'low'|'medium'|'high'|'critical'} severity
 * @property {string} details
 * @property {string} time
 */
