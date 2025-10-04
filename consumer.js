require("dotenv").config();
const amqp = require("amqplib/callback_api");
const {
  send_push_using_token,
  send_push_using_topic,
} = require("./firebase-admin");

const args = process.argv.slice(2);
const VIRTUAL_HOST = args[0];
const QUEUE_NAME = "push";
const AMQP_SERVER = process.env.AMQP_SERVER + VIRTUAL_HOST; // AmazonMQ server

exports.consume_queue = async () => {
  amqp.connect(AMQP_SERVER, function (error0, connection) {
    if (error0) {
      console.log(error0);
      throw error0;
    }
    connection.createChannel(async function (error1, channel) {
      if (error1) {
        throw error1;
      }

      channel.assertQueue(QUEUE_NAME, {
        // durable: true,
      });

      channel.prefetch(1); // message 동기로 하나씩 처리

      console.log(
        " [*] Waiting for messages in %s %s. To exit press CTRL+C",
        VIRTUAL_HOST,
        QUEUE_NAME
      );

      // queue consume
      await channel.consume(QUEUE_NAME, async (data) => {
        const dataContent = JSON.parse(data.content.toString());
        console.log(" [x] Received %s", dataContent);

        /*
        {
          "name": "push",
          "data": {
            "req": {
              "title": "제목",                    // push title
              "body": "push 내용",                // push content
              "data": "https://test.com",        // push에 표시할 추가 내용 (App에서 세팅 되어있어야 사용 가능)
              "image": "https://test_image_url", // push에 표시할 image (url)
              "tokens": [
                "token123123123"
              ]
            }
          }
        }
        */

        if (dataContent.req) {
          const req = dataContent.req;

          if (req.tokens) {
            // token으로 push 전송
            await send_push_using_token(req);
          } else if (req.topic) {
            // topic으로 push 전송
            await send_push_using_topic(req);
          }
        }

        channel.ack(data);
      });
    });
  });
};

this.consume_queue();
