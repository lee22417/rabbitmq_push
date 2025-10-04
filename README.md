## rabbitmq_push

- NodeJS, RabbitMQ(AmazonMQ), firebase

- Run
  ```bash
  node consumer.js {virtual_host}

  ex)
  node consumer.js HOST1
  ```

## Set FCM key name

```bash
FIREBASE_KEY = process.env.FCM_KEY_PATH + "firebase-" + args[0] + ".json";

ex) /home/firebase-test.js
```
