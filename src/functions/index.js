/**
 * Copyright 2022 Google Inc. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const {
  https,
  firestore,
} = require('firebase-functions');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

// This is the entry point for the Firebase Functions server SDK.
// It is used to define and deploy functions that respond to events,
// such as changes in the database or HTTP requests.
// See https://firebase.google.com/docs/functions/ to learn more.
initializeApp();

/**
 * Sets a custom user claim, "role", on a user's account.
 * This is triggered whenever a user document is written to in the "users", "employees", or "admins" collection.
 * @param {'user' | 'employee' | 'admin'} role The role to assign to the user.
 */
const addRole = (role) =>
  firestore.document(`${role}s/{uid}`).onWrite(async (change, context) => {
    // Set custom user claims on this newly created user.
    try {
      await getAuth().setCustomUserClaims(context.params.uid, {
        role,
      });
    } catch (error) {
      console.error(`Failed to set custom claims for role ${role}`, error);
    }
  });

exports.addUserRole = addRole('user');
exports.addEmployeeRole = addRole('employee');
exports.addAdminRole = addRole('admin');
