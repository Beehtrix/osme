// SPDX-License-Identifier: LGPL-3.0-or-later

// A document key always has a dot (package.document), so these never collide with one.
export const USERS_PATH = '#/users'
export const NEW_USER_PATH = '#/users/new'
export const ROLES_PATH = '#/roles'
export const NEW_ROLE_PATH = '#/roles/new'
export const SETTINGS_PATH = '#/access-settings'
export const PASSWORD_PATH = '#/password'
export const CHANGE_LOG_PATH = '#/change-log'

export const userPath = (id: string) => `#/users/${id}`
/** The account with the temporary password form already open. */
export const userPasswordPath = (id: string) => `#/users/${id}/password`
export const rolePath = (id: string) => `#/roles/${id}`

export const listPath = (key: string) => `#/${key}`
export const newPath = (key: string) => `#/${key}/new`
export const recordPath = (key: string, id: string) => `#/${key}/${id}`
export const editPath = (key: string, id: string) => `#/${key}/${id}/edit`
