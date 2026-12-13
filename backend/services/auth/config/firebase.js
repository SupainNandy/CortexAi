import admin from "firebase-admin"

import serviceAccount from "../Service_Account_key.json" with {type:"json"}

const app=admin.initializeApp({
  credential: admin.cert(serviceAccount)
});

export default app
