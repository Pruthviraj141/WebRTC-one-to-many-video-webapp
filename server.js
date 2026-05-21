const express = require("express");
const path = require("path");
const wrtc = require("wrtc");

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

let broadcasterStream = null;

// ===============================
// Helper
// ===============================
function waitForIceGatheringComplete(peer) {
  return new Promise((resolve) => {

    if (peer.iceGatheringState === "complete") {
      resolve();
    } else {

      function checkState() {
        if (peer.iceGatheringState === "complete") {

          peer.removeEventListener(
            "icegatheringstatechange",
            checkState
          );

          resolve();
        }
      }

      peer.addEventListener(
        "icegatheringstatechange",
        checkState
      );
    }
  });
}

// ===============================
// BROADCASTER
// ===============================
app.post("/broadcast", async (req, res) => {

  try {

    const { sdp } = req.body;

    const peer = new wrtc.RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    peer.ontrack = (event) => {

      console.log("Broadcaster track received");

      broadcasterStream = event.streams[0];
    };

    await peer.setRemoteDescription(
      new wrtc.RTCSessionDescription(sdp)
    );

    const answer = await peer.createAnswer();

    await peer.setLocalDescription(answer);

    await waitForIceGatheringComplete(peer);

    res.json({
      sdp: peer.localDescription,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

// ===============================
// CONSUMER
// ===============================
app.post("/consumer", async (req, res) => {

  try {

    const { sdp } = req.body;

    if (!broadcasterStream) {

      return res.status(404).json({
        error: "No broadcaster active",
      });
    }

    const peer = new wrtc.RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    await peer.setRemoteDescription(
      new wrtc.RTCSessionDescription(sdp)
    );

    broadcasterStream.getTracks().forEach((track) => {

      peer.addTrack(track, broadcasterStream);
    });

    const answer = await peer.createAnswer();

    await peer.setLocalDescription(answer);

    await waitForIceGatheringComplete(peer);

    res.json({
      sdp: peer.localDescription,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

app.listen(9000, () => {

  console.log("Server running on port 9000");
});