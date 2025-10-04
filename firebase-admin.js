const admin = require("firebase-admin");
const { send_queue } = require("./producer");

const args = process.argv.slice(2);
const FIREBASE_KEY = process.env.FCM_KEY_PATH + "firebase-" + args[0] + ".json"; // fcm key
admin.initializeApp({
  credential: admin.credential.cert(FIREBASE_KEY),
});

// token으로 push 전송
exports.send_push_using_token = async (req) => {
  let message = {
    notification: { title: req.title, body: req.body },
    data: req.data,
    android: {
      notification: {},
      priority: "high",
    },
    apns: {
      payload: { ...req.data },
      fcm_options: {},
      headers: {
        "apns-priority": "10",
      },
    },
    tokens: req.tokens,
  };

  message.apns.payload.aps = {
    "mutable-content": 1,
  };

  // add push message image
  if (req.image) {
    message.android.notification.imageUrl = req.image; // android
    message.apns.fcm_options.image = req.image; // ios
  }

  try {
    const result = await admin.messaging().sendEachForMulticast(message);

    const log = {
      res: result,
      message: message,
    };

    // push log 저장을 위해 'push log 저장 queue'에 전송
    // console.log(log);
    send_queue("push-log", { data: log });
  } catch (error) {
    console.log(error);
  }
};

// topic으로 push 전송
exports.send_push_using_topic = async (req) => {
  let message = {
    notification: { title: req.title, body: req.body },
    data: req.data,
    // android: {
    //   notification: {},
    //   priority: "high",
    // },
    // apns: {
    //   payload: { ...req.data },
    //   fcm_options: {},
    //   headers: {
    //     "apns-priority": "10",
    //   },
    // },
  };

  // message.apns.payload.aps = {
  //   "mutable-content": 1,
  // };

  // add push message image
  // if (req.image) {
  //   message.android.notification.imageUrl = req.image; // android
  //   message.apns.fcm_options.image = req.image; // ios
  // }

  try {
    const result = await admin.messaging().sendToTopic(req.topic, message);

    message.topic = req.topic;
    const log = {
      res: result,
      message: message,
    };

    // push log 저장을 위해 'push log 저장 queue'에 전송
    console.log(log);
    send_queue("push-log", { data: log });
  } catch (e) {
    console.log(e);
  }
};
